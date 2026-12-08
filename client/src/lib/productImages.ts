export const CATEGORY_IMAGES: Record<string, string> = {
  "solar-equipment": "/products/hybrid-solar.jpg",
  "cctv-cameras": "/products/ptz-turret-cctv.jpg",
  routers: "/products/wifi6-router.jpg",
  "network-switches": "/products/managed-switch.jpg",
  cables: "/products/cat6-fiber-cables.jpg",
};

const KNOWN_BROKEN_OR_LEGACY_HOSTS = [
  "uniview.com",
  "via.placeholder.com",
  "meraki.cisco.com",
  "store.ui.com",
  "m.media-amazon.com",
  "media-amazon.com",
  "images-na.ssl-images-amazon.com",
  "www.netgear.com/images",
  "www.downloads.netgear.com",
  "imaxcameras.com",
  "static.tp-link.com",
  "cdn.shopify.com/s/files/1/0659/6529/7599",
  "mikrotik.com",
  "claire.solar",
  "reolink.us",
  "reolink.com",
  "images.svc.ui.com",
];

export function isBlockedOrLegacyImageUrl(url: string): boolean {
  const lower = (url || "").trim().toLowerCase();
  if (!lower) return true;
  if (lower.startsWith("/services/") || lower.startsWith("/products/")) {
    return false;
  }
  return KNOWN_BROKEN_OR_LEGACY_HOSTS.some(host => lower.includes(host));
}

function resolveProductSpecificImage(product: {
  id?: number | null;
  name?: string | null;
  category?: string | null;
}): string | null {
  const id = Number(product.id);
  const name = (product.name || "").toLowerCase();

  if (id === 101 || id === 999 || name.includes("alpha 1") || name.includes("generator")) {
    return "/products/solar-generator.jpg";
  }
  if (
    id === 104 ||
    id === 105 ||
    name.includes("streetlight") ||
    name.includes("street light")
  ) {
    return "/products/solar-streetlight.jpg";
  }
  if (
    id === 102 ||
    id === 103 ||
    id === 106 ||
    name.includes("delta") ||
    name.includes("inverter") ||
    name.includes("solar home")
  ) {
    return "/products/hybrid-solar.jpg";
  }
  if (
    id === 201 ||
    id === 202 ||
    name.includes("reolink") ||
    name.includes("argus") ||
    name.includes("pan-tilt")
  ) {
    return "/products/smart-cctv-wifi.jpg";
  }
  if (id === 203 || id === 204 || name.includes("ptz") || name.includes("turret")) {
    return "/products/ptz-turret-cctv.jpg";
  }
  if (
    id === 205 ||
    id === 206 ||
    id === 207 ||
    name.includes("bullet") ||
    name.includes("dome")
  ) {
    return "/products/bullet-dome-cctv.jpg";
  }
  if (
    id === 301 ||
    id === 308 ||
    id === 309 ||
    name.includes("ax6000") ||
    name.includes("tp-link") ||
    name.includes("mikrotik") ||
    name.includes("ax3") ||
    name.includes("unifi 6") ||
    name.includes("access point")
  ) {
    return "/products/wifi6-router.jpg";
  }
  if (id === 302 || name.includes("meraki") || name.includes("firewall")) {
    return "/products/meraki-firewall.jpg";
  }
  if (
    id === 303 ||
    id === 306 ||
    name.includes("cat6") ||
    name.includes("fiber optic cable")
  ) {
    return "/products/cat6-fiber-cables.jpg";
  }
  if (
    id === 304 ||
    id === 307 ||
    name.includes("dream machine") ||
    name.includes("gpon") ||
    name.includes("fiberhome") ||
    name.includes("fibehome")
  ) {
    return "/products/fiber-ont-router.jpg";
  }
  if (
    id === 305 ||
    name.includes("netgear") ||
    name.includes("gs110") ||
    name.includes("switch")
  ) {
    return "/products/managed-switch.jpg";
  }
  return null;
}

function parseImageField(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (v): v is string => typeof v === "string" && v.trim().length > 0
          );
        }
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return [];
}

export function getProductImages(product: {
  id?: number | null;
  name?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  image?: string | string[] | null;
  images?: string[] | null;
}): string[] {
  const fromArray = parseImageField(product.images);
  const fromImage = parseImageField(product.image);
  const fromUrl = parseImageField(product.imageUrl);
  const validRaw = Array.from(
    new Set([...fromArray, ...fromUrl, ...fromImage])
  ).filter(url => !isBlockedOrLegacyImageUrl(url));

  if (validRaw.length > 0) return validRaw;

  const matched = resolveProductSpecificImage(product);
  if (matched) return [matched];

  const categoryImage = CATEGORY_IMAGES[product.category || ""];
  return [categoryImage || "/products/hybrid-solar.jpg"];
}

export function getProductImage(product: {
  id?: number | null;
  name?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  image?: string | string[] | null;
  images?: string[] | null;
}): string {
  return getProductImages(product)[0];
}

export function isStorefrontProduct(product: {
  price?: number | string | { value?: number | string } | null;
  name?: string | null;
}) {
  if (/test product\s*[—-]\s*1\s*kes/i.test(product.name || "")) return false;
  const raw =
    typeof product.price === "object" && product.price !== null
      ? product.price.value
      : product.price;
  const parsed = Number(String(raw ?? "").replace(/[^0-9.]/g, ""));
  return !Number.isFinite(parsed) || parsed >= 0;
}
