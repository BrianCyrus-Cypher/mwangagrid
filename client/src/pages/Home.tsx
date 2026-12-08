import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { ServiceCardSkeleton } from "@/components/ui/ShimmerSkeleton";
import CinematicHero from "@/components/CinematicHero";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  Wifi,
  Sun,
  Camera,
  Network,
  Plus,
  Package,
  Star,
} from "lucide-react";
import { useRef, useState } from "react";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { getProductImage, isStorefrontProduct } from "@/lib/productImages";
import { getServiceImage } from "@/lib/serviceImages";
import { toast } from "sonner";

const CATEGORIES = [
  { label: "Solar", slug: "solar-equipment", sub: "Panels & Inverters", icon: Sun },
  { label: "CCTV", slug: "cctv-cameras", sub: "IP Cameras & NVRs", icon: Camera },
  { label: "Wi-Fi", slug: "routers", sub: "Routers & Gateways", icon: Wifi },
  { label: "Fiber", slug: "network-switches", sub: "Switches & Cabling", icon: Network },
];

const TESTIMONIALS = [
  {
    name: "John Mwangi",
    location: "Westlands, Nairobi",
    text: "Clean CCTV setup with crisp night vision and zero messy cabling.",
  },
  {
    name: "Sarah Kipchoge",
    location: "Kilimani, Nairobi",
    text: "Our 6kW solar backup and Wi-Fi kept operations running without outage.",
  },
  {
    name: "David Omondi",
    location: "Mombasa Rd, Nairobi",
    text: "Same-day Nairobi dispatch and responsive engineers whenever we scale.",
  },
];

export default function Home() {
  const [, navigate] = useLocation();
  const { data: products, isLoading: productsLoading } =
    trpc.products.featured.useQuery();
  const { data: services, isLoading: servicesLoading } =
    trpc.services.featured.useQuery();
  const { addItem } = useCart();
  const [failedImgs, setFailedImgs] = useState<Record<number, boolean>>({});
  const prefersReducedMotion = useReducedMotion();

  const hardwareSectionRef = useRef<HTMLElement>(null);
  const servicesSectionRef = useRef<HTMLElement>(null);
  const closingSectionRef = useRef<HTMLElement>(null);

  // Smooth vertical-scroll-driven parallax & gentle scale (GPU transform only)
  const { scrollYProgress: hwProgress } = useScroll({
    target: hardwareSectionRef,
    offset: ["start end", "end start"],
  });
  const hardwareRowY = useTransform(
    hwProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : [20, 0, -10]
  );

  const { scrollYProgress: svcProgress } = useScroll({
    target: servicesSectionRef,
    offset: ["start end", "end start"],
  });
  const svcColLeftY = useTransform(
    svcProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : [18, 0, -8]
  );
  const svcColRightY = useTransform(
    svcProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : [30, 0, -14]
  );

  const { scrollYProgress: closingProgress } = useScroll({
    target: closingSectionRef,
    offset: ["start end", "end start"],
  });
  const ctaY = useTransform(
    closingProgress,
    [0, 0.55, 1],
    prefersReducedMotion ? [0, 0, 0] : [16, 0, -4]
  );

  const featuredProducts = (products || [])
    .filter(isStorefrontProduct)
    .slice(0, 4);
  const showProductsSkeleton = useDelayedLoading(productsLoading, 220);
  const showServicesSkeleton = useDelayedLoading(servicesLoading, 220);

  const serviceCards =
    services && services.length > 0
      ? services.slice(0, 4)
      : [
          {
            id: 1,
            name: "CCTV Installation",
            serviceType: "security",
            description:
              "Site survey, neat conduit cabling, NVR setup, and mobile viewing.",
          },
          {
            id: 2,
            name: "Network & Wi-Fi",
            serviceType: "networking",
            description:
              "Structured Cat6/fiber cabling and reliable multi-room coverage.",
          },
          {
            id: 3,
            name: "Solar Systems",
            serviceType: "solar",
            description:
              "Load sizing, hybrid inverter mounting, and lithium commissioning.",
          },
          {
            id: 4,
            name: "IT Support",
            serviceType: "support",
            description:
              "Proactive health checks and SLA troubleshooting across Nairobi.",
          },
        ];

  return (
    <div className="min-h-screen bg-background">
      {/* 1. Calm Photographic Hero */}
      <CinematicHero />

      {/* 2. Quiet Category Strip + Minimalist Hardware Selection */}
      <section
        ref={hardwareSectionRef}
        className="py-10 sm:py-16 bg-background relative overflow-x-clip"
      >
        <div className="container space-y-10 sm:space-y-14">
          {/* Minimal 4-up Category Row */}
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate(`/products?category=${cat.slug}`)}
                className="group flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3.5 py-3 px-2 sm:p-4 rounded-2xl bg-[#C9DEF5]/70 hover:bg-[#C9DEF5] border border-[#89ADDB]/65 hover:border-[#1D4ED8]/60 transition-colors text-center sm:text-left"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0D1D36] text-[#7AD93F] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <cat.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-semibold text-xs sm:text-sm text-[#081224] truncate">
                    {cat.label}
                  </p>
                  <p className="hidden sm:block text-xs text-[#223A5E]/85 truncate">
                    {cat.sub}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Featured Products — Generous Spacing, Minimal Card Copy */}
          <motion.div
            style={{ y: hardwareRowY }}
            className="will-change-transform"
          >
            <div className="flex items-baseline justify-between mb-5 sm:mb-7">
              <h2 className="text-xl sm:text-3xl font-heading font-bold text-[#081224] tracking-tight">
                Featured Hardware
              </h2>
              <button
                type="button"
                onClick={() => navigate("/products")}
                className="text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:text-[#081224] inline-flex items-center gap-1 transition-colors"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {showProductsSkeleton
                ? Array.from({ length: 4 }).map((_, index) => (
                    <ProductCardSkeleton key={index} />
                  ))
                : featuredProducts.map((product: any) => {
                    const img = getProductImage(product);
                    return (
                      <Card
                        key={product.id}
                        onClick={() => navigate("/products")}
                        className="overflow-hidden cursor-pointer group flex flex-col h-full border border-[#89ADDB]/65 bg-[#C9DEF5]/85 hover:bg-[#C9DEF5] shadow-xs card-hover rounded-2xl"
                      >
                        <div className="relative m-2 aspect-square sm:aspect-[4/3] rounded-xl bg-blue-card-stage overflow-hidden flex items-center justify-center">
                          {img && !failedImgs[product.id] ? (
                            <img
                              src={img}
                              alt={product.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={() =>
                                setFailedImgs(prev => ({
                                  ...prev,
                                  [product.id]: true,
                                }))
                              }
                            />
                          ) : (
                            <Package className="w-9 h-9 text-[#93C5FD]/40" />
                          )}
                        </div>
                        <div className="px-3 pb-3.5 pt-1 flex-1 flex flex-col">
                          <h3 className="font-heading font-semibold text-xs sm:text-sm text-[#081224] mb-2 line-clamp-2 leading-snug group-hover:text-[#1D4ED8] transition-colors">
                            {product.name}
                          </h3>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                            <span className="text-xs sm:text-base font-heading font-bold text-[#081224] tabular-nums">
                              KES {(Number(product.price) || 0).toLocaleString()}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add ${product.name} to cart`}
                              onClick={e => {
                                e.stopPropagation();
                                addItem({
                                  id: product.id,
                                  name: product.name,
                                  price: Number(product.price) || 0,
                                  image: img,
                                  category: product.category,
                                  itemType: "product",
                                });
                                toast.success(`${product.name} added to cart`);
                              }}
                              className="w-8 h-8 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#F0F6FF] flex items-center justify-center shrink-0 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Turnkey Installations — Mellow Dark Atmospheric Band */}
      <section
        ref={servicesSectionRef}
        className="py-12 sm:py-16 bg-blue-midnight text-[#F0F6FF] relative overflow-x-clip"
      >
        <div className="container">
          <div className="flex items-baseline justify-between mb-6 sm:mb-8">
            <div>
              <h2 className="text-xl sm:text-3xl font-heading font-bold tracking-tight">
                Installation Services
              </h2>
              <p className="hidden sm:block text-sm text-[#DBEAFE]/70 mt-1">
                Certified engineering across solar, CCTV, and enterprise networks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/services")}
              className="text-xs sm:text-sm font-semibold text-[#7AD93F] hover:text-white inline-flex items-center gap-1 transition-colors shrink-0"
            >
              All packages <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
            {showServicesSkeleton
              ? Array.from({ length: 4 }).map((_, index) => (
                  <ServiceCardSkeleton key={index} />
                ))
              : serviceCards.map((service: any, idx: number) => {
                  const svcImg = getServiceImage(service);
                  const colMotionStyle =
                    idx % 2 === 0 ? { y: svcColLeftY } : { y: svcColRightY };
                  return (
                    <motion.div
                      key={service.id}
                      style={colMotionStyle}
                      className={`will-change-transform ${idx === 3 ? "hidden sm:block" : ""}`}
                    >
                      <Card
                        onClick={() => navigate("/services")}
                        className="group relative min-h-[138px] sm:min-h-[205px] overflow-hidden border border-[#60A5FA]/20 bg-[#0F2342] cursor-pointer card-hover rounded-2xl h-full"
                      >
                        <img
                          src={svcImg}
                          alt={service.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/60 to-transparent" />
                        <div className="relative h-full flex flex-col justify-end p-4 sm:p-6">
                          <h3 className="text-base sm:text-xl font-heading font-bold text-[#F0F6FF] mb-0.5 sm:mb-1">
                            {service.name}
                          </h3>
                          <p className="hidden sm:block text-xs sm:text-sm text-[#DBEAFE]/80 mb-2.5 line-clamp-2 max-w-md">
                            {service.description}
                          </p>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7AD93F] group-hover:text-white transition-colors">
                            Explore packages
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
          </div>
        </div>
      </section>

      {/* 4. Quiet Trust + Unboxed Proof + Calm Quote Invitation */}
      <section
        ref={closingSectionRef}
        className="py-10 sm:py-16 bg-blue-ice relative overflow-x-clip"
      >
        <div className="container space-y-8 sm:space-y-12">
          {/* Quiet Typographic Trust Line (zero boxy icons) */}
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 py-3.5 border-y border-[#89ADDB]/60 text-xs font-medium text-[#223A5E]">
            <span>Verified hardware warranty</span>
            <span className="hidden sm:inline text-[#89ADDB]">·</span>
            <span>Same-day Nairobi dispatch</span>
            <span className="hidden sm:inline text-[#89ADDB]">·</span>
            <span>Instant M-Pesa STK checkout</span>
            <span className="hidden sm:inline text-[#89ADDB]">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#2F6B16]">
              <Star className="w-3 h-3 fill-[#2F6B16] text-[#2F6B16]" />
              4.9 / 5 client rating
            </span>
          </div>

          {/* Unboxed Minimalist Testimonials (1 focused quote on mobile, 3 calm quotes on desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {TESTIMONIALS.map((t, i) => (
              <blockquote
                key={i}
                className={`${i > 0 ? "hidden md:block" : ""} space-y-2`}
              >
                <p className="text-sm text-[#081224] leading-relaxed font-medium">
                  “{t.text}”
                </p>
                <footer className="text-xs text-[#223A5E]">
                  <span className="font-semibold text-[#081224]">{t.name}</span>
                  {" · "}
                  <span>{t.location}</span>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Calm Closing Quote Invitation */}
          <motion.div
            style={{ y: ctaY }}
            className="will-change-transform rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#0B1320] via-[#122B56] to-[#1D4ED8] p-6 sm:p-10 text-[#F0F6FF] flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg shadow-[#0B1320]/20 border border-[#60A5FA]/20"
          >
            <div className="max-w-lg">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold mb-1.5">
                Planning a solar, CCTV, or network setup?
              </h2>
              <p className="text-xs sm:text-sm text-[#DBEAFE]/80">
                Receive a clear, itemized quote tailored to your site.
              </p>
            </div>
            <Button
              size="lg"
              variant="accent"
              className="font-semibold h-11 px-6 text-sm shrink-0 w-fit"
              onClick={() => navigate("/quotation")}
            >
              Request Quote <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
