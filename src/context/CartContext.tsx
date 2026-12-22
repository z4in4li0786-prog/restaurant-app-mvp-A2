import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native'; // Error alert ke liye

import { useAuth } from './AuthContext';
import useApi from '../hooks/useApi';
import {
  cartReducer,
  initialCartState,
} from '../reducers/cartReducer';

export type CartItem = {
  _id: string;
  name: string;
  price: number;
  emoji: string;
  quantity: number;
};

export type Order = {
  _id: string;
  items: CartItem[];
  totalAmount: number;
  status: string;
  orderType: string;
  paymentMethod: string;
  paymentStatus: string;
  safepayTracker?: string;
  safepayEnvironment?: 'sandbox' | 'production';
  createdAt: string;
  deliveryAddress?: {
    houseAddress?: string;
    area?: string;
    city?: string;
  };
  phone?: string;
};

type SavedDeliveryAddress = {
  houseAddress?: string;
  area?: string;
  city?: string;
  phone?: string;
};

type OrderDeliveryDetails = {
  deliveryAddress?: {
    houseAddress?: string;
    area?: string;
    city?: string;
  };
  phone?: string;
};

const getSavedDeliveryDetails = async (userId: string | null): Promise<OrderDeliveryDetails> => {
  if (!userId) return {};

  const savedAddress = await AsyncStorage.getItem(`deliveryAddress_${userId}`);
  if (!savedAddress) return {};

  const address = JSON.parse(savedAddress) as SavedDeliveryAddress;
  return {
    deliveryAddress: {
      houseAddress: address.houseAddress,
      area: address.area,
      city: address.city,
    },
    phone: address.phone,
  };
};

export type SafepaySession = {
  orderId: string;
  tracker: string;
  checkoutUrl: string;
  totalAmount: number;
};

type CartContextType = {
  cartItems: CartItem[];
  orders: Order[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  removeFromCart: (id: string) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  placeOrder: (orderType: string, paymentMethod?: string) => Promise<Order | null>;
  createSafepaySession: (callbackUrl: string, orderType: string) => Promise<SafepaySession>;
  verifySafepayPayment: (
    orderId: string,
    tracker: string,
    clearCartAfterVerification?: boolean
  ) => Promise<{ verified: boolean; order?: Order }>;
  loadOrders: () => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartState, dispatch] = useReducer(cartReducer, initialCartState);
  const [orders, setOrders] = useState<Order[]>([]);
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const activeUserId = useRef(userId);
  activeUserId.current = userId;
  const ordersRequestVersion = useRef(0);

  const { request } = useApi();

  const loadOrders = useCallback(async () => {
    const requestUserId = activeUserId.current;
    const requestVersion = ++ordersRequestVersion.current;

    try {
      const ordersUrl = requestUserId
        ? `/orders/user/${encodeURIComponent(requestUserId)}`
        : '/orders';
      const data = await request('GET', ordersUrl);
      if (
        requestVersion === ordersRequestVersion.current &&
        requestUserId === activeUserId.current
      ) {
        setOrders(data);
      }
    } catch (error) {
      if (
        requestVersion === ordersRequestVersion.current &&
        requestUserId === activeUserId.current
      ) {
        console.log('Could not load orders:', error);
      }
    }
  }, [request]);

  useEffect(() => {
    ordersRequestVersion.current += 1;
    setOrders([]);
    if (userId) {
      void loadOrders();
    }

    return () => {
      ordersRequestVersion.current += 1;
    };
  }, [userId, loadOrders]);

  const cartItems = cartState.cartItems;

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    dispatch({ type: 'ADD_TO_CART', payload: item });
  };

  const increaseQuantity = (id: string) => {
    dispatch({ type: 'INCREASE_QUANTITY', payload: id });
  };

  const decreaseQuantity = (id: string) => {
    dispatch({ type: 'DECREASE_QUANTITY', payload: id });
  };

  const removeFromCart = (id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: id });
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const placeOrder = async (
    orderType: string,
    paymentMethod = 'Cash on Delivery'
  ): Promise<Order | null> => {
    const requestUserId = activeUserId.current;
    try {
      const deliveryDetails = await getSavedDeliveryDetails(requestUserId);
      const orderData = {
        items: cartItems.map((item) => ({
          menuItem: String(item._id),
          quantity: Number(item.quantity),
        })),
        orderType: orderType || 'Dine-in',
        paymentMethod,
        ...deliveryDetails,
      };

      const orderUrl = requestUserId
        ? `/orders/user/${encodeURIComponent(requestUserId)}`
        : '/orders';
      const response = await request('POST', orderUrl, orderData);

      if (requestUserId && activeUserId.current === requestUserId) {
        dispatch({ type: 'CLEAR_CART' });
        setOrders((prev) => [response, ...prev]);
      }
      return response;
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
      console.log('🔴 ORDER FAILED EXACT REASON:', errorMsg);
      Alert.alert('Order Failed', errorMsg || 'Server se connect nahi ho pa raha.');
      return null;
    }
  };

  const createSafepaySession = async (
    callbackUrl: string,
    orderType: string
  ): Promise<SafepaySession> => {
    const requestUserId = activeUserId.current;
    const deliveryDetails = await getSavedDeliveryDetails(requestUserId);
    const sessionUrl = requestUserId
      ? `/orders/user/${encodeURIComponent(requestUserId)}/safepay/session`
      : '/orders/safepay/session';

    return request('POST', sessionUrl, {
      items: cartItems.map((item) => ({
        menuItem: item._id,
        quantity: item.quantity,
      })),
      orderType,
      callbackUrl,
      ...deliveryDetails,
    });
  };

  const verifySafepayPayment = async (
    orderId: string,
    tracker: string,
    clearCartAfterVerification = true
  ): Promise<{ verified: boolean; order?: Order }> => {
    const requestUserId = activeUserId.current;
    const verifyUrl = requestUserId
      ? `/orders/user/${encodeURIComponent(requestUserId)}/safepay/verify`
      : '/orders/safepay/verify';
    const result = await request('POST', verifyUrl, {
      orderId,
      tracker,
    });

    if (requestUserId && activeUserId.current === requestUserId) {
      if (result.verified && result.order) {
        if (clearCartAfterVerification) {
          dispatch({ type: 'CLEAR_CART' });
        }
        setOrders((previousOrders) => [
          result.order,
          ...previousOrders.filter((order) => order._id !== result.order._id),
        ]);
      }
    }

    return result;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        orders,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        getTotalItems,
        getTotalPrice,
        placeOrder,
        createSafepaySession,
        verifySafepayPayment,
        loadOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}