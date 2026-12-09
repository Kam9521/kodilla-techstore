import { formatPrice } from "../utils/formatPrice";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { clearCart, syncCartProducts } from "../features/cart/cartSlice";
import { fetchProducts } from "../features/products/productsSlice";
import { createOrder } from "../features/orders/ordersSlice";
import "./CheckoutPage.css";
import { store } from "../app/store";

type CheckoutField = "customerName" | "email" | "phone" | "address";

type CheckoutFieldErrors = Partial<Record<CheckoutField, string>>;

const validationMessages: Record<string, string> = {
  "Phone number has an invalid format": "Podaj prawidłowy numer telefonu.",
  "Customer name cannot contain only whitespace":
    "Imię i nazwisko nie może zawierać samych spacji.",
  "Address cannot contain only whitespace":
    "Adres dostawy nie może zawierać samych spacji.",
};

const checkoutFields: CheckoutField[] = [
  "customerName",
  "email",
  "phone",
  "address",
];

function translateValidationMessage(message: string): string {
  if (validationMessages[message]) {
    return validationMessages[message];
  }

  const fieldLabels: Record<CheckoutField, string> = {
    customerName: "Imię i nazwisko",
    email: "Adres e-mail",
    phone: "Numer telefonu",
    address: "Adres dostawy",
  };

  const maxLengthMatch = message.match(
    /^(\w+) must be shorter than or equal to (\d+) characters$/,
  );

  if (maxLengthMatch) {
    const field = maxLengthMatch[1] as CheckoutField;

    if (checkoutFields.includes(field)) {
      return `${fieldLabels[field]} może mieć maksymalnie ${maxLengthMatch[2]} znaków.`;
    }
  }

  if (message.includes("email must be an email")) {
    return "Podaj prawidłowy adres e-mail.";
  }

  return message;
}

function parseValidationErrors(messages: string[]) {
  const fieldErrors: CheckoutFieldErrors = {};
  const generalErrors: string[] = [];

  for (const message of messages) {
    const translatedMessage = translateValidationMessage(message);

    const field = checkoutFields.find(
      (fieldName) =>
        message.toLowerCase().includes(fieldName.toLowerCase()) ||
        (fieldName === "phone" && message.startsWith("Phone number")) ||
        (fieldName === "customerName" && message.startsWith("Customer name")) ||
        (fieldName === "address" && message.startsWith("Address")),
    );

    if (field) {
      fieldErrors[field] = fieldErrors[field]
        ? `${fieldErrors[field]} ${translatedMessage}`
        : translatedMessage;
    } else {
      generalErrors.push(translatedMessage);
    }
  }

  return { fieldErrors, generalErrors };
}

export default function CheckoutPage() {
  const items = useAppSelector((state) => state.cart.items);
  const orderStatus = useAppSelector((state) => state.orders.status);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const sending = orderStatus === "pending";

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});

  const [syncStatus, setSyncStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const [unavailableProductIds, setUnavailableProductIds] = useState<string[]>(
    [],
  );

  useEffect(() => {
    let active = true;

    const synchronizeCheckout = async () => {
      try {
        const products = await dispatch(fetchProducts()).unwrap();

        if (!active) return;

        const currentItems = store.getState().cart.items;
        const availableIds = new Set(products.map((product) => product.id));

        setUnavailableProductIds(
          currentItems
            .map((item) => item.product.id)
            .filter((id) => !availableIds.has(id)),
        );

        dispatch(syncCartProducts(products));
        setSyncStatus("ready");
      } catch {
        if (active) {
          setSyncStatus("error");
        }
      }
    };

    void synchronizeCheckout();

    return () => {
      active = false;
    };
  }, [dispatch]);

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
  });

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const updateField = (field: CheckoutField, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      items.length === 0 ||
      sending ||
      syncStatus !== "ready" ||
      unavailableProductIds.length > 0
    ) {
      return;
    }

    setError("");
    setFieldErrors({});

    const orderData = {
      ...form,
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        note: item.note,
      })),
    };

    const result = await dispatch(createOrder(orderData));

    if (createOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      navigate("/", { state: { orderSuccess: true } });
      return;
    }

    if (createOrder.rejected.match(result)) {
      const apiError = result.payload;

      if (!apiError) {
        setError("Wystąpił nieoczekiwany błąd podczas składania zamówienia.");
        return;
      }

      if (apiError.status === 400) {
        const { fieldErrors: parsedErrors, generalErrors } =
          parseValidationErrors(apiError.messages);

        setFieldErrors(parsedErrors);

        if (generalErrors.length > 0) {
          setError(generalErrors.join(" "));
          return;
        }

        if (Object.keys(parsedErrors).length > 0) {
          return;
        }
      }

      setError(
        apiError.status >= 500
          ? "Wystąpił błąd serwera. Spróbuj ponownie później."
          : apiError.status === 0
            ? apiError.messages.join(" ") ||
              "Nie udało się połączyć z serwerem."
            : "Nie udało się złożyć zamówienia.",
      );
    }
  };

  if (items.length === 0) {
    return (
      <main className="checkout-page">
        <section className="checkout-empty-card">
          <span className="checkout-eyebrow">TechStore / Zamówienie</span>
          <h1 className="checkout-title">Koszyk jest pusty</h1>
          <p>
            Dodaj produkty do koszyka, aby przejść do finalizacji zamówienia.
          </p>
          <Link className="checkout-empty-link" to="/">
            ← Wróć do produktów
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <Link className="checkout-back-link" to="/cart">
        ← Wróć do koszyka
      </Link>

      <header>
        <span className="checkout-eyebrow">✦ TechStore / Finalizacja</span>
        <h1 className="checkout-title">Finalizacja zamówienia</h1>
        <p className="checkout-description">
          Uzupełnij dane kontaktowe i adres dostawy, aby sfinalizować zakup.
        </p>
      </header>

      <div className="checkout-layout">
        <section className="checkout-form-card">
          <h2 className="checkout-section-title">Dane zamawiającego</h2>
          <p className="checkout-section-description">
            Pola formularza są wymagane do złożenia zamówienia.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="checkout-fields">
              <label className="checkout-field">
                Imię i nazwisko
                <input
                  className="checkout-input"
                  required
                  maxLength={191}
                  autoComplete="name"
                  placeholder="Jan Kowalski"
                  value={form.customerName}
                  aria-invalid={Boolean(fieldErrors.customerName)}
                  aria-describedby={
                    fieldErrors.customerName ? "checkout-name-error" : undefined
                  }
                  onChange={(event) =>
                    updateField("customerName", event.target.value)
                  }
                />
                {fieldErrors.customerName && (
                  <span
                    id="checkout-name-error"
                    className="checkout-field-error"
                    role="alert"
                  >
                    {fieldErrors.customerName}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                Adres e-mail
                <input
                  className="checkout-input"
                  required
                  type="email"
                  maxLength={191}
                  autoComplete="email"
                  placeholder="jan@example.com"
                  value={form.email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "checkout-email-error" : undefined
                  }
                  onChange={(event) => updateField("email", event.target.value)}
                />
                {fieldErrors.email && (
                  <span
                    id="checkout-email-error"
                    className="checkout-field-error"
                    role="alert"
                  >
                    {fieldErrors.email}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                Numer telefonu
                <input
                  className="checkout-input"
                  required
                  type="tel"
                  maxLength={191}
                  autoComplete="tel"
                  placeholder="+48 500 600 700"
                  value={form.phone}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "checkout-phone-error" : undefined
                  }
                  onChange={(event) => updateField("phone", event.target.value)}
                />
                {fieldErrors.phone && (
                  <span
                    id="checkout-phone-error"
                    className="checkout-field-error"
                    role="alert"
                  >
                    {fieldErrors.phone}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                Adres dostawy
                <textarea
                  className="checkout-textarea"
                  required
                  maxLength={191}
                  autoComplete="street-address"
                  placeholder="Ulica, numer domu, kod pocztowy, miejscowość"
                  value={form.address}
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={
                    fieldErrors.address ? "checkout-address-error" : undefined
                  }
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                />
                {fieldErrors.address && (
                  <span
                    id="checkout-address-error"
                    className="checkout-field-error"
                    role="alert"
                  >
                    {fieldErrors.address}
                  </span>
                )}
              </label>
            </div>

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}
            {syncStatus === "loading" && (
              <p role="status">Sprawdzanie aktualnych cen produktów...</p>
            )}

            {syncStatus === "error" && (
              <p role="alert" className="checkout-error">
                Nie udało się sprawdzić aktualnych cen. Odśwież stronę, aby
                spróbować ponownie.
              </p>
            )}

            {unavailableProductIds.length > 0 && (
              <p role="alert" className="checkout-error">
                Niektóre produkty nie są już dostępne. Wróć do koszyka i usuń je
                przed złożeniem zamówienia.
              </p>
            )}

            <button
              className="checkout-submit-button"
              type="submit"
              disabled={
                sending ||
                syncStatus !== "ready" ||
                unavailableProductIds.length > 0
              }
            >
              {sending
                ? "Wysyłanie zamówienia..."
                : `Złóż zamówienie • ${formatPrice(total)} →`}
            </button>
          </form>
        </section>

        <aside className="checkout-summary-card">
          <h2 className="checkout-summary-title">Twoje zamówienie</h2>

          {items.map((item) => (
            <div className="checkout-summary-item" key={item.product.id}>
              <img
                className="checkout-summary-image"
                src={item.product.image}
                alt={item.product.name}
              />

              <div className="checkout-summary-info">
                <p className="checkout-summary-name">{item.product.name}</p>
                <p className="checkout-summary-quantity">
                  Ilość: {item.quantity}
                </p>
                <p className="checkout-summary-price">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
                {item.note && (
                  <p className="checkout-summary-note">Uwagi: {item.note}</p>
                )}
              </div>
            </div>
          ))}

          <div className="checkout-summary-divider" />

          <div className="checkout-summary-total">
            <span>Łącznie</span>
            <strong>{formatPrice(total)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}
