import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import React, { Suspense, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import SiteLayout from "./components/SiteLayout";
import { useAuth } from "./_core/hooks/useAuth";
import { PageLoader } from "./components/ui/page-loader";
import { getLoginUrl } from "./const";
import { PageTransition } from "./components/PageTransition";
import { MwangaLogo } from "./components/MwangaLogo";
import { trackPageView } from "./lib/analytics";

const Home = React.lazy(() => import("./pages/Home"));
const Products = React.lazy(() => import("./pages/Products"));
const Services = React.lazy(() => import("./pages/Services"));
const Cart = React.lazy(() => import("./pages/Cart"));
const Checkout = React.lazy(() => import("./pages/Checkout"));
const Quotation = React.lazy(() => import("./pages/Quotation"));
const Auth = React.lazy(() => import("./pages/Auth"));
const ForgotPassword = React.lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = React.lazy(() => import("./pages/ResetPassword"));
const VerifyEmail = React.lazy(() => import("./pages/VerifyEmail"));
const Account = React.lazy(() => import("./pages/Account"));
const Contact = React.lazy(() => import("./pages/Contact"));
const FAQ = React.lazy(() => import("./pages/FAQ"));
const Terms = React.lazy(() => import("./pages/Terms"));
const Privacy = React.lazy(() => import("./pages/Privacy"));
const AdminDashboard = React.lazy(() => import("./pages/AdminDashboard"));
const AdminLogin = React.lazy(() => import("./pages/AdminLogin"));
const Animations = React.lazy(() => import("./pages/Animations"));

function RouteGuard({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (loading) return <PageLoader />;

  if (!isAuthenticated) {
    const returnTo = encodeURIComponent(location);
    return (
      <div className="min-h-[75vh] bg-background flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#0B1F3F]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md p-8 text-center rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] shadow-xl shadow-[#0B1320]/15 relative z-10">
          <div className="flex justify-center mb-6">
            <MwangaLogo size="lg" showWordmark={true} />
          </div>

          <h1 className="text-2xl font-bold text-[#081224] mb-2">
            Sign in to continue
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Sign in or create a Mwanga Grid account to track orders and complete your payment securely.
          </p>
          <button
            className="w-full mb-3 h-11 rounded-xl bg-blue-cobalt text-[#F0F6FF] hover:brightness-105 font-semibold text-sm shadow-md shadow-[#1D4ED8]/20 transition-all"
            onClick={() => (window.location.href = getLoginUrl(returnTo))}
          >
            Sign In
          </button>
          <button
            className="w-full h-11 rounded-xl bg-[#B3CCE8] text-[#081224] hover:bg-[#9DBCE0] border border-[#89ADDB] font-semibold text-sm transition-all"
            onClick={() => (window.location.href = getLoginUrl(returnTo))}
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (loading) return <PageLoader />;

  if (!isAuthenticated) {
    return (
      <div className="min-h-[75vh] bg-background flex items-center justify-center px-4 relative overflow-hidden">
        <div className="w-full max-w-md p-8 text-center rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] shadow-xl shadow-[#0B1320]/15 relative z-10">
          <div className="flex justify-center mb-6">
            <MwangaLogo size="lg" showWordmark={true} />
          </div>
          <h1 className="text-2xl font-bold text-[#081224] mb-2">
            Admin Sign In
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Sign in with an administrator account to access operations.
          </p>
          <button
            className="w-full h-11 rounded-xl bg-blue-cobalt text-[#F0F6FF] hover:brightness-105 font-semibold text-sm shadow-md shadow-[#1D4ED8]/20 transition-all"
            onClick={() => (window.location.href = getLoginUrl(location))}
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-[75vh] bg-background flex items-center justify-center px-4 relative overflow-hidden">
        <div className="w-full max-w-md p-8 text-center rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] shadow-xl shadow-[#0B1320]/15 relative z-10">
          <div className="flex justify-center mb-6">
            <MwangaLogo size="lg" showWordmark={true} />
          </div>
          <h1 className="text-2xl font-bold text-[#081224] mb-4">
            Admin access required
          </h1>
          <button
            className="w-full h-11 rounded-xl bg-[#B3CCE8] text-[#081224] hover:bg-[#9DBCE0] border border-[#89ADDB] font-semibold text-sm transition-all"
            onClick={() => (window.location.href = getLoginUrl("/admin"))}
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageView(location);
  }, [location]);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path={"/admin-login"} component={AdminLogin} />
      <Route>
        <ScrollToTop />
        <SiteLayout>
          <PageTransition>
            <Suspense fallback={<PageLoader />}>
              <Switch>
                <Route path={"/animations"} component={Animations} />
                <Route path={"/auth"} component={Auth} />
                <Route path={"/forgot-password"} component={ForgotPassword} />
                <Route path={"/reset-password"} component={ResetPassword} />
                <Route path={"/verify-email"} component={VerifyEmail} />
                <Route path={"/404"} component={NotFound} />
                <Route path={"/"} component={Home} />
                <Route path={"/products"} component={Products} />
                <Route path={"/services"} component={Services} />
                <Route path={"/cart"} component={Cart} />
                <Route path={"/quotation"} component={Quotation} />
                <Route path={"/contact"} component={Contact} />
                <Route path={"/faq"} component={FAQ} />
                <Route path={"/terms"} component={Terms} />
                <Route path={"/privacy"} component={Privacy} />
                <Route path={"/checkout"}>
                  <RouteGuard>
                    <Checkout />
                  </RouteGuard>
                </Route>
                <Route path={"/account"}>
                  <RouteGuard>
                    <Account />
                  </RouteGuard>
                </Route>
                <Route path={"/admin"}>
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                </Route>
                <Route component={NotFound} />
              </Switch>
            </Suspense>
          </PageTransition>
        </SiteLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Toaster
              richColors
              closeButton
              position="top-right"
              toastOptions={{
                duration: 4000,
                className: "border border-border shadow-lg",
              }}
            />
            <Router />
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
