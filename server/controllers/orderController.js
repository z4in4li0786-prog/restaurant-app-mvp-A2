const mongoose = require('mongoose');
const Safepay = require('@sfpy/node-core');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const DELIVERY_FEE = 99;
const SAFEPAY_HOST = 'https://sandbox.api.getsafepay.com';

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getSafepayClient = () => {
  const secretKey = process.env.SAFEPAY_SECRET_KEY;
  const publicKey = process.env.SAFEPAY_PUBLIC_KEY;

  if (!secretKey || !publicKey) {
    throw createHttpError(503, 'Safepay sandbox is not configured');
  }

  return Safepay(secretKey, {
    authType: 'secret',
    host: SAFEPAY_HOST,
  });
};

const prepareOrderItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'No order items');
  }

  const menuItemIds = items.map((item) => item && item.menuItem);
  if (menuItemIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
    throw createHttpError(400, 'Invalid menu item id');
  }

  const uniqueIds = new Set(menuItemIds.map(String));
  if (uniqueIds.size !== menuItemIds.length) {
    throw createHttpError(400, 'Duplicate menu items are not allowed');
  }

  for (const item of items) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) {
      throw createHttpError(400, 'Item quantity must be a positive integer');
    }
  }

  const menuItems = await MenuItem.find({
    _id: { $in: menuItemIds },
    available: true,
  });
  const menuItemsById = new Map(menuItems.map((item) => [String(item._id), item]));

  if (menuItemsById.size !== uniqueIds.size) {
    throw createHttpError(400, 'One or more menu items are unavailable');
  }

  let subtotal = 0;
  const orderItems = items.map(({ menuItem, quantity }) => {
    const menuRecord = menuItemsById.get(String(menuItem));
    subtotal += menuRecord.price * quantity;

    return {
      menuItem: menuRecord._id,
      name: menuRecord.name,
      price: menuRecord.price,
      quantity,
    };
  });

  const totalAmount = subtotal + DELIVERY_FEE;
  if (!Number.isFinite(totalAmount) || !Number.isSafeInteger(Math.round(totalAmount * 100))) {
    throw createHttpError(400, 'Order total is invalid');
  }

  return { orderItems, totalAmount };
};

const getMetadataValue = (metadata, key) => {
  const value = metadata && metadata[key];
  return value && typeof value === 'object' ? value.value : value;
};

const isValidSafepayCallback = (callbackUrl) => {
  if (typeof callbackUrl !== 'string') return false;

  try {
    const url = new URL(callbackUrl);
    return url.protocol === 'restaurantappmvp:' || url.protocol === 'exp:';
  } catch {
    return false;
  }
};

const verifyTrackerDetails = (tracker, order, trackerToken) => {
  const metadataOrderId = getMetadataValue(tracker.metadata, 'order_id');
  const quoteAmount = tracker.purchase_totals && tracker.purchase_totals.quote_amount;

  return (
    tracker.token === trackerToken &&
    tracker.state === 'TRACKER_ENDED' &&
    String(metadataOrderId) === String(order._id) &&
    quoteAmount &&
    quoteAmount.currency === 'PKR' &&
    Number(quoteAmount.amount) === Math.round(order.totalAmount * 100)
  );
};

const addOrderItems = async (req, res) => {
  try {
    const { items, orderType, deliveryAddress, phone } = req.body;
    const { orderItems, totalAmount } = await prepareOrderItems(items);

    const order = await Order.create({
      user: req.params.userId || req.user.id,
      items: orderItems,
      total: totalAmount,
      totalAmount,
      orderType: orderType || 'Dine-in',
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'not_required',
      ...(deliveryAddress ? { deliveryAddress } : {}),
      ...(phone !== undefined ? { phone } : {}),
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(error.statusCode || (error.name === 'ValidationError' ? 400 : 500)).json({
      message: error.statusCode ? error.message : 'Server Error',
    });
  }
};

const createSafepaySession = async (req, res) => {
  let order;

  try {
    const { items, orderType, callbackUrl, deliveryAddress, phone } = req.body;
    if (!isValidSafepayCallback(callbackUrl)) {
      return res.status(400).json({ message: 'Invalid Safepay callback URL' });
    }

    const { orderItems, totalAmount } = await prepareOrderItems(items);
    order = await Order.create({
      user: req.params.userId || req.user.id,
      items: orderItems,
      total: totalAmount,
      totalAmount,
      orderType: orderType || 'Delivery',
      paymentMethod: 'Safepay',
      paymentStatus: 'pending',
      ...(deliveryAddress ? { deliveryAddress } : {}),
      ...(phone !== undefined ? { phone } : {}),
    });

    const safepay = getSafepayClient();
    const sessionResponse = await safepay.payments.session.setup({
      merchant_api_key: process.env.SAFEPAY_PUBLIC_KEY,
      intent: 'CYBERSOURCE',
      mode: 'payment',
      entry_mode: 'raw',
      currency: 'PKR',
      amount: Math.round(totalAmount * 100),
      metadata: {
        source: 'mobile',
        order_id: String(order._id),
      },
      include_fees: false,
    });

    const trackerToken = sessionResponse.data && sessionResponse.data.tracker
      ? sessionResponse.data.tracker.token
      : null;
    if (!trackerToken) {
      throw createHttpError(502, 'Safepay did not return a payment tracker');
    }

    order.safepayTracker = trackerToken;
    await order.save();

    const passportResponse = await safepay.client.passport.create();
    const passportToken = passportResponse.data;
    if (typeof passportToken !== 'string' || !passportToken) {
      throw createHttpError(502, 'Safepay did not return a checkout token');
    }

    const checkoutUrl = safepay.checkout.createCheckoutUrl({
      env: 'sandbox',
      tbt: passportToken,
      tracker: trackerToken,
      source: 'mobile',
      order_id: String(order._id),
      redirect_url: callbackUrl,
      cancel_url: callbackUrl,
    });

    res.status(201).json({
      orderId: String(order._id),
      tracker: trackerToken,
      checkoutUrl,
      totalAmount,
    });
  } catch (error) {
    if (order && order.paymentStatus === 'pending' && !order.safepayTracker) {
      order.paymentStatus = 'failed';
      try {
        await order.save();
      } catch {
        console.error('Could not mark the failed Safepay order as failed');
      }
    }

    res.status(error.statusCode || 502).json({
      message: error.statusCode ? error.message : 'Could not start Safepay checkout',
    });
  }
};

const verifySafepayPayment = async (req, res) => {
  let reporterHttpStatus = null;
  let reporterRequestStarted = false;
  console.info('[Safepay verify] controller entered');

  try {
    const { orderId, tracker } = req.body;
    if (!mongoose.Types.ObjectId.isValid(orderId) || typeof tracker !== 'string' || !tracker) {
      return res.status(400).json({ message: 'Invalid order or tracker' });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id,
      paymentMethod: 'Safepay',
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.safepayTracker !== tracker) {
      return res.status(400).json({ message: 'Tracker does not match this order' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(200).json({ verified: true, order });
    }

    const safepay = getSafepayClient();
    const httpClient = safepay._api && safepay._api.httpClient;
    const originalMakeRequest = httpClient && httpClient.makeRequest;
    let statusCaptureInstalled = false;

    if (typeof originalMakeRequest === 'function') {
      try {
        httpClient.makeRequest = async function (...args) {
          const response = await originalMakeRequest.apply(this, args);
          if (response && typeof response.getStatusCode === 'function') {
            try {
              reporterHttpStatus = response.getStatusCode();
            } catch {
              reporterHttpStatus = null;
            }
          }
          return response;
        };
        statusCaptureInstalled = true;
      } catch {
        statusCaptureInstalled = false;
      }
    }

    reporterRequestStarted = true;
    let reporterResponse;
    try {
      reporterResponse = await safepay.reporter.payments.fetch(tracker);
    } finally {
      if (statusCaptureInstalled) {
        httpClient.makeRequest = originalMakeRequest;
      }
    }

    const trackerDetails = reporterResponse.data;
    const trackerExists = Boolean(trackerDetails);
    const tokenMatches = trackerExists && trackerDetails.token === tracker;
    const orderMetadataMatches = trackerExists &&
      String(getMetadataValue(trackerDetails.metadata, 'order_id')) === String(order._id);
    const quoteAmount = trackerDetails && trackerDetails.purchase_totals &&
      trackerDetails.purchase_totals.quote_amount;
    const stateMatches = trackerExists && trackerDetails.state === 'TRACKER_ENDED';
    const currencyMatches = Boolean(quoteAmount && quoteAmount.currency === 'PKR');
    const amountMatches = Boolean(
      quoteAmount && Number(quoteAmount.amount) === Math.round(order.totalAmount * 100)
    );

    const getReporterKeyStructure = (value, depth = 0) => {
      if (value === null || typeof value !== 'object' || depth > 3) return null;
      if (Array.isArray(value)) {
        const objectEntries = value.filter(
          (entry) => entry !== null && typeof entry === 'object' && !Array.isArray(entry)
        );
        return objectEntries.map((entry) => getReporterKeyStructure(entry, depth));
      }

      const keys = Object.keys(value);
      if (depth === 3) return keys;

      const nested = {};
      for (const key of keys) {
        const child = value[key];
        if (child !== null && typeof child === 'object') {
          nested[key] = getReporterKeyStructure(child, depth + 1);
        }
      }

      return Object.keys(nested).length ? { keys, nested } : keys;
    };
    const reporterData = reporterResponse && reporterResponse.data;
    const nextActions = reporterData && reporterData.next_actions;
    const nextActionsKeys = nextActions && typeof nextActions === 'object'
      ? Object.keys(nextActions)
      : [];
    const cybersourceNextActionKind = nextActions &&
      typeof nextActions === 'object' &&
      nextActions.CYBERSOURCE &&
      typeof nextActions.CYBERSOURCE === 'object' &&
      typeof nextActions.CYBERSOURCE.kind === 'string'
      ? nextActions.CYBERSOURCE.kind
      : null;

    console.info('[Safepay verify] Reporter next_actions', {
      keys: nextActionsKeys,
      cybersourceKind: cybersourceNextActionKind,
      isNull: nextActions === null,
      isEmpty: Boolean(
        nextActions &&
        typeof nextActions === 'object' &&
        Object.keys(nextActions).length === 0
      ),
    });

    console.info('[Safepay verify] Reporter response structure', {
      topLevelKeys: reporterResponse && typeof reporterResponse === 'object'
        ? Object.keys(reporterResponse)
        : [],
      dataKeys: reporterData && typeof reporterData === 'object'
        ? Object.keys(reporterData)
        : [],
      nestedObjectKeys: getReporterKeyStructure(reporterResponse),
    });

    console.info('[Safepay verify] Reporter response diagnostics', {
      httpStatus: reporterHttpStatus,
      trackerExists,
      trackerState: trackerExists ? trackerDetails.state : null,
      tokenMatches,
      orderMetadataMatches,
      stateMatches,
      currencyMatches,
      amountMatches,
    });

    if (!trackerDetails || !verifyTrackerDetails(trackerDetails, order, tracker)) {
      return res.status(200).json({
        verified: false,
        paymentStatus: order.paymentStatus,
      });
    }

    order.paymentStatus = 'paid';
    await order.save();
    res.status(200).json({ verified: true, order });
  } catch (error) {
    if (reporterRequestStarted) {
      const errorStatus = Number.isInteger(error.status)
        ? error.status
        : Number.isInteger(error.statusCode)
          ? error.statusCode
          : null;
      const sanitizedMessage = errorStatus === 401
        ? 'Safepay Reporter authentication failed'
        : errorStatus === 400
          ? 'Safepay Reporter rejected the request'
          : 'Safepay Reporter request failed; provider details redacted';

      console.error('[Safepay verify] Reporter request error', {
        httpStatus: reporterHttpStatus ?? errorStatus,
        message: sanitizedMessage,
      });
    }

    res.status(error.statusCode || 502).json({
      message: error.statusCode ? error.message : 'Could not verify Safepay payment',
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate('user', 'name email');

    if (order) {
      res.status(200).json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getUserOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Invalid order id' });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.params.userId,
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = req.body.status || order.status;
      const updatedOrder = await order.save();
      res.status(200).json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = {
  addOrderItems,
  createSafepaySession,
  verifySafepayPayment,
  getOrderById,
  getMyOrders,
  getUserOrders,
  getUserOrderById,
  updateOrderStatus,
};
