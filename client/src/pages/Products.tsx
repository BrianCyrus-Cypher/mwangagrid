import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import {
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sun,
  Camera,
  Wifi,
  Network,
  Cable,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowUpRight,
  RotateCcw,
  Check,
  X,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import ProductModal from "@/components/ProductModal";
import { useCart } from "@/contexts/CartContext";
import {
  ProductCardSkeleton,
  SpotlightCardSkeleton,
} from "@/components/ui/ShimmerSkeleton";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import {
  getProductImage,
  getProductImages,
  isStorefrontProduct,
} from "@/lib/productImages";
import { motion } from "framer-motion";
import { toast } from "sonner";

const CATEGORIES = [
  { value: "all", label: "All Hardware", icon: Package },
  { value: "solar-equipment", label: "Solar & Power", icon: Sun },
  { value: "cctv-cameras", label: "CCTV Security", icon: Camera },
  { value: "routers", label: "Routers & Wi-Fi", icon: Wifi },
  { value: "network-switches", label: "Switches", icon: Network },
  { value: "cables", label: "Cabling", icon: Cable },
];

type PriceBand = "all" | "under-10k" | "10k-50k" | "50k-plus";

const PRICE_BANDS: Array<{ value: PriceBand; label: string }> = [
  { value: "all", label: "All Prices" },
  { value: "under-10k", label: "Under KES 10k" },
  { value: "10k-50k", label: "KES 10k – 50k" },
  { value: "50k-plus", label: "KES 50,000+" },
];

function formatSpecKey(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function extractTopSpecs(
  raw: unknown,
  limit = 2
): Array<{ label: string; value: string }> {
  if (!raw) return [];
  let data: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        data = JSON.parse(trimmed);
      } catch {
        data = trimmed;
      }
    }
  }

  if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    return Object.entries(data as Record<string, unknown>)
      .map(([k, v]) => ({
        label: formatSpecKey(k),
        value: Array.isArray(v)
          ? v.slice(0, 2).join(", ")
          : typeof v === "object" && v !== null
            ? Object.values(v as Record<string, unknown>)
                .slice(0, 2)
                .join(" · ")
            : String(v ?? "").trim(),
      }))
      .filter(item => item.label && item.value)
      .slice(0, limit);
  }

  if (Array.isArray(data)) {
    return data
      .slice(0, limit)
      .map((entry, idx) => ({
        label: `Spec ${idx + 1}`,
        value: String(entry ?? "").trim(),
      }))
      .filter(item => item.value);
  }

  const lines = String(data)
    .split(/\r?\n|;|•/)
    .map(l => l.trim())
    .filter(Boolean);

  const pairs: Array<{ label: string; value: string }> = [];
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx > 0 && idx < line.length - 1 && idx < 28) {
      pairs.push({
        label: formatSpecKey(line.slice(0, idx)),
        value: line.slice(idx + 1).trim(),
      });
    } else if (line.length > 0) {
      pairs.push({
        label: "Feature",
        value: line,
      });
    }
    if (pairs.length >= limit) break;
  }
  return pairs;
}

function SpotlightCard({
  product,
  tag,
  onView,
  onAdd,
}: {
  product: any;
  tag: string;
  onView: () => void;
  onAdd: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const image = getProductImage(product);
  const numericPrice = Number(product.price) || 0;
  const discountPrice = product.discountPrice
    ? Number(product.discountPrice)
    : null;
  const inStock =
    product.inStock !== false &&
    (product.stock === undefined || product.stock > 0);
  const topSpecs = extractTopSpecs(product.specifications, 2);

  return (
    <article className="min-w-[82vw] sm:min-w-[380px] md:min-w-0 snap-start rounded-3xl bg-blue-midnight text-[#F0F6FF] border border-[#3B82F6]/30 overflow-hidden flex flex-col shadow-lg shadow-[#0B1320]/25 group">
      {/* Crisp Full-Bleed Studio Visual Stage */}
      <div
        onClick={onView}
        className="relative aspect-[16/9] w-full bg-blue-card-stage overflow-hidden cursor-pointer"
      >
        {image && !imgFailed ? (
          <img
            src={image}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading="eager"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Package className="w-12 h-12 text-[#93C5FD]/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/20 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7AD93F]">
            {tag}
          </span>
          <span className="text-[11px] font-medium text-[#DBEAFE]/90 capitalize">
            {(product.category || "hardware").replace(/-/g, " ")}
          </span>
        </div>
      </div>

      {/* Unboxed Architectural Details & Actions */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <h3
          onClick={onView}
          className="font-heading font-bold text-base sm:text-lg text-[#F0F6FF] leading-snug line-clamp-2 cursor-pointer hover:text-[#93C5FD] transition-colors mb-2"
        >
          {product.name}
        </h3>

        {topSpecs.length > 0 ? (
          <p className="text-xs text-[#93C5FD] mb-4 line-clamp-1">
            {topSpecs.map((spec, idx) => (
              <span key={spec.label}>
                {idx > 0 && <span className="mx-2 text-[#3B82F6]">·</span>}
                <span className="text-[#DBEAFE]/70">{spec.label}:</span>{" "}
                <span className="font-semibold text-[#F0F6FF]">
                  {spec.value}
                </span>
              </span>
            ))}
          </p>
        ) : (
          <p className="text-xs text-[#DBEAFE]/75 line-clamp-1 mb-4">
            {product.description || "Verified enterprise-grade hardware."}
          </p>
        )}

        <div className="mt-auto pt-3 border-t border-[#3B82F6]/25 flex items-center justify-between gap-3">
          <div>
            <p className="text-lg sm:text-xl font-heading font-extrabold text-[#F0F6FF] tabular-nums">
              KES {(discountPrice || numericPrice).toLocaleString()}
            </p>
            {discountPrice && discountPrice < numericPrice && (
              <p className="text-[11px] text-[#93C5FD]/70 line-through tabular-nums">
                KES {numericPrice.toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onView}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#3B82F6]/40 bg-[#152E57] hover:bg-[#1D4ED8] text-xs font-semibold text-[#F0F6FF] inline-flex items-center gap-1 transition-colors"
            >
              Inspect
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <Button
              size="sm"
              onClick={onAdd}
              disabled={!inStock}
              className="min-h-[40px] px-4 text-xs bg-triadic-accent text-[#F0F6FF] hover:brightness-110 border-0 rounded-xl"
            >
              <ShoppingCart className="w-3.5 h-3.5 mr-1" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ProductCard({
  product,
  onView,
  onAdd,
  index,
}: {
  product: any;
  onView: () => void;
  onAdd: () => void;
  index: number;
}) {
  const [failedIdx, setFailedIdx] = useState<Record<number, boolean>>({});
  const [slideIdx, setSlideIdx] = useState(0);
  const images = getProductImages(product);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSlideshow = useCallback(() => {
    if (images.length < 2) return;
    intervalRef.current = setInterval(
      () => setSlideIdx(i => (i + 1) % images.length),
      2600
    );
  }, [images.length]);

  const stopSlideshow = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(
    () => () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    []
  );

  const inStock =
    product.inStock !== false &&
    (product.stock === undefined || product.stock > 0);
  const numericPrice = Number(product.price) || 0;
  const discountPrice = product.discountPrice
    ? Number(product.discountPrice)
    : null;
  const topSpecs = useMemo(
    () => extractTopSpecs(product.specifications, 2),
    [product.specifications]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.3,
        delay: Math.min((index % 3) * 0.04, 0.14),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full"
    >
      <Card className="overflow-hidden flex flex-col group border border-[#89ADDB] bg-[#C9DEF5] shadow-xs card-hover rounded-2xl sm:rounded-3xl h-full">
        {/* Crisp Dark Studio Pedestal Stage */}
        <div
          className="relative m-2 sm:m-2.5 aspect-[4/3] rounded-xl sm:rounded-2xl bg-blue-card-stage overflow-hidden flex items-center justify-center cursor-pointer border border-[#1D4ED8]/25"
          onClick={onView}
          onMouseEnter={startSlideshow}
          onMouseLeave={stopSlideshow}
        >
          {images.length > 0 && !failedIdx[slideIdx] ? (
            <img
              src={images[slideIdx]}
              alt={product.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() =>
                setFailedIdx(prev => ({ ...prev, [slideIdx]: true }))
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-[#93C5FD]/40">
              <Package className="w-10 h-10" />
            </div>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setSlideIdx(i => (i - 1 + images.length) % images.length);
                }}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#0B1320]/80 border border-[#3B82F6]/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-[#F0F6FF]" />
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setSlideIdx(i => (i + 1) % images.length);
                }}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#0B1320]/80 border border-[#3B82F6]/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
                aria-label="Next photo"
              >
                <ChevronRight className="w-3.5 h-3.5 text-[#F0F6FF]" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                {images.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideIdx ? "bg-[#7AD93F] w-3.5" : "bg-[#F0F6FF]/45 w-1.5"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Clean Metadata + Spec Typography */}
        <div className="px-3 sm:px-4 pb-3.5 sm:pb-4 pt-1 flex-1 flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
            <span className="text-[#1D4ED8] truncate">
              {(product.category || "hardware").replace(/-/g, " ")}
            </span>
            <span aria-hidden="true" className="text-[#223A5E]/50">
              ·
            </span>
            <span className={inStock ? "text-[#2F6B16]" : "text-destructive"}>
              {inStock ? "In Stock" : "Out"}
            </span>
          </div>

          <h3
            className="font-heading font-bold text-xs sm:text-base text-[#081224] mb-1.5 line-clamp-2 cursor-pointer group-hover:text-[#1D4ED8] transition-colors leading-snug"
            onClick={onView}
          >
            {product.name}
          </h3>

          <p className="hidden sm:block text-xs text-[#223A5E] mb-3 line-clamp-2 leading-relaxed">
            {product.description || "Verified hardware with Mwanga Grid warranty."}
          </p>

          {/* Engineering Key Specs: single crisp line on mobile, clean dual block on sm+ */}
          {topSpecs.length > 0 && (
            <>
              <p className="sm:hidden text-[11px] text-[#223A5E] font-medium truncate mb-2.5">
                {topSpecs.map(s => `${s.label}: ${s.value}`).join(" · ")}
              </p>
              <div className="hidden sm:grid mb-3.5 rounded-xl bg-[#B3CCE8] border border-[#89ADDB]/80 p-2.5 grid-cols-2 gap-2">
                {topSpecs.map(spec => (
                  <div key={spec.label} className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#223A5E] truncate">
                      {spec.label}
                    </p>
                    <p className="text-xs font-bold text-[#081224] truncate">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Responsive Footer Price + Actions */}
          <div className="mt-auto pt-2.5 border-t border-[#89ADDB]/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm sm:text-lg font-heading font-extrabold text-[#081224] tabular-nums leading-tight">
                KES {(discountPrice || numericPrice).toLocaleString()}
              </p>
              {discountPrice && discountPrice < numericPrice && (
                <p className="text-[11px] text-[#223A5E] line-through tabular-nums">
                  KES {numericPrice.toLocaleString()}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-1.5 shrink-0">
              <Button
                className="h-9 sm:px-3 text-[11px] sm:text-xs rounded-xl bg-[#B3CCE8] border-[#7AA1D4] text-[#081224] hover:bg-[#9FBFE3]"
                variant="outline"
                size="sm"
                onClick={onView}
              >
                Specs
              </Button>
              <Button
                className="h-9 sm:px-3 text-[11px] sm:text-xs rounded-xl"
                size="sm"
                onClick={onAdd}
                disabled={!inStock}
              >
                <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export default function Products() {
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = trpc.products.list.useQuery();
  const showSkeleton = useDelayedLoading(isLoading, 220);
  const { addItem } = useCart();

  const initialCat =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("category") || "all"
      : "all";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [priceBand, setPriceBand] = useState<PriceBand>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [productPage, setProductPage] = useState(0);
  const perPage = 12;

  const validProducts = useMemo(
    () => (products || []).filter(isStorefrontProduct),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: validProducts.length };
    for (const p of validProducts) {
      const cat = p.category || "other";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [validProducts]);

  const extraCategories = useMemo(
    () =>
      Array.from(
        new Set(
          validProducts
            .map((p: any) => p.category)
            .filter(
              (c: string | null) =>
                c && !CATEGORIES.some(base => base.value === c)
            )
        )
      ).map(c => ({
        value: String(c),
        label: String(c)
          .replace(/-/g, " ")
          .replace(/\b\w/g, ch => ch.toUpperCase()),
        icon: Package,
      })),
    [validProducts]
  );

  const allCategoryTabs = [...CATEGORIES, ...extraCategories];

  const spotlightProducts = useMemo(() => {
    if (validProducts.length === 0) return [];
    const solarFlagship =
      validProducts.find(
        (p: any) => p.category === "solar-equipment" && Number(p.id) !== 101
      ) ||
      validProducts.find((p: any) => p.category === "solar-equipment") ||
      validProducts[0];
    const networkOrSecurityFlagship =
      validProducts.find(
        (p: any) =>
          p.id !== solarFlagship?.id &&
          (p.category === "cctv-cameras" ||
            p.category === "routers" ||
            p.category === "network-switches")
      ) || validProducts.find((p: any) => p.id !== solarFlagship?.id);

    return [
      solarFlagship ? { product: solarFlagship, tag: "Clean Energy Pick" } : null,
      networkOrSecurityFlagship
        ? { product: networkOrSecurityFlagship, tag: "Pro Deployment Pick" }
        : null,
    ].filter(Boolean) as Array<{ product: any; tag: string }>;
  }, [validProducts]);

  const filteredProducts = useMemo(() => {
    return validProducts
      .filter((p: any) => {
        const matchesSearch =
          !searchTerm ||
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
          selectedCategory === "all" || p.category === selectedCategory;

        const effectivePrice = Number(p.discountPrice || p.price) || 0;
        const matchesPrice =
          priceBand === "all" ||
          (priceBand === "under-10k" && effectivePrice < 10000) ||
          (priceBand === "10k-50k" &&
            effectivePrice >= 10000 &&
            effectivePrice <= 50000) ||
          (priceBand === "50k-plus" && effectivePrice > 50000);

        const itemInStock =
          p.inStock !== false && (p.stock === undefined || p.stock > 0);
        const matchesStock = !inStockOnly || itemInStock;

        return matchesSearch && matchesCategory && matchesPrice && matchesStock;
      })
      .sort((a: any, b: any) => {
        if (sortBy === "price-asc")
          return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortBy === "price-desc")
          return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortBy === "name")
          return (a.name || "").localeCompare(b.name || "");
        return (Number(b.id) || 0) - (Number(a.id) || 0);
      });
  }, [
    validProducts,
    searchTerm,
    selectedCategory,
    priceBand,
    inStockOnly,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchTerm) ||
    selectedCategory !== "all" ||
    priceBand !== "all" ||
    inStockOnly ||
    sortBy !== "newest";

  const showSpotlight = !hasActiveFilters && productPage === 0;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(productPage, totalPages - 1);
  const paginatedProducts = filteredProducts.slice(
    safePage * perPage,
    (safePage + 1) * perPage
  );

  const resetAllFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setPriceBand("all");
    setInStockOnly(false);
    setSortBy("newest");
    setProductPage(0);
  };

  const goToPage = (page: number) => {
    setProductPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleViewDetails = (product: any) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleQuickAdd = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.discountPrice || product.price) || 0,
      image: getProductImage(product),
      category: product.category,
      itemType: "product",
    });
    toast.success(`Added ${product.name} to cart`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Deep Navy Architectural Storefront Header */}
      <section className="relative bg-blue-midnight text-[#F0F6FF] border-b border-[#1D4ED8]/30 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 82% 20%, rgba(37, 99, 235, 0.34), transparent 48%), radial-gradient(circle at 12% 85%, rgba(122, 217, 63, 0.14), transparent 42%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
          className="container relative z-10 py-7 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7AD93F] mb-2">
              MWANGA GRID HARDWARE STOREFRONT
            </p>
            <h1 className="text-2xl sm:text-4xl font-heading font-extrabold tracking-tight mb-2">
              Power, Security & Network Equipment
            </h1>
            <p className="text-[#DBEAFE]/80 text-sm sm:text-base max-w-xl">
              Tested solar inverters, Hikvision surveillance, and enterprise
              routing hardware —{" "}
              <span className="font-bold text-[#7AD93F] tabular-nums">
                {validProducts.length}
              </span>{" "}
              verified items stocked for same-day Nairobi dispatch.
            </p>
          </div>

          {/* Integrated Frosted Search Console */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#0F2342]/85 backdrop-blur-xl border border-[#3B82F6]/35 p-1.5 flex items-center gap-2 shadow-lg shadow-[#0B1320]/30">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#93C5FD]" />
                <Input
                  type="text"
                  placeholder="Search solar, 4MP CCTV, Wi-Fi 6…"
                  value={searchTerm}
                  onChange={e => {
                    setSearchTerm(e.target.value);
                    setProductPage(0);
                  }}
                  className="pl-10 pr-8 h-10 bg-transparent border-0 text-sm text-[#F0F6FF] placeholder:text-[#93C5FD]/60 focus-visible:ring-0"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setProductPage(0);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#93C5FD] hover:text-[#F0F6FF]"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <span className="hidden sm:inline-flex items-center px-3 h-9 rounded-xl bg-[#173564] border border-[#3B82F6]/30 text-xs font-bold text-[#DBEAFE] tabular-nums shrink-0">
                {filteredProducts.length} found
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      <div className="container py-5 md:py-9">
        {/* Mobile Horizontal Controls (Compact vertical footprint) */}
        <div className="lg:hidden space-y-2.5 mb-5">
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
            {allCategoryTabs.map(cat => {
              const CatIcon = cat.icon;
              const active = selectedCategory === cat.value;
              const count = categoryCounts[cat.value] ?? 0;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.value);
                    setProductPage(0);
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-blue-cobalt text-[#F0F6FF] border-transparent shadow-sm shadow-[#1D4ED8]/25"
                      : "bg-[#C9DEF5] text-[#081224] border-[#89ADDB]"
                  }`}
                >
                  <CatIcon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      active ? "text-[#DBEAFE]" : "text-[#223A5E]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {PRICE_BANDS.map(band => {
                const active = priceBand === band.value;
                return (
                  <button
                    key={band.value}
                    type="button"
                    onClick={() => {
                      setPriceBand(band.value);
                      setProductPage(0);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? "bg-[#0B1320] text-[#7AD93F] border-[#0B1320]"
                        : "bg-[#C9DEF5] text-[#223A5E] border-[#89ADDB]"
                    }`}
                  >
                    {band.label}
                  </button>
                );
              })}
            </div>
            <select
              value={sortBy}
              onChange={e => {
                setSortBy(e.target.value);
                setProductPage(0);
              }}
              aria-label="Sort products"
              className="h-9 border border-[#89ADDB] rounded-xl px-2.5 text-xs bg-[#C9DEF5] text-[#081224] font-semibold shrink-0 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price ↑</option>
              <option value="price-desc">Price ↓</option>
              <option value="name">A – Z</option>
            </select>
          </div>
        </div>

        {/* Desktop Asymmetric Architecture: Frosted Filter Rail + Main Storefront */}
        <div className="lg:grid lg:grid-cols-[264px_1fr] lg:gap-7 items-start">
          {/* Left Sticky Sky-Blue Control Rail */}
          <aside className="hidden lg:block sticky top-24 rounded-3xl border border-[#89ADDB] bg-[#C1D7F1]/90 backdrop-blur-xl p-5 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="font-heading font-bold text-sm uppercase tracking-wider text-[#081224]">
                  Catalog Filters
                </h2>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>

            {/* Departments */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#223A5E] mb-2.5">
                Departments
              </p>
              <div className="space-y-1">
                {allCategoryTabs.map(cat => {
                  const CatIcon = cat.icon;
                  const active = selectedCategory === cat.value;
                  const count = categoryCounts[cat.value] ?? 0;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.value);
                        setProductPage(0);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? "bg-blue-cobalt text-[#F0F6FF] shadow-sm shadow-[#1D4ED8]/25"
                          : "text-[#081224]/85 hover:bg-[#D5E5F8] hover:text-[#1D4ED8]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <CatIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{cat.label}</span>
                      </span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          active ? "text-[#DBEAFE]" : "text-[#223A5E]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Tier */}
            <div className="pt-4 border-t border-[#89ADDB]">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#223A5E] mb-2.5">
                Budget Range
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {PRICE_BANDS.map(band => {
                  const active = priceBand === band.value;
                  return (
                    <button
                      key={band.value}
                      type="button"
                      onClick={() => {
                        setPriceBand(band.value);
                        setProductPage(0);
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "bg-[#0B1320] text-[#7AD93F] border-[#0B1320]"
                          : "bg-[#CFE0F5] text-[#081224]/85 border-[#89ADDB] hover:border-[#1D4ED8]/50"
                      }`}
                    >
                      <span>{band.label}</span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Availability & Ordering */}
            <div className="pt-4 border-t border-[#89ADDB] space-y-3">
              <button
                type="button"
                onClick={() => {
                  setInStockOnly(v => !v);
                  setProductPage(0);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#CFE0F5] border border-[#89ADDB] text-xs font-semibold text-[#081224]"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#2F6B16] font-bold">In-Stock Only</span>
                </span>
                <span
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                    inStockOnly
                      ? "bg-[#2F6B16] justify-end"
                      : "bg-[#89ADDB] justify-start"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-[#F0F6FF] shadow-xs" />
                </span>
              </button>

              <div>
                <label
                  htmlFor="desktop-sort"
                  className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#223A5E] mb-1.5"
                >
                  Sort Order
                </label>
                <select
                  id="desktop-sort"
                  value={sortBy}
                  onChange={e => {
                    setSortBy(e.target.value);
                    setProductPage(0);
                  }}
                  className="h-10 w-full border border-[#89ADDB] rounded-xl px-3 text-xs bg-[#CFE0F5] text-[#081224] font-semibold focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Alphabetical (A–Z)</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Main Hardware Column */}
          <div className="min-w-0 space-y-6 sm:space-y-7">
            {/* Flagship Spotlight Bento Showcase */}
            {showSkeleton ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SpotlightCardSkeleton />
                <SpotlightCardSkeleton />
              </div>
            ) : (
              showSpotlight &&
              spotlightProducts.length > 0 && (
                <section aria-label="Flagship hardware spotlight">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2F6B16]">
                      FLAGSHIP SPOTLIGHT
                    </p>
                    <span className="text-xs text-[#223A5E] font-medium hidden sm:inline">
                      Curated systems ready for deployment
                    </span>
                  </div>
                  <div className="-mx-4 px-4 flex gap-3.5 overflow-x-auto snap-x no-scrollbar pb-1 md:mx-0 md:px-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible">
                    {spotlightProducts.map(({ product, tag }) => (
                      <SpotlightCard
                        key={`spotlight-${product.id}`}
                        product={product}
                        tag={tag}
                        onView={() => handleViewDetails(product)}
                        onAdd={() => handleQuickAdd(product)}
                      />
                    ))}
                  </div>
                </section>
              )
            )}

            {/* Catalog Result Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#89ADDB]">
              <div className="flex items-center gap-2.5">
                <h2 className="font-heading font-bold text-lg sm:text-xl text-[#081224]">
                  {allCategoryTabs.find(c => c.value === selectedCategory)
                    ?.label || "Hardware Inventory"}
                </h2>
                <span className="text-xs font-bold text-[#081224] bg-[#A5C2E4] border border-[#89ADDB] rounded-lg px-2.5 py-0.5 tabular-nums">
                  {filteredProducts.length}
                </span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#081224] bg-[#A5C2E4] border border-[#89ADDB] hover:bg-[#95B7E2]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear all filters
                </button>
              )}
            </div>

            {/* Hardware Grid: 2-Column Mobile, 2-Column Tablet, 3-Column Desktop */}
            {showSkeleton ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {Array.from({ length: 6 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            ) : isError ? (
              <Card className="p-12 text-center border-dashed border-2 border-[#89ADDB] bg-[#C9DEF5] rounded-3xl">
                <h3 className="text-lg font-heading font-bold text-[#081224] mb-2">
                  Products could not load
                </h3>
                <p className="text-sm text-[#223A5E] mb-5">
                  Please retry the catalog request.
                </p>
                <Button variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </Card>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {paginatedProducts.map((product: any, idx: number) => (
                  <div key={product.id} className="min-w-0">
                    <ProductCard
                      product={product}
                      index={idx}
                      onView={() => handleViewDetails(product)}
                      onAdd={() => handleQuickAdd(product)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Card className="p-14 text-center border-dashed border-2 border-[#89ADDB] bg-[#C9DEF5] rounded-3xl">
                <Package className="w-12 h-12 text-[#1D4ED8]/45 mx-auto mb-3" />
                <h3 className="text-lg font-heading font-bold text-[#081224] mb-1.5">
                  No matching hardware found
                </h3>
                <p className="text-sm text-[#223A5E] mb-5">
                  Try widening your budget band or clearing category filters.
                </p>
                <Button variant="outline" onClick={resetAllFilters}>
                  Show All Hardware
                </Button>
              </Card>
            )}

            {/* Numbered Cobalt Pagination */}
            {totalPages > 1 && (
              <div className="pt-6 border-t border-[#89ADDB] flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-[#223A5E] tabular-nums">
                  Showing{" "}
                  <strong className="text-[#081224]">
                    {safePage * perPage + 1}–
                    {Math.min((safePage + 1) * perPage, filteredProducts.length)}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[#081224]">
                    {filteredProducts.length}
                  </strong>{" "}
                  items
                </span>
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 0}
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Prev
                  </Button>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => goToPage(idx)}
                      className={`h-9 min-w-[36px] px-2.5 rounded-xl text-xs font-bold tabular-nums transition-all ${
                        idx === safePage
                          ? "bg-blue-cobalt text-[#F0F6FF] shadow-sm shadow-[#1D4ED8]/25"
                          : "bg-[#C9DEF5] border border-[#89ADDB] text-[#081224] hover:bg-[#B3CCE8]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage >= totalPages - 1}
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductModal
        product={selectedProduct}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
