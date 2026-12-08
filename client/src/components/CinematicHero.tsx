import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

const SLIDES = [
  {
    kicker: "CLEAN ENERGY · KENYA",
    headline: "Power that stays with you.",
    sub: "Smart lithium solar systems, hybrid inverters, and off-grid backup built for Kenyan homes and businesses.",
    cta: "Shop Solar",
    link: "/products?category=solar-equipment",
    image: "/mwanga-hero-solar.webp",
  },
  {
    kicker: "PERIMETER SECURITY · 24/7",
    headline: "See what matters, day or night.",
    sub: "ColorHunter IP cameras, smart NVR kits, and certified installation protecting people and property.",
    cta: "Explore Security",
    link: "/products?category=cctv-cameras",
    image: "/mwanga-hero-security.webp",
  },
  {
    kicker: "HIGH-SPEED CONNECTIVITY",
    headline: "A stronger signal for every room.",
    sub: "Enterprise Wi-Fi 6 routing, managed PoE switching, and structured fiber cabling across Nairobi.",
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

  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  // Preload all hero images immediately so slide switches have 0ms network delay
  useEffect(() => {
    SLIDES.forEach(s => {
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(
      () => setSlide(s => (s + 1) % SLIDES.length),
      5000
    );
    return () => clearInterval(interval);
  }, []);

  const current = SLIDES[slide];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[78svh] md:min-h-[84svh] w-full overflow-hidden bg-[#0B1320] flex items-center"
    >
      {/* Stacked Crossfading Parallax Imagery (no mode="wait" gap) */}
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
                opacity: isActive ? 0.78 : 0,
                scale: isActive ? 1 : 1.03,
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ pointerEvents: "none" }}
              aria-hidden="true"
            />
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1320] via-[#0B1320]/82 to-[#1D4ED8]/22" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-transparent to-[#0B1320]/35" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_30%,rgba(122,217,63,0.12),transparent_42%)]" />
      </motion.div>

      {/* Hero Copy & CTAs */}
      <div className="container relative z-10 py-14 md:py-20">
        <div className="max-w-3xl">
          <motion.div
            key={`slide-copy-${slide}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#7AD93F] mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7AD93F]" />
              {current.kicker}
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight text-[#F4F8FE] mb-5 leading-[1.06]">
              {current.headline}
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-[#DBEAFE]/85 mb-8 max-w-2xl leading-relaxed">
              {current.sub}
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3.5">
            <Button
              size="lg"
              className="h-12 px-7 bg-blue-cobalt text-[#F4F8FE] font-semibold shadow-lg shadow-[#1D4ED8]/35 rounded-xl"
              onClick={() => navigate(current.link)}
            >
              {current.cta}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-7 border-[#7AD93F]/45 bg-[#0B1320]/50 text-[#F4F8FE] hover:bg-[#1D4ED8]/30 hover:border-[#7AD93F] hover:text-white backdrop-blur-md rounded-xl font-semibold"
              onClick={() => navigate("/quotation")}
            >
              Get Free Quote
            </Button>
          </div>

          {/* Crisp Metrics Row */}
          <div className="mt-10 pt-8 border-t border-white/15 flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <p className="text-xl sm:text-2xl font-heading font-extrabold text-[#F4F8FE] tabular-nums">
                5,000+
              </p>
              <p className="text-xs text-[#93C5FD]/85">Kenya Installations</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-heading font-extrabold text-[#F4F8FE] tabular-nums">
                Same-Day
              </p>
              <p className="text-xs text-[#93C5FD]/85">Nairobi Dispatch</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-heading font-extrabold text-[#7AD93F] tabular-nums">
                M-Pesa
              </p>
              <p className="text-xs text-[#93C5FD]/85">Instant STK Checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Zero-Latency Slide Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSlide(i)}
            aria-label={`Show slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === slide
                ? "w-10 bg-gradient-to-r from-[#7AD93F] to-[#2563EB]"
                : "w-2.5 bg-white/35 hover:bg-white/65"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
