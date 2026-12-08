import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { ServiceCardSkeleton } from "@/components/ui/ShimmerSkeleton";
import CinematicHero from "@/components/CinematicHero";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Shield,
  Zap,
  Users,
  CheckCircle2,
  Wifi,
  Sun,
  Camera,
  Network,
  Phone,
  ShoppingCart,
  Package,
  Star,
} from "lucide-react";
import { useState } from "react";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { getProductImage, isStorefrontProduct } from "@/lib/productImages";
import { getServiceImage } from "@/lib/serviceImages";
import { toast } from "sonner";

const CATEGORIES = [
  {
    label: "Solar Equipment",
    slug: "solar-equipment",
    sub: "Panels, Inverters & Batteries",
    icon: Sun,
  },
  {
    label: "CCTV Cameras",
    slug: "cctv-cameras",
    sub: "IP Turrets, Domes & NVRs",
    icon: Camera,
  },
  {
    label: "Wi-Fi & Routers",
    slug: "routers",
    sub: "Wi-Fi 6 & Enterprise Gateways",
    icon: Wifi,
  },
  {
    label: "Switches & Fiber",
    slug: "network-switches",
    sub: "PoE Switching & Cabling",
    icon: Network,
  },
];

const TESTIMONIALS = [
  {
    name: "John Mwangi",
    company: "Tech Solutions Ltd · Westlands",
    text: "Clean CCTV installation with crystal-clear night vision and zero messy cabling.",
  },
  {
    name: "Sarah Kipchoge",
    company: "Retail Hub Kenya · Kilimani",
    text: "Our 6kW solar backup and managed Wi-Fi have kept operations running without a single outage.",
  },
  {
    name: "David Omondi",
    company: "Security First · Mombasa Rd",
    text: "Fast same-day hardware delivery and helpful technical engineers whenever we scale.",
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

  const featuredProducts = (products || [])
    .filter(isStorefrontProduct)
    .slice(0, 6);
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
              "Site survey, neat conduit cabling, NVR setup, and mobile remote viewing.",
          },
          {
            id: 2,
            name: "Internet & Network Setup",
            serviceType: "networking",
            description:
              "Structured Cat6/fiber cabling, enterprise routing, and multi-floor Wi-Fi.",
          },
          {
            id: 3,
            name: "Solar System Installation",
            serviceType: "solar",
            description:
              "Load sizing, hybrid inverter mounting, lithium battery commissioning, and support.",
          },
          {
            id: 4,
            name: "IT Support & Maintenance",
            serviceType: "support",
            description:
              "Proactive system health checks, backups, and SLA troubleshooting across Nairobi.",
          },
        ];

  return (
    <div className="min-h-screen bg-background">
      {/* 1. Cinematic Zero-Latency Hero */}
      <CinematicHero />

      {/* 2. Shop by Category + Featured Hardware */}
      <section className="py-10 md:py-16 bg-background relative overflow-hidden">
        <div className="container">
          {/* Categories Rail */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10 sm:mb-12"
          >
            <div className="flex items-end justify-between mb-4 sm:mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2F6B16] mb-1">
                  DEPARTMENTS
                </p>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-[#081224]">
                  Shop by Category
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate("/products")}
                className="text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:text-[#081224] inline-flex items-center gap-1"
              >
                Full catalog <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {CATEGORIES.map((cat, idx) => (
                <motion.button
                  key={cat.slug}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.32,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => navigate(`/products?category=${cat.slug}`)}
                  className="flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#C9DEF5] border border-[#89ADDB] hover:border-[#1D4ED8] shadow-xs card-hover text-left min-w-0"
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#0D1D36] text-[#7AD93F] flex items-center justify-center shrink-0">
                    <cat.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading font-bold text-xs sm:text-sm text-[#081224] truncate">
                      {cat.label}
                    </p>
                    <p className="hidden sm:block text-xs text-[#223A5E] truncate">
                      {cat.sub}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Featured Products */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-end justify-between mb-5 sm:mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1D4ED8] mb-1">
                  HARDWARE PICKS
                </p>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-[#081224]">
                  Featured Products
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/products")}
              >
                View All <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0 no-scrollbar">
              {showProductsSkeleton
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="min-w-[70vw] sm:min-w-0 snap-start"
                    >
                      <ProductCardSkeleton />
                    </div>
                  ))
                : featuredProducts.slice(0, 4).map((product: any, idx: number) => {
                    const img = getProductImage(product);
                    return (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.34,
                          delay: idx * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="min-w-[70vw] sm:min-w-0 snap-start h-full"
                      >
                        <Card
                          onClick={() => navigate("/products")}
                          className="overflow-hidden cursor-pointer group flex flex-col h-full border border-[#89ADDB] bg-[#C9DEF5] shadow-xs card-hover rounded-2xl sm:rounded-3xl"
                        >
                          <div className="relative m-2 sm:m-2.5 aspect-[4/3] rounded-xl sm:rounded-2xl bg-blue-card-stage overflow-hidden flex items-center justify-center border border-[#1D4ED8]/25">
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
                              <Package className="w-12 h-12 text-[#93C5FD]/40" />
                            )}
                          </div>
                          <div className="px-4 pb-4 pt-1 flex-1 flex flex-col">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1 truncate">
                              {(product.category || "hardware").replace(/-/g, " ")} · In Stock
                            </p>
                            <h3 className="font-heading font-bold text-sm sm:text-base text-[#081224] mb-1.5 line-clamp-2 group-hover:text-[#1D4ED8] transition-colors">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#223A5E] mb-3 flex-1 line-clamp-2 leading-relaxed">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between pt-2.5 border-t border-[#89ADDB]/80 gap-2">
                              <span className="text-base sm:text-lg font-heading font-extrabold text-[#081224] tabular-nums">
                                KES {(Number(product.price) || 0).toLocaleString()}
                              </span>
                              <Button
                                size="sm"
                                className="h-9 px-3 text-xs shrink-0"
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
                              >
                                <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                                Add
                              </Button>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Engineering Services (Dark Neutral #0B1320 Backdrop) */}
      <section className="py-12 md:py-16 bg-blue-midnight text-[#F0F6FF] relative overflow-hidden">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7AD93F] mb-1">
                  TURNKEY DEPLOYMENT
                </p>
                <h2 className="text-2xl md:text-3xl font-heading font-bold">
                  Installation & Support Packages
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/services")}
                className="border-white/25 bg-white/5 text-[#F0F6FF] hover:bg-white/15 hover:text-white w-fit"
              >
                Explore Packages <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:gap-6 no-scrollbar">
              {showServicesSkeleton
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="min-w-[80vw] md:min-w-0 snap-start"
                    >
                      <ServiceCardSkeleton />
                    </div>
                  ))
                : serviceCards.map((service: any, idx: number) => {
                    const svcImg = getServiceImage(service);
                    return (
                      <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{
                          duration: 0.36,
                          delay: idx * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="min-w-[80vw] sm:min-w-[54vw] md:min-w-0 snap-start"
                      >
                        <Card
                          onClick={() => navigate("/services")}
                          className="group relative min-h-[220px] sm:min-h-[245px] overflow-hidden border border-[#60A5FA]/25 bg-[#0F2342] cursor-pointer card-hover rounded-2xl h-full"
                        >
                          <img
                            src={svcImg}
                            alt={service.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/65 to-[#1D4ED8]/15" />
                          <div className="relative h-full flex flex-col justify-end p-5 sm:p-7">
                            <h3 className="text-lg sm:text-xl font-heading font-bold text-[#F0F6FF] mb-1.5">
                              {service.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#DBEAFE]/85 mb-4 line-clamp-2 leading-relaxed max-w-lg">
                              {service.description}
                            </p>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7AD93F] group-hover:text-white transition-colors">
                              View packages & pricing
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. Trust Guarantees + Reviews + Quote CTA (Saturated Blue Canvas) */}
      <section className="py-12 md:py-16 bg-blue-ice relative overflow-hidden">
        <div className="container space-y-10 sm:space-y-12">
          {/* Trust Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                icon: Shield,
                title: "Verified Warranty",
                desc: "Manufacturer-backed hardware across all orders.",
                accent: false,
              },
              {
                icon: Users,
                title: "1,000+ Projects",
                desc: "Delivered for homes and SMEs since 2015.",
                accent: true,
              },
              {
                icon: Zap,
                title: "Same-Day Nairobi",
                desc: "Fast dispatch and scheduled on-site commissioning.",
                accent: false,
              },
              {
                icon: CheckCircle2,
                title: "24/7 Support",
                desc: "Direct technical assistance via WhatsApp & phone.",
                accent: true,
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{
                  duration: 0.34,
                  delay: i * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#C9DEF5] border border-[#89ADDB] flex flex-col sm:flex-row items-start gap-3 card-hover"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.accent
                      ? "bg-[#2F6B16] text-[#F0F6FF]"
                      : "bg-[#1D4ED8] text-[#F0F6FF]"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xs sm:text-sm text-[#081224] mb-0.5">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#223A5E] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Client Feedback Snap Rail */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 no-scrollbar">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{
                  duration: 0.36,
                  delay: i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="min-w-[78vw] sm:min-w-[46vw] md:min-w-0 snap-start"
              >
                <Card className="p-5 bg-[#C9DEF5] border border-[#89ADDB] rounded-2xl shadow-xs card-hover h-full">
                  <div className="flex gap-1 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <Star
                        key={j}
                        className="w-3.5 h-3.5 fill-[#2F6B16] text-[#2F6B16]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#081224] mb-4 leading-relaxed">
                    "{t.text}"
                  </p>
                  <p className="font-heading font-bold text-xs text-[#081224]">
                    {t.name}
                  </p>
                  <p className="text-[11px] text-[#223A5E]">{t.company}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Cobalt + Dark Gradient CTA Banner */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl bg-gradient-to-br from-[#0B1320] via-[#122B56] to-[#1D4ED8] p-6 sm:p-10 text-[#F0F6FF] flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl shadow-[#0B1320]/25 border border-[#60A5FA]/25"
          >
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7AD93F] mb-2">
                CUSTOM SYSTEMS & BULK HARDWARE
              </p>
              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold mb-2">
                Need a custom solar, CCTV, or network quote?
              </h2>
              <p className="text-sm text-[#DBEAFE]/90">
                Get itemized pricing with transport & installation estimates in minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button
                size="lg"
                variant="accent"
                className="font-bold"
                onClick={() => navigate("/quotation")}
              >
                Request Free Quote <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <a
                href="tel:+254750110836"
                className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-white/10 border border-white/25 text-[#F0F6FF] hover:bg-white/20 transition-colors text-sm font-semibold"
              >
                <Phone className="w-4 h-4" /> Call Desk
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
