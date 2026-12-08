import { motion } from "framer-motion";
import { useLocation } from "wouter";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <motion.div
      key={location}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        ease: [0.22, 1, 0.36, 1],
        duration: 0.18,
      }}
    >
      {children}
    </motion.div>
  );
}
