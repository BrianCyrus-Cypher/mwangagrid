import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { getProductImages } from "@/lib/productImages";
import {
  ShoppingCart,
  Package,
  CheckCircle2,
  Truck,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

interface ProductModalProps {
  product: {
    id: number;
    name: string;
    price: number | string;
    description?: string | null;
    category?: string | null;
    imageUrl?: string | null;
    image?: string | null;
    images?: string[] | null;
    inStock?: boolean;
    stock?: number;
    warranty?: string | null;
    specifications?: unknown;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  "solar-equipment": "Solar Equipment",
  "cctv-cameras": "CCTV Cameras",
  routers: "Routers",
  "network-switches": "Network Switches",
  cables: "Cables",
};

function formatSpecLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function formatSpecValue(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (Array.isArray(val)) {
    return val
      .map(v => formatSpecValue(v))
      .filter(Boolean)
      .join(", ");
  }
  if (typeof val === "object") {
    return Object.entries(val as Record<string, unknown>)
      .map(([k, v]) => `${formatSpecLabel(k)}: ${formatSpecValue(v)}`)
      .filter(Boolean)
      .join(" · ");
  }
  return String(val).trim();
}

function parseSpecifications(raw: unknown): {
  pairs: Array<{ label: string; value: string }>;
  highlights: string[];
} {
  if (!raw) return { pairs: [], highlights: [] };

  let data: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return { pairs: [], highlights: [] };
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        data = JSON.parse(trimmed);
      } catch {
        data = trimmed;
      }
    }
  }

  if (Array.isArray(data)) {
    return {
      pairs: [],
      highlights: data.map(v => formatSpecValue(v)).filter(Boolean),
    };
  }

  if (typeof data === "object" && data !== null) {
    const pairs = Object.entries(data as Record<string, unknown>)
      .map(([k, v]) => ({
        label: formatSpecLabel(k),
        value: formatSpecValue(v),
      }))
      .filter(entry => entry.label && entry.value);
    return { pairs, highlights: [] };
  }

  const lines = String(data)
    .split(/\r?\n|;|•/)
    .map(l => l.trim())
    .filter(Boolean);

  const pairs: Array<{ label: string; value: string }> = [];
  const highlights: string[] = [];

  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < line.length - 1 && colonIdx < 32) {
      pairs.push({
        label: formatSpecLabel(line.slice(0, colonIdx)),
        value: line.slice(colonIdx + 1).trim(),
      });
    } else {
      highlights.push(line);
    }
  }

  return { pairs, highlights };
}

export default function ProductModal({
  product,
  open,
  onOpenChange,
}: ProductModalProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [activeImg, setActiveImg] = useState(0);
  const [autoplayPaused, setAutoplayPaused] = useState(false);
  const touchStartX = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const allImages = product ? getProductImages(product) : [];

  const advance = useCallback(
    (dir: number) => {
      setActiveImg(i => {
        const count = Math.max(allImages.length, 1);
        return (i + dir + count) % count;
      });
    },
    [allImages.length]
  );

  useEffect(() => {
    if (!open || !product || autoplayPaused || allImages.length < 2) return;
    intervalRef.current = setInterval(() => advance(1), 4000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [open, autoplayPaused, advance, allImages.length, product]);

  if (!product) return null;

  const numericPrice = Number(product.price) || 0;
  const inStock =
    product.inStock !== false && (product.stock === undefined || product.stock > 0);
  const { pairs: specPairs, highlights: specHighlights } = parseSpecifications(
    product.specifications
  );

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: numericPrice,
        image: allImages[0],
        category: product.category || "hardware",
        itemType: "product",
      });
    }
    toast.success(`Added ${quantity} × ${product.name} to cart`);
    onOpenChange(false);
    setQuantity(1);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={v => {
        onOpenChange(v);
        if (!v) {
          setFailedImages({});
          setActiveImg(0);
          setQuantity(1);
          setAutoplayPaused(false);
        }
      }}
    >
      <DialogContent className="max-w-[95vw] md:max-w-3xl max-h-[90vh] overflow-y-auto p-0 gap-0 border border-[#89ADDB] bg-[#C9DEF5] rounded-2xl shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Crisp Dark Blue Studio Image Stage */}
          <div className="bg-[#B8D1ED] p-5 sm:p-6 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-[#89ADDB]">
            <div
              className="relative aspect-[4/3] rounded-2xl bg-blue-card-stage overflow-hidden flex items-center justify-center group border border-[#1D4ED8]/30"
              onTouchStart={e => {
                touchStartX.current = e.touches[0].clientX;
                setAutoplayPaused(true);
              }}
              onTouchEnd={e => {
                const diff = e.changedTouches[0].clientX - touchStartX.current;
                if (Math.abs(diff) > 45) advance(diff > 0 ? -1 : 1);
                setTimeout(() => setAutoplayPaused(false), 5000);
              }}
              onMouseEnter={() => setAutoplayPaused(true)}
              onMouseLeave={() => setAutoplayPaused(false)}
            >
              {allImages.length > 0 && !failedImages[activeImg] ? (
                <img
                  src={allImages[activeImg]}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-opacity duration-300"
                  onError={() =>
                    setFailedImages(prev => ({ ...prev, [activeImg]: true }))
                  }
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 text-[#1D4ED8]/40">
                  <Package className="w-16 h-16" />
                  <span className="text-xs font-medium text-[#41577A]">
                    Mwanga Grid Hardware
                  </span>
                </div>
              )}

              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      advance(-1);
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#C9DEF5]/95 border border-[#89ADDB] flex items-center justify-center shadow-sm hover:bg-[#B3CCE8] z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#081224]" />
                  </button>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      advance(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#C9DEF5]/95 border border-[#89ADDB] flex items-center justify-center shadow-sm hover:bg-[#B3CCE8] z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4 text-[#081224]" />
                  </button>
                </>
              )}
            </div>

            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {allImages.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setActiveImg(i);
                      setAutoplayPaused(true);
                    }}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all bg-[#0D1D36] ${
                      i === activeImg
                        ? "border-[#1D4ED8]"
                        : "border-[#89ADDB] hover:border-[#60A5FA]"
                    }`}
                  >
                    <img
                      src={url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 mt-auto pt-2">
              {[
                { icon: Shield, label: product.warranty || "Warranty", accent: false },
                { icon: Truck, label: "Fast Delivery", accent: false },
                { icon: CheckCircle2, label: "Verified Spec", accent: true },
              ].map(item => (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1 p-2.5 bg-[#C9DEF5] rounded-xl border border-[#89ADDB] text-center"
                >
                  <item.icon
                    className={`w-4 h-4 ${
                      item.accent ? "text-[#2F6B16]" : "text-[#1D4ED8]"
                    }`}
                  />
                  <span className="text-[11px] font-medium text-[#223A5E] leading-tight">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Architectural Specs & Purchase */}
          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    inStock ? "bg-[#3D7A1E]" : "bg-destructive"
                  }`}
                />
                {CATEGORY_LABELS[product.category || ""] ||
                  (product.category || "Hardware").replace(/-/g, " ")}{" "}
                ·{" "}
                <span className={inStock ? "text-[#3D7A1E]" : "text-destructive"}>
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>
              </p>
              <DialogTitle className="text-xl sm:text-2xl font-heading font-bold leading-snug text-[#0B1320]">
                {product.name}
              </DialogTitle>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-heading font-extrabold text-[#1D4ED8] tabular-nums">
                KES {numericPrice.toLocaleString()}
              </span>
            </div>

            {product.description && (
              <p className="text-sm text-[#223A5E] leading-relaxed border-t border-[#89ADDB]/65 pt-3">
                {product.description}
              </p>
            )}

            {(specPairs.length > 0 || specHighlights.length > 0) && (
              <div className="border-t border-[#89ADDB]/65 pt-3">
                <h4 className="text-[11px] font-bold text-[#223A5E] uppercase tracking-wider mb-2.5">
                  Technical Specifications
                </h4>
                {specPairs.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {specPairs.map(({ label, value }) => (
                      <div
                        key={label}
                        className="rounded-xl bg-[#B5CEEB] border border-[#89ADDB] px-3 py-2 flex flex-col"
                      >
                        <span className="text-[10px] font-medium uppercase tracking-wider text-[#223A5E]">
                          {label}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#081224] leading-snug mt-0.5">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {specHighlights.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {specHighlights.map((line, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#081224]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6B16] mt-0.5 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-[#89ADDB] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#081224]">Qty</span>
                  <div className="flex items-center border border-[#89ADDB] rounded-xl overflow-hidden bg-[#B5CEEB]">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1.5 hover:bg-[#9DBCE0] text-[#081224] font-semibold"
                    >
                      −
                    </button>
                    <span className="px-3.5 py-1.5 font-bold text-sm text-[#081224] tabular-nums border-x border-[#89ADDB] bg-[#C9DEF5]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1.5 hover:bg-[#D9E7F6] text-[#0B1320] font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#41577A]">Subtotal</p>
                  <p className="text-lg font-heading font-bold text-[#1D4ED8] tabular-nums">
                    KES {(numericPrice * quantity).toLocaleString()}
                  </p>
                </div>
              </div>

              <Button
                className="w-full h-11"
                onClick={handleAddToCart}
                disabled={!inStock}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
