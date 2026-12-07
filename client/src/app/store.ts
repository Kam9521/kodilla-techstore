import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "../features/products/productsSlice";
import cartReducer, { type CartItem } from "../features/cart/cartSlice";
import type { Product } from "../features/products/productsSlice";
import ordersReducer from "../features/orders/ordersSlice";

const CART_STORAGE_KEY = "techstore_cart";

// Check whether the value is a non-null object
const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

// Validate product data loaded from localStorage
const isValidProduct = (value: unknown): value is Product => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    typeof value.image === "string" &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === "string")
  );
};

// Validate cart items before restoring Redux state
const isValidCartItem = (value: unknown): value is CartItem => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isValidProduct(value.product) &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= 100 &&
    typeof value.note === "string"
  );
};

// Load only valid cart items from localStorage
const loadCart = (): CartItem[] => {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
      return [];
    }

    const parsedCart: unknown = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart.filter(isValidCartItem);
  } catch (error) {
    console.error("Failed to load cart:", error);
    return [];
  }
};

// Configure Redux Store
export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
  },
  preloadedState: {
    cart: {
      items: loadCart(),
    },
  },
});

// Automatically save cart changes to localStorage
let previousCart = store.getState().cart.items;

// Save cart only when its state changes
store.subscribe(() => {
  const currentCart = store.getState().cart.items;

  if (currentCart === previousCart) {
    return;
  }

  previousCart = currentCart;

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(currentCart));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
