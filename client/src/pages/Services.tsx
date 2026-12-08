import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import {
  SERVICE_CATEGORIES,
  formatKes,
  getPackagesForService,
} from "@/lib/servicePackages";
import {
  getServiceImage,
  getServicePackageImage,
} from "@/lib/serviceImages";
import {
  ShimmerSkeleton,
  ServiceCardSkeleton,
} from "@/components/ui/ShimmerSkeleton";
import {
  CheckCircle2,
  ShoppingCart,
  Wifi,
  Camera,
  Sun,
  Network,
  Headphones,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const CATEGORY_ICONS: Record<string, typeof Wifi> = {
  security: Camera,
  networking: Network,
  solar: Sun,
  support: Headphones,
  internet: Wifi,
};

export default function Services() {
  const [, navigate] = useLocation();
  const { addItem } = useCart();
  const { data: dbServicesWithPkgs, isLoading } =
    trpc.services.withPackages.useQuery();
  const [searchSvc, setSearchSvc] = useState("");
  const [selectedServiceType, setSelectedServiceType] = useState("all");
  const [svcPage, setSvcPage] = useState(0);
  const perPage = 4;

  const addPackage = (
    name: string,
    price: number,
    serviceName: string,
    image: string,
    id: number
  ) => {
    addItem({
      id,
      name: `${serviceName} — ${name}`,
      price,
      category: serviceName,
      image,
      itemType: "service",
    });
    toast.success(`Added ${serviceName} (${name}) to cart`);
    navigate("/cart");
  };

  const dbServices = (dbServicesWithPkgs || []).filter(
    (s: any) => s.isActive !== false
  );
  const hasDb = dbServices.some((s: any) => (s.packages || []).length > 0);
  const fallbackServices = SERVICE_CATEGORIES.filter(
    s => getPackagesForService(s.id).length > 0
  );

  const sourceList = hasDb ? dbServices : fallbackServices;

  const filteredItems = sourceList.filter((item: any) => {
    const matchesSearch =
      !searchSvc ||
      item.name?.toLowerCase().includes(searchSvc.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchSvc.toLowerCase());
    const typeKey = (item.serviceType || item.id || "").toString().toLowerCase();
    const matchesType =
      selectedServiceType === "all" || typeKey.includes(selectedServiceType);
    return matchesSearch && matchesType;
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / perPage));
  const safePage = Math.min(svcPage, totalPages - 1);
  const paginated = filteredItems.slice(
    safePage * perPage,
    (safePage + 1) * perPage
  );

  const goToPage = (page: number) => {
    setSvcPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Dark Neutral Engineering Header */}
      <div className="bg-blue-midnight text-[#F0F6FF] border-b border-[#1D4ED8]/30">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="container py-8 md:py-11"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7AD93F] mb-2">
            TURNKEY ENGINEERING PACKAGES
          </p>
          <h1 className="text-2xl sm:text-4xl font-heading font-extrabold mb-2">
            Installation & Support Services
          </h1>
          <p className="max-w-2xl text-[#DBEAFE]/80 text-sm sm:text-base">
            Transparent package pricing covering hardware, cabling, technician labor, and post-commissioning support.
          </p>
        </motion.div>
      </div>

      <div className="container py-6 md:py-10">
        {/* Coverage Callout */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35 }}
          className="mb-8 rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] p-5 sm:p-6 shadow-xs flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F6B16] mb-1">
              SERVICE COVERAGE · NAIROBI & BEYOND
            </p>
            <h2 className="text-lg font-heading font-bold text-[#081224]">
              Same-day site surveys across Nairobi metro
            </h2>
            <p className="text-sm text-[#223A5E]">
              Internet & fiber prioritized across Town, Roasters, Kasarani, Roysambu, Zimmerman, Kahawa & Githurai. Solar & CCTV available countrywide.
            </p>
          </div>
          <Button
            variant="accent"
            className="shrink-0"
            onClick={() => navigate("/quotation")}
          >
            Request Site Survey <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </motion.div>

        {/* Search + Filter Strip (Horizontal scroll on mobile) */}
        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#223A5E]" />
            <input
              type="text"
              name="searchServices"
              placeholder="Search service packages…"
              value={searchSvc}
              onChange={e => {
                setSearchSvc(e.target.value);
                setSvcPage(0);
              }}
              className="w-full pl-10 pr-4 h-10 bg-[#C9DEF5] border border-[#89ADDB] rounded-xl text-sm text-[#081224] placeholder:text-[#223A5E]/65 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
            />
          </div>

          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 no-scrollbar">
            {[
              { value: "all", label: "All Services" },
              { value: "security", label: "CCTV & Security" },
              { value: "network", label: "Networking & Wi-Fi" },
              { value: "solar", label: "Solar Power" },
              { value: "support", label: "IT Support" },
            ].map(tab => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setSelectedServiceType(tab.value);
                  setSvcPage(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-all duration-200 ${
                  selectedServiceType === tab.value
                    ? "bg-blue-cobalt text-[#F0F6FF] border-transparent shadow-sm shadow-[#1D4ED8]/25"
                    : "bg-[#C9DEF5] text-[#081224] border-[#89ADDB] hover:border-[#1D4ED8]/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-12">
            {[1, 2].map(s => (
              <section key={s}>
                <div className="mb-6 flex items-center gap-3">
                  <ShimmerSkeleton variant="circular" className="h-11 w-11" />
                  <ShimmerSkeleton className="h-7 w-60" />
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {[1, 2, 3].map(p => (
                    <ServiceCardSkeleton key={p} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          paginated.map((item: any) => {
            const pkgs = hasDb
              ? item.packages || []
              : getPackagesForService(item.id);
            const ServiceIcon = hasDb
              ? CATEGORY_ICONS[item.serviceType] || Wifi
              : item.icon || Wifi;
            if (pkgs.length === 0) return null;

            const heroImg = getServiceImage(item);

            return (
              <motion.section
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="mb-12 sm:mb-14"
              >
                {/* Service Category Visual Header */}
                <div className="relative mb-6 min-h-40 md:min-h-48 overflow-hidden rounded-2xl border border-[#1D4ED8]/35 shadow-sm bg-[#0B1320]">
                  <img
                    src={heroImg}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-65"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B1320] via-[#0B1320]/75 to-[#1D4ED8]/20" />
                  <div className="relative flex min-h-40 md:min-h-48 flex-col justify-end p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-[#7AD93F] backdrop-blur-sm border border-white/20">
                        <ServiceIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7AD93F]">
                          {item.startingPrice
                            ? `FROM KES ${parseFloat(item.startingPrice).toLocaleString()}`
                            : "CERTIFIED INSTALLATION"}
                        </p>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-[#F0F6FF]">
                          {item.name}
                        </h2>
                      </div>
                    </div>
                    <p className="max-w-2xl text-xs sm:text-sm text-[#DBEAFE]/85 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Package Cards — Distinct Images per Tier, Horizontal Snap on Mobile, Grid on Desktop */}
                <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-2 xl:grid-cols-3 md:overflow-visible md:px-0 md:gap-6 no-scrollbar">
                  {pkgs.map((pkg: any, pkgIdx: number) => {
                    const pkgId = pkg.id;
                    const pkgName = hasDb ? pkg.tier : pkg.name;
                    const pkgTier = pkg.tier;
                    const pkgPrice = hasDb ? parseFloat(pkg.price) : pkg.price;
                    const pkgFeatures = hasDb
                      ? pkg.features
                        ? pkg.features.split("\n").filter(Boolean)
                        : []
                      : pkg.features || [];
                    const pkgLeadTime = hasDb ? pkg.duration : pkg.leadTime;
                    const pkgImg = getServicePackageImage(item, pkg, pkgIdx);

                    return (
                      <motion.div
                        key={pkgId}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.34,
                          delay: Math.min(pkgIdx * 0.05, 0.18),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="min-w-[80vw] sm:min-w-[46vw] md:min-w-0 snap-start"
                      >
                        <Card className="relative flex flex-col h-full overflow-hidden border border-[#89ADDB] bg-[#C9DEF5] shadow-xs card-hover rounded-2xl">
                          {/* Distinct Package Tier Visual Top */}
                          <div className="relative h-40 bg-[#0D1D36] overflow-hidden">
                            <img
                              src={pkgImg}
                              alt={`${item.name} — ${pkgTier}`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/85 via-[#0B1320]/25 to-transparent" />
                            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#F0F6FF]">
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7AD93F]">
                                  {pkgTier}
                                </p>
                                <h3 className="text-base sm:text-lg font-heading font-bold leading-tight">
                                  {pkgName}
                                </h3>
                              </div>
                            </div>
                          </div>

                          <div className="p-5 flex-1 flex flex-col">
                            <div className="mb-4 pb-4 border-b border-[#89ADDB]/80 flex items-baseline justify-between gap-2">
                              <div>
                                <span className="text-2xl sm:text-3xl font-heading font-extrabold text-[#081224] tabular-nums">
                                  {formatKes(pkgPrice)}
                                </span>
                                <p className="text-[11px] text-[#223A5E] mt-0.5">
                                  {pkgLeadTime || "One-time package"}
                                </p>
                              </div>
                            </div>

                            {pkgFeatures.length > 0 && (
                              <div className="mb-5 flex-1 space-y-2.5 min-w-0">
                                {pkgFeatures.map((feature: string, fi: number) => (
                                  <div
                                    key={fi}
                                    className="flex items-start gap-2.5"
                                  >
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6B16]" />
                                    <span className="text-xs sm:text-sm text-[#081224] leading-snug">
                                      {feature}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="grid gap-2 grid-cols-2 mt-auto">
                              <Button
                                className="h-10 text-xs"
                                onClick={() =>
                                  addPackage(
                                    pkgName || pkgTier,
                                    pkgPrice,
                                    item.name,
                                    pkgImg,
                                    pkgId
                                  )
                                }
                              >
                                <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
                                Add
                              </Button>
                              <Button
                                variant="outline"
                                className="h-10 text-xs bg-[#B3CCE8] border-[#7AA1D4] text-[#081224] hover:bg-[#9FBFE3]"
                                onClick={() =>
                                  navigate(`/quotation?packageId=${pkgId}`)
                                }
                              >
                                Quote
                              </Button>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.section>
            );
          })
        )}

        {/* Numbered Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 pt-6 border-t border-[#89ADDB] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-[#223A5E] tabular-nums">
              Page <strong className="text-[#081224]">{safePage + 1}</strong> of{" "}
              <strong className="text-[#081224]">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1.5">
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
                      ? "bg-blue-cobalt text-[#F0F6FF] shadow-sm"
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

        {filteredItems.length === 0 && (
          <Card className="p-12 text-center border-dashed border-2 border-[#89ADDB] bg-[#C9DEF5] rounded-2xl">
            <h3 className="text-lg font-heading font-bold text-[#081224] mb-1.5">
              No matching service packages
            </h3>
            <p className="text-sm text-[#223A5E] mb-5">
              Try a different search or view all service tiers.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchSvc("");
                setSelectedServiceType("all");
                setSvcPage(0);
              }}
            >
              Show All Services
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
