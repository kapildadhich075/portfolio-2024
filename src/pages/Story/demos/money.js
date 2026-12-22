const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const rupees = (amount) => `${amount < 0 ? "−" : ""}₹${format.format(Math.abs(amount))}`;
