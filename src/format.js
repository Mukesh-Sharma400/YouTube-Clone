const shortNumber = new Intl.NumberFormat("en", { notation: "compact" });
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export const formatShortNumber = (number) => shortNumber.format(number);
export const formatNumber = (number) => number.toLocaleString("en");
export const formatDate = (value) => (value ? date.format(new Date(value)) : "");
