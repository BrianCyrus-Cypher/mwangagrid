import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import hybridSolarImg from "@/assets/images/service_package_hybrid_solar_1796751333118.jpg";
import cctvSecurityImg from "@/assets/images/service_cctv_security_1796750510562.jpg";
import networkRackImg from "@/assets/images/service_network_rack_1796750526330.jpg";

const SLIDESHOW_IMAGES = [
  {
    src: "/mwanga-hero-solar.webp",
    kicker: "CLEAN ENERGY",
    label: "Reliable hybrid solar engineered for everyday Kenya.",
  },
  {
    src: cctvSecurityImg,
    kicker: "24/7 SECURITY",
    label: "Smart IP surveillance that keeps every perimeter clear.",
  },
  {
    src: networkRackImg,
    kicker: "HIGH-SPEED NETWORKING",
    label: "Enterprise Wi-Fi 6 and structured fiber across Nairobi.",
  },
  {
    src: hybridSolarImg,
    kicker: "CERTIFIED INSTALLATIONS",
    label: "Turnkey setup by Mwanga Grid engineering teams.",
  },
];

function getReturnToFromSearch(search: string) {
  const params = new URLSearchParams(search);
  const raw = params.get("returnTo") || "/";
  return raw.startsWith("/") ? raw : "/";
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function AuthPage() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const returnTo = useMemo(
    () => getReturnToFromSearch(window.location.search),
    []
  );
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const loginMutation = trpc.auth.login.useMutation();
  const signupMutation = trpc.auth.signup.useMutation();
  const loading = loginMutation.isPending || signupMutation.isPending;

  // Preload all slideshow images so transitions never wait on network
  useEffect(() => {
    SLIDESHOW_IMAGES.forEach(item => {
      const img = new Image();
      img.src = item.src;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex(i => (i + 1) % SLIDESHOW_IMAGES.length);
    }, 4800);
    return () => clearInterval(interval);
  }, []);

  const switchMode = (m: "signin" | "signup") => {
    setMode(m);
    setError(null);
    setEmailTouched(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (m === "signin") {
      setName("");
      setConfirmPassword("");
    }
  };

  const trimmedEmail = email.trim().toLowerCase();
  const emailValid = validateEmail(trimmedEmail);
  const passwordLongEnough = password.length >= 6;
  const passwordsMatch =
    mode === "signin" || (confirmPassword.length > 0 && password === confirmPassword);

  const canSubmit = (() => {
    if (!emailValid || !password) return false;
    if (mode === "signup") {
      return name.trim().length >= 2 && passwordLongEnough && passwordsMatch;
    }
    return true;
  })();

  const submit = async () => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (mode === "signup") {
      if (cleanName.length < 2) {
        setError("Name must be at least 2 characters.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }
    try {
      if (mode === "signup") {
        await signupMutation.mutateAsync({
          email: cleanEmail,
          password,
          name: cleanName,
        });
      } else {
        await loginMutation.mutateAsync({ email: cleanEmail, password });
      }
      await queryClient.invalidateQueries();
      window.location.href = returnTo;
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Authentication failed. Please check your credentials."
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) submit();
  };

  const activeSlide = SLIDESHOW_IMAGES[slideIndex];

  return (
    <div className="relative min-h-screen bg-[#B5CEEB] flex flex-col lg:flex-row overflow-hidden">
      {/* ── Architectural Image Showcase Panel (desktop: 52%, mobile: top 36vh) ── */}
      <div className="relative w-full lg:w-[52%] lg:min-h-screen h-[36vh] sm:h-[40vh] lg:h-auto overflow-hidden shrink-0 bg-[#0B1320]">
        {SLIDESHOW_IMAGES.map((slide, i) => {
          const isCurrent = i === slideIndex;
          return (
            <div
              key={slide.src}
              className="absolute inset-0 transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform]"
              style={{
                opacity: isCurrent ? 1 : 0,
                transform: isCurrent ? "scale(1)" : "scale(1.03)",
              }}
            >
              <img
                src={slide.src}
                alt=""
                className="w-full h-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
                aria-hidden="true"
              />
            </div>
          );
        })}

        {/* Smooth Atmospheric Dark-to-Blue Blend */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/45 to-[#0B1320]/25 lg:hidden" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#0B1320]/80 via-[#0F2342]/35 to-transparent" />
        <div
          className="hidden lg:block absolute inset-y-0 right-0 w-44 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(11,19,32,0) 0%, rgba(23,58,112,0.58) 48%, #B5CEEB 100%)",
          }}
        />
        <div
          className="lg:hidden absolute inset-x-0 bottom-0 h-16 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,19,32,0) 0%, #B5CEEB 100%)",
          }}
        />

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 lg:bottom-10 lg:left-10 lg:translate-x-0 flex items-center gap-2 z-10">
          {SLIDESHOW_IMAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlideIndex(i)}
              aria-label={`View feature ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === slideIndex
                  ? "w-8 h-2 bg-gradient-to-r from-[#7AD93F] to-[#2563EB]"
                  : "w-2 h-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>

        {/* Branding Overlay Card */}
        <div className="absolute top-5 left-5 right-5 sm:right-auto lg:top-10 lg:left-10 z-10 max-w-sm rounded-2xl border border-white/15 bg-[#0B1320]/65 px-5 py-4 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-[#7AD93F]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#93C5FD]">
              {activeSlide.kicker}
            </p>
          </div>
          <p className="text-sm sm:text-base text-[#F4F8FE]/90 leading-relaxed font-medium">
            {activeSlide.label}
          </p>
        </div>
      </div>

      {/* ── Form Panel (saturated coastal-blue #B5CEEB / #C9DEF5) ── */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6 lg:py-10 relative overflow-hidden bg-[#B5CEEB]">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#1D4ED8]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#2F6B16]/12 blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md relative z-10 rounded-3xl border border-[#89ADDB] bg-[#C9DEF5]/95 backdrop-blur-xl p-6 sm:p-8 shadow-[0_18px_50px_-15px_rgba(11,19,32,0.22)]"
        >
          {/* Back button */}
          <button
            type="button"
            onClick={() => navigate(returnTo)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#41577A] hover:text-[#0B1320] mb-5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to store
          </button>

          <div className="mb-6">
            <div className="flex items-center gap-1.5 mb-4">
              <span className="w-10 h-1.5 rounded-full bg-blue-cobalt" />
              <span className="w-3 h-1.5 rounded-full bg-[#3D7A1E]" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-[#0B1320]">
              {mode === "signin" ? "Welcome back" : "Create account"}
            </h1>
            <p className="mt-1.5 text-sm text-[#41577A] leading-relaxed">
              {mode === "signin"
                ? "Sign in to manage orders, quotations, and support."
                : "Join Mwanga Grid for hardware delivery and certified installations."}
            </p>
          </div>

          {/* Mode tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#B3CCE8] p-1 mb-6 border border-[#89ADDB]">
            <button
              type="button"
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                mode === "signin"
                  ? "bg-blue-cobalt text-[#F4F8FE] shadow-sm shadow-[#1D4ED8]/25"
                  : "text-[#41577A] hover:text-[#0B1320]"
              }`}
              onClick={() => switchMode("signin")}
            >
              Sign in
            </button>
            <button
              type="button"
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                mode === "signup"
                  ? "bg-blue-cobalt text-[#F4F8FE] shadow-sm shadow-[#1D4ED8]/25"
                  : "text-[#41577A] hover:text-[#0B1320]"
              }`}
              onClick={() => switchMode("signup")}
            >
              Sign up
            </button>
          </div>

          <div className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-[#0B1320]">
                  Full name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Wanjiku Kamau"
                  autoComplete="name"
                  required
                  minLength={2}
                  className="h-11 bg-[#B5CEEB] border-[#89ADDB] text-[#081224] placeholder:text-[#41577A]/60"
                  onKeyDown={handleKeyDown}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-[#0B1320]">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="h-11 bg-[#B5CEEB] border-[#89ADDB] text-[#081224] placeholder:text-[#41577A]/60"
                onKeyDown={handleKeyDown}
              />
              {emailTouched && email.length > 0 && !emailValid && (
                <p className="text-[11px] font-medium text-destructive">
                  Enter a valid email format (e.g. name@domain.com)
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold text-[#0B1320]">
                  Password
                </Label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline underline-offset-4"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  required
                  minLength={6}
                  className="h-11 pr-10 bg-[#B5CEEB] border-[#89ADDB] text-[#081224]"
                  onKeyDown={handleKeyDown}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#41577A] hover:text-[#0B1320] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {mode === "signup" && password.length > 0 && (
                <p
                  className={`flex items-center gap-1 text-[11px] font-medium ${
                    passwordLongEnough ? "text-[#3D7A1E]" : "text-[#41577A]"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  At least 6 characters
                </p>
              )}
            </div>

            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="confirmPassword"
                  className="text-xs font-semibold text-[#0B1320]"
                >
                  Confirm password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    className="h-11 pr-10 bg-[#B5CEEB] border-[#89ADDB] text-[#081224]"
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(v => !v)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#41577A] hover:text-[#0B1320] transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {confirmPassword.length > 0 && (
                  <p
                    className={`flex items-center gap-1 text-[11px] font-medium ${
                      passwordsMatch ? "text-[#3D7A1E]" : "text-destructive"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-destructive/10 border border-destructive/25 px-4 py-3 text-xs font-medium text-destructive">
                {error}
              </div>
            )}

            <Button
              variant="default"
              className="w-full h-11 text-sm font-bold shadow-md shadow-[#1D4ED8]/25"
              onClick={submit}
              disabled={loading || !canSubmit}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>

            <p className="text-center text-xs text-[#41577A] pt-1">
              {mode === "signin"
                ? "Don't have an account?"
                : "Already have an account?"}{" "}
              <button
                type="button"
                className="font-semibold text-[#1D4ED8] hover:underline underline-offset-4"
                onClick={() =>
                  switchMode(mode === "signin" ? "signup" : "signin")
                }
              >
                {mode === "signin" ? "Sign up" : "Sign in"}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
