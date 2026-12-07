const priceFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
});

export const formatPrice = (price: number): string => {
  return priceFormatter.format(price);
};
