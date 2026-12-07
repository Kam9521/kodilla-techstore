import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export type CreateOrderPayload = {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: {
    productId: string;
    quantity: number;
    note?: string;
  }[];
};
type OrderStatus = "idle" | "pending" | "succeeded" | "failed";

type OrderError = {
  status: number;
  messages: string[];
};

type OrdersState = {
  status: OrderStatus;
  error: OrderError | null;
};

const initialState: OrdersState = {
  status: "idle",
  error: null,
};

export const createOrder = createAsyncThunk<
  void,
  CreateOrderPayload,
  { rejectValue: OrderError }
>("orders/createOrder", async (order, { rejectWithValue }) => {
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      const errorData: unknown = await response.json().catch(() => null);

      let messages: string[] = [];

      if (
        errorData &&
        typeof errorData === "object" &&
        "message" in errorData
      ) {
        const message = errorData.message;

        if (Array.isArray(message)) {
          messages = message.filter(
            (value): value is string => typeof value === "string",
          );
        } else if (typeof message === "string") {
          messages = [message];
        }
      }

      return rejectWithValue({
        status: response.status,
        messages,
      });
    }
  } catch {
    return rejectWithValue({
      status: 0,
      messages: ["Nie udało się połączyć z serwerem."],
    });
  }
});

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    resetOrderStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? {
          status: 0,
          messages: ["Wystąpił nieoczekiwany błąd."],
        };
      });
  },
});

export const { resetOrderStatus } = ordersSlice.actions;

export default ordersSlice.reducer;
