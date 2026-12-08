import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

const SLIDES = [
  {
    kicker: "CLEAN ENERGY · KENYA",
    headline: "Power that stays with you.",
    sub: "Hybrid solar systems and lithium backup built for Kenyan homes and businesses.",
    cta: "Shop Solar",
    link: "/products?category=solar-equipment",
    image: "/mwanga-hero-solar.webp",
  },
  {
    kicker: "PERIMETER SECURITY · 24/7",
    headline: "See what matters, day or night.",
    sub: "ColorHunter IP cameras and smart NVR security with clean installation.",
    cta: "Explore Security",
    link: "/products?category=cctv-cameras",
    image: "/mwanga-hero-security.webp",
  },
  {
    kicker: "HIGH-SPEED CONNECTIVITY",
    headline: "A stronger signal for every room.",
    sub: "Enterprise Wi-Fi 6 routing, PoE switches, and structured fiber cabling.",
    cta: "Browse Networking",
    link: "/products?category=routers",
    image: "/mwanga-hero-networking.webp",
  },
];

export default function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();
  const [slide, setSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const opacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.25]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  // Preload all hero images immediately so slide switches have 0ms delay
  useEffect(() => {
    SLIDES.forEach(s => {
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(
      () => setSlide(s => (s + 1) % SLIDES.length),
      5500
    );
    return () => clearInterval(interval);
  }, []);

  const current = SLIDES[slide];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[66svh] md:min-h-[82svh] w-full overflow-hidden bg-[#0B1320] flex items-end md:items-center"
    >
      {/* Stacked Crossfading Parallax Imagery */}
      <motion.div
        style={{ scale, opacity, y }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        {SLIDES.map((s, idx) => {
          const isActive = idx === slide;
          return (
            <motion.img
              key={s.image}
              src={s.image}
              alt=""
              loading={idx === 0 ? "eager" : "lazy"}
              initial={false}
              animate={{
                opacity: isActive ? 0.72 : 0,
                scale: isActive ? 1 : 1.02,
              }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ pointerEvents: "none" }}
              aria-hidden="true"
            />
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1320] via-[#0B1320]/80 to-[#1D4ED8]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/30 to-transparent" />
      </motion.div>

      {/* Calm, Airy Hero Content */}
      <div className="container relative z-10 pb-14 pt-20 md:py-20">
        <div className="max-w-2xl">
          <motion.div
            key={`slide-copy-${slide}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7AD93F]/90 mb-3">
              {current.kicker}
            </p>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-heading font-bold tracking-tight text-[#F4F8FE] mb-3.5 sm:mb-5 leading-[1.08]">
              {current.headline}
            </h1>
            <p className="text-sm sm:text-lg text-[#DBEAFE]/80 mb-6 sm:mb-8 max-w-xl leading-relaxed">
              {current.sub}
            </p>
          </motion.div>

          <div className="flex items-center gap-4">
            <Button
              size="lg"
              className="h-11 sm:h-12 px-6 bg-blue-cobalt text-[#F4F8FE] font-semibold shadow-lg shadow-[#1D4ED8]/30 rounded-xl text-sm"
              onClick={() => navigate(current.link)}
            >
              {current.cta}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <button
              type="button"
              onClick={() => navigate("/quotation")}
              className="text-xs sm:text-sm font-semibold text-[#DBEAFE]/90 hover:text-[#7AD93F] transition-colors underline underline-offset-4 decoration-white/25"
            >
              Request Quote
            </button>
          </div>

          {/* Quiet Desktop Metrics (Hidden on mobile so hero breathes) */}
          <div className="hidden sm:flex mt-12 pt-7 border-t border-white/12 flex-wrap gap-x-10 gap-y-3">
            <div>
              <p className="text-xl font-heading font-bold text-[#F4F8FE] tabular-nums">
                5,000+
              </p>
              <p className="text-xs text-[#93C5FD]/80">Kenya Installations</p>
            </div>
            <div>
              <p className="text-xl font-heading font-bold text-[#F4F8FE]">
                Same-Day
              </p>
              <p className="text-xs text-[#93C5FD]/80">Nairobi Dispatch</p>
            </div>
            <div>
              <p className="text-xl font-heading font-bold text-[#7AD93F]">
                M-Pesa
              </p>
              <p className="text-xs text-[#93C5FD]/80">Instant STK Checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Slide Indicators */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSlide(i)}
            aria-label={`Show slide ${i + 1}`}
            className={`h-1 rounded-full transition-all duration-300 ${
              i === slide
                ? "w-8 bg-[#7AD93F]"
                : "w-2 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
