export const CATEGORY_IMAGES: Record<string, string> = {
  "solar-equipment": "/mwanga-hero-solar.webp",
  "cctv-cameras": "/mwanga-hero-security.webp",
  routers: "/mwanga-hero-networking.webp",
  "network-switches": "/mwanga-hero-networking.webp",
  cables: "/mwanga-hero-networking.webp",
};

export function getProductImage(product: {
  category?: string | null;
  imageUrl?: string | null;
  image?: string | null;
}) {
  const categoryImage = CATEGORY_IMAGES[product.category || ""];
  const remoteImage = product.imageUrl || product.image;
  return categoryImage || remoteImage || "/mwanga-services.webp";
}

export function isStorefrontProduct(product: {
  price?: number | string | null;
  name?: string | null;
}) {
  const price = Number(product.price || 0);
  return price > 1 && !/test product/i.test(product.name || "");
}
