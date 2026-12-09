import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../products/productsSlice";

export interface CartItem {
  product: Product;
  quantity: number;
  note: string;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{ product: Product; quantity: number }>,
    ) => {
      const { product, quantity } = action.payload;
      const existing = state.items.find(
        (item) => item.product.id === product.id,
      );

      if (!Number.isInteger(quantity) || quantity < 1) {
        return;
      }

      if (existing) {
        existing.quantity = Math.min(100, existing.quantity + quantity);
      } else {
        state.items.push({
          product,
          quantity: Math.min(100, quantity),
          note: "",
        });
      }
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) => {
      const item = state.items.find(
        (item) => item.product.id === action.payload.productId,
      );

      if (
        item &&
        Number.isInteger(action.payload.quantity) &&
        action.payload.quantity >= 1
      ) {
        item.quantity = Math.min(100, action.payload.quantity);
      }
    },

    updateNote: (
      state,
      action: PayloadAction<{ productId: string; note: string }>,
    ) => {
      const item = state.items.find(
        (item) => item.product.id === action.payload.productId,
      );

      if (item) {
        item.note = action.payload.note;
      }
    },
    syncCartProducts: (state, action: PayloadAction<Product[]>) => {
      const productsById = new Map(
        action.payload.map((product) => [product.id, product]),
      );

      state.items.forEach((item) => {
        const currentProduct = productsById.get(item.product.id);

        if (currentProduct) {
          item.product = currentProduct;
        }
      });
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.product.id !== action.payload,
      );
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  updateNote,
  syncCartProducts,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
