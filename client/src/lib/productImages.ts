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
  return remoteImage || categoryImage || "/mwanga-services.webp";
}

export function isStorefrontProduct(product: {
  price?: number | string | { value?: number | string } | null;
  name?: string | null;
}) {
  if (/test product/i.test(product.name || "")) return false;
  const raw =
    typeof product.price === "object" && product.price !== null
      ? product.price.value
      : product.price;
  const parsed = Number(String(raw ?? "").replace(/[^0-9.]/g, ""));
  // Keep valid named records visible even when a legacy database row has an
  // unparseable price; the catalog can still display and open the product.
  return !Number.isFinite(parsed) || parsed > 1;
}
