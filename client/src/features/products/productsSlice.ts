import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  images: string[];
}

interface ProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
  selectedProduct: Product | null;
  selectedProductLoading: boolean;
  selectedProductError: string | null;
  selectedProductRequestId: string | null;
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  error: null,
  selectedProduct: null,
  selectedProductLoading: false,
  selectedProductError: null,
  selectedProductRequestId: null,
};

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async () => {
    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error("Nie udało się pobrać produktów");
    }

    return (await response.json()) as Product[];
  },
  {
    condition: (_, { getState }) => {
      const state = getState() as { products: ProductsState };

      return !state.products.loading;
    },
  },
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (id: string) => {
    const response = await fetch(`/api/products/${encodeURIComponent(id)}`);

    if (response.status === 404) {
      throw new Error("Nie znaleziono produktu");
    }

    if (!response.ok) {
      throw new Error("Nie udało się pobrać produktu");
    }

    return (await response.json()) as Product;
  },
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Wystąpił błąd";
      })
      .addCase(fetchProductById.pending, (state, action) => {
        state.selectedProductLoading = true;
        state.selectedProductError = null;
        state.selectedProduct = null;
        state.selectedProductRequestId = action.meta.requestId;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        if (state.selectedProductRequestId !== action.meta.requestId) {
          return;
        }

        state.selectedProductLoading = false;
        state.selectedProduct = action.payload;
        state.selectedProductRequestId = null;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        if (state.selectedProductRequestId !== action.meta.requestId) {
          return;
        }

        state.selectedProductLoading = false;
        state.selectedProductError = action.error.message ?? "Wystąpił błąd";
        state.selectedProductRequestId = null;
      });
  },
});

export default productsSlice.reducer;
