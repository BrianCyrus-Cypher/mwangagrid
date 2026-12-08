import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import {
  ShoppingCart,
  LogOut,
  LogIn,
  Menu,
  X,
  Shield,
  Home as HomeIcon,
  Package,
  Wrench,
  UserRound,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getLoginUrl } from "@/const";
import { useCart } from "@/contexts/CartContext";
import { Spinner } from "@/components/ui/spinner";
import { MwangaLogo } from "@/components/MwangaLogo";

interface SiteLayoutProps {
  children: React.ReactNode;
}

const NAV_LINKS = [
  { path: "/products", label: "Products" },
  { path: "/services", label: "Services" },
  { path: "/quotation", label: "Get Quote" },
  { path: "/contact", label: "Contact" },
];

export default function SiteLayout({ children }: SiteLayoutProps) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) =>
    path === "/" ? location === "/" : location.startsWith(path);

  const goTo = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentReturnTo =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : "/";

  return (
    <div className="min-h-screen flex flex-col bg-background pb-16 md:pb-0">
      {/* Translucent Deep Midnight-Blue Glass Header (zero white bar) */}
      <header className="sticky top-0 z-50 border-b border-[#3B82F6]/25 bg-[#0B1320]/86 backdrop-blur-2xl shadow-[0_8px_28px_rgba(7,16,33,0.28)] text-[#F0F6FF] transition-colors duration-300">
        <div className="container h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => goTo("/")}
            className="flex items-center shrink-0 focus:outline-none transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
            aria-label="Mwanga Grid Home"
          >
            <MwangaLogo size="sm" showWordmark light />
          </button>

          {/* Zone 2: Animated Underlined Desktop Links */}
          <nav
            className="hidden md:flex items-center gap-7 min-w-0"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map(link => {
              const active = isActive(link.path);
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => goTo(link.path)}
                  className={`relative py-5 text-sm font-semibold tracking-tight transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? "text-[#93C5FD]"
                      : "text-[#DBEAFE]/80 hover:text-[#F0F6FF]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#3B82F6] to-[#7AD93F] rounded-full"
                    />
                  )}
                </button>
              );
            })}
            {user?.role === "admin" && (
              <button
                type="button"
                onClick={() => goTo("/admin")}
                className={`relative py-5 text-sm font-semibold tracking-tight transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive("/admin")
                    ? "text-[#7AD93F]"
                    : "text-[#7AD93F]/85 hover:text-[#7AD93F]"
                }`}
              >
                Admin
                {isActive("/admin") && (
                  <motion.span
                    layoutId="desktop-nav-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-triadic-accent rounded-full"
                  />
                )}
              </button>
            )}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => goTo("/products")}
              aria-label="Search catalog"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#DBEAFE]/80 hover:text-[#F0F6FF] hover:bg-[#173564] transition-all duration-200 active:scale-95"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => goTo("/cart")}
              aria-label="Shopping cart"
              className="relative inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl text-[#F0F6FF] hover:bg-[#173564] hover:text-[#93C5FD] transition-all duration-200 active:scale-95"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#7AD93F] text-[#0B1320] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums shadow-sm ring-2 ring-[#0B1320]">
                  {itemCount}
                </span>
              )}
            </button>

            {loading ? (
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#3B82F6]/30 bg-[#122646] px-3 py-1.5 text-xs font-medium text-[#93C5FD]">
                <Spinner />
                <span>Account</span>
              </div>
            ) : isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goTo("/account")}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#132A4E] text-[#F0F6FF] hover:bg-[#1B3A6B] border border-[#3B82F6]/35 transition-all duration-200 active:scale-[0.98]"
                >
                  <UserRound className="w-3.5 h-3.5 text-[#7AD93F]" />
                  <span className="max-w-[110px] truncate">
                    {user?.name || "Account"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  aria-label="Log out"
                  title="Sign out"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#93C5FD] hover:text-[#F0F6FF] hover:bg-[#173564] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  (window.location.href = getLoginUrl(currentReturnTo))
                }
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-cobalt text-[#F0F6FF] shadow-sm shadow-[#1D4ED8]/30 hover:brightness-110 active:scale-[0.98] transition-all duration-200 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Button (>= 40px target) */}
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl text-[#F0F6FF] hover:bg-[#173564] transition-colors"
              onClick={() => setMobileMenuOpen(v => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Dark Frosted Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="md:hidden fixed inset-0 top-14 z-40 bg-[#0B1320]/60 backdrop-blur-xs"
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden absolute left-0 right-0 top-full z-50 border-b border-[#3B82F6]/30 bg-[#0D1A2F]/96 backdrop-blur-2xl shadow-2xl"
              >
                <div className="container py-4 space-y-1">
                  {NAV_LINKS.map(link => (
                    <button
                      key={link.path}
                      type="button"
                      onClick={() => goTo(link.path)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        isActive(link.path)
                          ? "bg-[#173564] text-[#7AD93F]"
                          : "text-[#DBEAFE] hover:bg-[#13294B]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-60" />
                    </button>
                  ))}

                  <div className="border-t border-[#3B82F6]/25 my-2 pt-2">
                    {isAuthenticated ? (
                      <>
                        <button
                          type="button"
                          onClick={() => goTo("/account")}
                          className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-[#F0F6FF] hover:bg-[#13294B]"
                        >
                          <span>My Account</span>
                          <UserRound className="w-4 h-4 text-[#93C5FD]" />
                        </button>

                        {user?.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => goTo("/admin")}
                            className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-[#7AD93F] hover:bg-[#13294B]"
                          >
                            <span>Admin Dashboard</span>
                            <Shield className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setMobileMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/15"
                        >
                          <span>Sign Out</span>
                          <LogOut className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = getLoginUrl(currentReturnTo);
                        }}
                        className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-blue-cobalt text-[#F0F6FF] shadow-sm"
                      >
                        Sign In / Create Account
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-[calc(100dvh-4rem)]">{children}</main>

      {/* Dark Translucent Mobile Bottom Dock (compact height <= 15% cap with top header) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#3B82F6]/25 bg-[#0B1320]/94 px-2 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-10px_30px_rgba(7,16,33,0.4)] backdrop-blur-2xl md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {[
            { path: "/", label: "Home", Icon: HomeIcon },
            { path: "/products", label: "Shop", Icon: Package },
            { path: "/services", label: "Services", Icon: Wrench },
            { path: "/cart", label: "Cart", Icon: ShoppingCart, badge: itemCount },
            { path: "/account", label: "Account", Icon: UserRound },
          ].map(({ path, label, Icon, badge }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                type="button"
                onClick={() => goTo(path)}
                className={`relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition-colors duration-200 ${
                  active
                    ? "text-[#F0F6FF]"
                    : "text-[#93C5FD]/75 hover:text-[#DBEAFE]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-dock-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0.5 rounded-xl bg-[#1D4ED8]/45 border border-[#60A5FA]/35"
                  />
                )}
                <div className="relative z-10">
                  <Icon className="h-4 w-4" />
                  {badge && badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 bg-[#7AD93F] text-[#0B1320] text-[9px] font-extrabold min-w-[15px] h-[15px] px-0.5 rounded-full flex items-center justify-center tabular-nums">
                      {badge}
                    </span>
                  ) : null}
                </div>
                <span className="relative z-10 flex items-center gap-1">
                  {active && (
                    <span className="h-1 w-1 rounded-full bg-[#7AD93F]" />
                  )}
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Dark Neutral Architectural Footer */}
      <footer className="bg-blue-midnight text-[#F0F6FF] border-t border-[#1D4ED8]/30">
        <div className="container py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="mb-4">
                <MwangaLogo size="sm" showWordmark light />
              </div>
              <p className="text-[#DBEAFE]/75 text-sm leading-relaxed max-w-xs">
                Solar power systems, CCTV security hardware, and high-speed enterprise networking engineered for modern Kenya.
              </p>
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#93C5FD] mb-4">
                Store & Services
              </h3>
              <ul className="space-y-2.5 text-sm text-[#DBEAFE]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/products")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Hardware Catalog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/services")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Installation Packages
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/quotation")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Request Quotation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/faq")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Support & FAQ
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#93C5FD] mb-4">
                Nairobi Office
              </h3>
              <ul className="space-y-2.5 text-sm text-[#DBEAFE]/80">
                <li>
                  <a
                    href="tel:+254750110836"
                    className="hover:text-[#F0F6FF] transition-colors tabular-nums"
                  >
                    +254 750 110 836
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:cheidaniells@gmail.com"
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    cheidaniells@gmail.com
                  </a>
                </li>
                <li>Roasters, Next to Naivasha Mountain Mall</li>
                <li>P.O Box 8117, Nairobi 00100</li>
              </ul>
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#93C5FD] mb-4">
                Connect
              </h3>
              <ul className="space-y-2.5 text-sm text-[#DBEAFE]/80">
                <li>
                  <a
                    href="https://wa.me/254750110836"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    WhatsApp Engineering Desk
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/contact")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Send Direct Inquiry
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/terms")}
                    className="hover:text-[#F0F6FF] transition-colors"
                  >
                    Terms & Warranty
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => goTo("/admin-login")}
                    className="inline-flex items-center gap-1.5 text-[#7AD93F]/85 hover:text-[#7AD93F] transition-colors text-xs pt-1"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Staff Portal</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#DBEAFE]/60">
            <p>&copy; 2026 Mwanga Grid. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => goTo("/privacy")}
                className="hover:text-[#F0F6FF] transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => goTo("/terms")}
                className="hover:text-[#F0F6FF] transition-colors"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
