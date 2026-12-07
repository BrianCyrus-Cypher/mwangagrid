import { useRef, useState, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

const SLIDES = [
  {
    eyebrow: "ENERGY / 01",
    headline: "Power that stays with you.",
    sub: "Smart solar systems for homes, businesses, and the way Kenya actually lives.",
    cta: "Shop solar",
    link: "/products",
    image: "/mwanga-hero-solar.jpg",
  },
  {
    eyebrow: "SECURITY / 02",
    headline: "See what matters, day or night.",
    sub: "Professional CCTV systems and installation that keep your people, property, and peace of mind covered.",
    cta: "Explore security",
    link: "/products",
    image: "/mwanga-hero-security.jpg",
  },
  {
    eyebrow: "CONNECTIVITY / 03",
    headline: "A stronger signal for every room.",
    sub: "Reliable Wi-Fi, structured cabling, and network hardware for homes and ambitious Kenyan teams.",
    cta: "Browse networking",
    link: "/products",
    image: "/mwanga-hero-networking.jpg",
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

  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  useEffect(() => {
    const interval = setInterval(
      () => setSlide(s => (s + 1) % SLIDES.length),
      6000
    );
    return () => clearInterval(interval);
  }, []);

  const current = SLIDES[slide];

  return (
    <div
      ref={containerRef}
      className="relative h-[100vh] w-full overflow-hidden bg-background"
    >
      {/* Logo as background motif */}
      <motion.div
        style={{ scale, opacity, y }}
        className="absolute inset-0 z-0 flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={current.image}
            src={current.image}
            alt=""
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 0.88, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-[#050B16] via-[#071122]/75 to-[#071122]/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_40%,rgba(242,169,64,0.22),transparent_32%)]" />
      </motion.div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-background/60 via-background/20 to-background" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-background/80 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center lg:items-start lg:text-left">
        <div className="max-w-5xl min-h-[400px] lg:pl-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`slide-${slide}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="min-h-[300px]"
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-white/75 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#F2A940]" />{" "}
                {current.eyebrow}
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-white max-w-4xl">
                {current.headline}
              </h1>
              <p className="text-lg md:text-2xl text-white/80 mb-10 max-w-2xl leading-relaxed lg:mx-0">
                {current.sub}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Button
              size="lg"
              className="text-lg px-8 h-14 bg-white text-blue-700 hover:bg-white/90 shadow-lg transition-all hover:scale-105 font-bold"
              onClick={() => navigate(current.link)}
            >
              {current.cta} <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 h-14 border-white/40 text-white hover:bg-white/10 backdrop-blur-md transition-all hover:scale-105"
              onClick={() => navigate("/quotation")}
            >
              Get Free Quote
            </Button>
          </div>

          {/* Stats */}
          <div className="flex gap-8 md:gap-16 justify-center lg:justify-start mt-16">
            <div>
              <p className="text-2xl md:text-3xl font-bold text-blue-400">
                5000+
              </p>
              <p className="text-sm text-white/60">Happy Customers</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-blue-400">
                10+
              </p>
              <p className="text-sm text-white/60">Years Experience</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-blue-400">
                24/7
              </p>
              <p className="text-sm text-white/60">Support</p>
            </div>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlide(i)}
            aria-label={`Show ${SLIDES[i].eyebrow}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === slide ? "w-10 bg-[#F2A940]" : "w-2 bg-white/40"
            }`}
          />
        ))}
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-1">
          <motion.div className="w-1.5 h-3 bg-white/70 rounded-full" />
        </div>
      </motion.div>
    </div>
  );
}
