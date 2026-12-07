export const CATEGORY_IMAGES: Record<string, string> = {
  "solar-equipment": "/mwanga-hero-solar.jpg",
  "cctv-cameras": "/mwanga-hero-security.jpg",
  routers: "/mwanga-hero-networking.jpg",
  "network-switches": "/mwanga-hero-networking.jpg",
  cables: "/mwanga-hero-networking.jpg",
};

export function getProductImage(product: {
  category?: string | null;
  imageUrl?: string | null;
  image?: string | null;
}) {
  const remoteImage = product.imageUrl || product.image;
  return (
    remoteImage ||
    CATEGORY_IMAGES[product.category || ""] ||
    "/mwanga-services.jpg"
  );
}

export function isStorefrontProduct(product: {
  price?: number | string | null;
  name?: string | null;
}) {
  const price = Number(product.price || 0);
  return price > 1 && !/test product/i.test(product.name || "");
}
