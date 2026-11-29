// utils/quantity.js — an order quantity is a whole number of at least 1.
export const isQuantity = (value) => Number.isInteger(Number(value)) && Number(value) >= 1;
