// data/products/relatedProductsData.js
import { products } from './productsData';

export function getRelatedProducts(product, limit = 8) {
  if (!product) return [];

  const categorySlug = product.category?.slug ?? product.category;

  const sameCategory = products.filter((item) => {
    const itemCategorySlug = item.category?.slug ?? item.category;
    return itemCategorySlug === categorySlug && item.id !== product.id;
  });

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  const fallback = products.filter(
    (item) => item.id !== product.id && !sameCategory.includes(item)
  );

  return [...sameCategory, ...fallback].slice(0, limit);
}
