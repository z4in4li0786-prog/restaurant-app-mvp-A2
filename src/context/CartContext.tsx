
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from 'react';

import useApi from '../hooks/useApi';
import {
  cartReducer,
  initialCartState,
} from '../reducers/cartReducer';

// CartItem: MongoDB _id (string) use karein, local id (number) nahi
export type CartItem = {
  _id: string;        // MongoDB ID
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
  createdAt: string;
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
  placeOrder: (orderType: string) => Promise<Order | null>;
  loadOrders: () => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartState, dispatch] = useReducer(cartReducer, initialCartState);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // useApi hook use karein
  const { request } = useApi();

  useEffect(() => {
    loadOrders();
  }, []);

  // Backend se user ke orders load karein
  const loadOrders = async () => {
    try {
      const data = await request('GET', '/orders');
      setOrders(data);
    } catch (error) {
      console.log('Could not load orders:', error);
    }
  };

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

  // A2: Order backend API par bhejein
  const placeOrder = async (orderType: string): Promise<Order | null> => {
    try {
      const orderData = {
        items: cartItems.map((item) => ({
          menuItem: item._id,     // Backend ko MongoDB ID chahiye
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount: getTotalPrice(),
        orderType: orderType || 'Dine-in',
      };

      // Backend API call (token automatic attach hoga)
      const response = await request('POST', '/orders', orderData);

      // Cart clear karein
      dispatch({ type: 'CLEAR_CART' });

      // Orders list update karein
      setOrders((prev) => [response, ...prev]);

      return response;
    } catch (error) {
      console.log('Order failed:', error);
      return null;
    }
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