// utils/returnPath.js — where sign-in may send someone back to. Only a product
// page of this site: anything else could be used to forward people elsewhere.
const PRODUCT_PAGE = /^\/products\/[\w-]+(#reviews)?$/;

export const safeReturnPath = (value) => (typeof value === 'string' && PRODUCT_PAGE.test(value) ? value : null);
