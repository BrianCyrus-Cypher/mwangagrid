import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CartItem, useCart } from "@/contexts/CartContext";
import {
  KENYA_COUNTIES,
  formatKes,
  getTownsForCounty,
  getTransportFee,
  isInternetCoverageTown,
  getInternetCoverageTowns,
} from "@/lib/servicePackages";
import {
  CheckCircle,
  CreditCard,
  Loader2,
  MapPin,
  Navigation,
  Smartphone,
  AlertCircle,
  ShoppingBag,
  ArrowLeft,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  Receipt,
} from "lucide-react";
import { useMemo, useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

type CheckoutStep = "details" | "payment" | "processing" | "confirmation";
type PaymentMethod = "mpesa";

interface ReceiptSnapshot {
  items: CartItem[];
  subtotal: number;
  transportFee: number;
  tax: number;
  totalAmount: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  county: string;
  town: string;
}

function normalizeKenyanPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, "");
}

function isValidKenyanPhone(raw: string): boolean {
  const cleaned = normalizeKenyanPhone(raw);
  return /^(?:\+?254|0)[17]\d{8}$/.test(cleaned);
}

function StepIndicator({
  current,
  steps,
}: {
  current: CheckoutStep;
  steps: { key: string; label: string }[];
}) {
  const idx =
    current === "confirmation"
      ? steps.length
      : steps.findIndex(s => s.key === current);

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-3 mb-7 overflow-x-auto no-scrollbar px-2">
      {steps.map((s, i) => {
        const isDone = i < idx;
        const isActive = i === idx;
        return (
          <div
            key={s.key}
            className="flex items-center gap-1.5 sm:gap-3 whitespace-nowrap"
          >
            <div
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                  ? "bg-[#1D4ED8] text-[#F0F6FF] shadow-md shadow-blue-900/20"
                  : isDone
                    ? "bg-[#2F6B16]/15 text-[#2F6B16] border border-[#2F6B16]/35"
                    : "bg-[#B3CCE8] text-[#223A5E] border border-[#89ADDB]"
              }`}
            >
              {isDone ? (
                <CheckCircle className="w-3.5 h-3.5 text-[#2F6B16]" />
              ) : (
                <span
                  className={`w-4 h-4 rounded text-[10px] font-mono flex items-center justify-center ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#A5C2E4] text-[#081224]"
                  }`}
                >
                  {i + 1}
                </span>
              )}
              {s.label}
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-4 sm:w-8 h-[2px] rounded-full ${
                  isDone ? "bg-[#2563EB]" : "bg-[#89ADDB]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<CheckoutStep>("details");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    county: "Nairobi",
    town: "Roysambu",
    postalCode: "00100",
  });
  const [paymentMethod] = useState<PaymentMethod>("mpesa");
  const [orderNumber, setOrderNumber] = useState(`MG-${Date.now()}`);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [receiptSnapshot, setReceiptSnapshot] =
    useState<ReceiptSnapshot | null>(null);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentTimedOut, setPaymentTimedOut] = useState(false);
  const [mpesaState, setMpesaState] = useState<{
    configured: boolean;
    checkoutRequestId: string | null;
    customerMessage: string;
  }>({
    configured: true,
    checkoutRequestId: null,
    customerMessage: "",
  });
  const [locating, setLocating] = useState(false);
  const pollCountRef = useRef(0);

  const createOrderMut = trpc.orders.create.useMutation();
  const mpesaInitMut = trpc.payments.mpesaInitiate.useMutation();

  const orderStatusQuery = trpc.orders.byOrderNumber.useQuery(
    { orderNumber },
    {
      enabled:
        step === "processing" &&
        !!orderNumber &&
        !paymentTimedOut &&
        mpesaState.configured,
      refetchInterval: 2500,
      retry: false,
    }
  );

  const mpesaStatusQuery = trpc.payments.mpesaStatus.useQuery(
    { checkoutRequestId: mpesaState.checkoutRequestId || "" },
    {
      enabled:
        step === "processing" &&
        mpesaState.configured &&
        !!mpesaState.checkoutRequestId &&
        !paymentTimedOut,
      refetchInterval: 3500,
      retry: false,
    }
  );

  // Prefill authenticated user details cleanly without overwriting user edits
  useEffect(() => {
    if (!user) return;
    setFormData(prev => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
      phone: prev.phone || (user as any).phone || "",
    }));
  }, [user]);

  const countyTowns = useMemo(
    () => getTownsForCounty(formData.county),
    [formData.county]
  );
  const transportZone = useMemo(
    () => getTransportFee(formData.county, formData.town),
    [formData.county, formData.town]
  );
  const hasInternetPackage = items.some(item =>
    item.category?.toLowerCase().includes("internet")
  );
  const internetCovered = isInternetCoverageTown(formData.town);
  const tax = Math.round(total * 0.16);
  const totalAmount = total + transportZone.fee + tax;

  const activeItems = receiptSnapshot?.items ?? items;
  const activeSubtotal = receiptSnapshot?.subtotal ?? total;
  const activeTransport = receiptSnapshot?.transportFee ?? transportZone.fee;
  const activeTax = receiptSnapshot?.tax ?? tax;
  const activeTotal = receiptSnapshot?.totalAmount ?? totalAmount;

  const steps = [
    { key: "details", label: "Details" },
    { key: "payment", label: "Payment" },
    { key: "processing", label: "Confirm" },
  ];

  // Track STK Push & order completion status
  useEffect(() => {
    if (step !== "processing" || !mpesaState.configured || paymentTimedOut) {
      return;
    }

    const orderData = orderStatusQuery.data as any;
    const stkData = mpesaStatusQuery.data as any;

    if (
      orderData?.paymentStatus === "completed" ||
      stkData?.status === "completed"
    ) {
      toast.success("M-Pesa payment confirmed!");
      setPaymentError("");
      setStep("confirmation");
      return;
    }

    if (stkData?.status === "failed" || stkData?.status === "cancelled") {
      setPaymentTimedOut(true);
      setPaymentError(
        stkData?.resultDesc ||
          "The M-Pesa prompt was cancelled or declined. You can retry the STK push below."
      );
      return;
    }

    if (orderStatusQuery.data) {
      pollCountRef.current += 1;
      if (pollCountRef.current > 40) {
        setPaymentTimedOut(true);
        setPaymentError(
          "Payment confirmation timed out. If you entered your PIN, refresh status or continue to your order summary."
        );
      }
    }
  }, [
    orderStatusQuery.data,
    mpesaStatusQuery.data,
    step,
    mpesaState.configured,
    paymentTimedOut,
  ]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => {
      if (name === "county") {
        const towns = getTownsForCounty(value);
        return { ...prev, county: value, town: towns[0] ?? "" };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported in your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`
          );
          const data = await res.json();
          const addr = data.address || {};
          let county =
            addr.county || addr.state_district || addr.state || "Nairobi";
          if (county.toLowerCase().includes("nairobi")) county = "Nairobi";
          const town =
            addr.town || addr.city || addr.village || addr.suburb || "Roysambu";
          const street = addr.road || addr.pedestrian || "";
          const building = addr.building || addr.house_number || "";
          setFormData(prev => ({
            ...prev,
            address: street
              ? `${building ? building + ", " : ""}${street}`
              : prev.address,
            county,
            town: getTownsForCounty(county).includes(town)
              ? town
              : getTownsForCounty(county)[0] || town,
          }));
          toast.success("Location detected");
        } catch {
          toast.error("Could not reverse geocode location");
        }
        setLocating(false);
      },
      () => {
        toast.error("Location access denied or unavailable");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePlaceOrder = () => {
    setError("");
    setPaymentError("");
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.county ||
      !formData.town
    ) {
      setError("Please fill in all delivery and site location details.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!isValidKenyanPhone(formData.phone)) {
      setError(
        "Please enter a valid Safaricom/Kenyan M-Pesa number (e.g. 0712 345 678 or 254712345678)."
      );
      return;
    }
    setStep("payment");
  };

  const triggerMpesaStk = async (
    targetOrderNumber: string,
    targetAmount: number
  ) => {
    setPaymentError("");
    setPaymentTimedOut(false);
    pollCountRef.current = 0;

    const stkRes = await mpesaInitMut.mutateAsync({
      phoneNumber: normalizeKenyanPhone(formData.phone),
      amountKes: targetAmount,
      orderNumber: targetOrderNumber,
    });

    setMpesaState({
      configured: stkRes.configured !== false,
      checkoutRequestId: stkRes.checkoutRequestId ?? null,
      customerMessage: stkRes.customerMessage || "",
    });
  };

  const handleCompletePayment = async () => {
    setPaymentError("");
    if (!user) {
      setPaymentError("Please sign in to complete your order.");
      return;
    }

    try {
      const snapshot: ReceiptSnapshot = {
        items: [...items],
        subtotal: total,
        transportFee: transportZone.fee,
        tax,
        totalAmount,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        county: formData.county,
        town: formData.town,
      };

      const itemsData = items.map(i => {
        const isServiceItem =
          i.itemType === "service" || i.category === "service";
        return {
          productId: !isServiceItem ? Number(i.id) : undefined,
          servicePackageId: isServiceItem ? Number(i.id) : undefined,
          name: i.name,
          category: i.category,
          quantity: i.quantity,
          price: Number(i.price),
        };
      });

      const orderResult = await createOrderMut.mutateAsync({
        totalAmount: snapshot.totalAmount,
        transportFee: snapshot.transportFee,
        vatAmount: snapshot.tax,
        deliveryLocation: `${snapshot.address}, ${snapshot.town}, ${snapshot.county}`,
        paymentMethod,
        items: itemsData,
      });

      setReceiptSnapshot(snapshot);
      setOrderId(orderResult.orderId);
      setOrderNumber(orderResult.orderNumber);
      clearCart();
      setStep("processing");

      await triggerMpesaStk(orderResult.orderNumber, snapshot.totalAmount);
    } catch (err: any) {
      setPaymentError(
        err?.message || "Could not initiate payment. Please try again."
      );
    }
  };

  const handleRetryStk = async () => {
    if (!orderNumber) return;
    try {
      await triggerMpesaStk(orderNumber, activeTotal);
      toast.success("New M-Pesa prompt sent to your phone");
    } catch (err: any) {
      setPaymentError(
        err?.message || "Failed to resend STK push. Please check your number."
      );
    }
  };

  const handleNewOrder = () => {
    clearCart();
    navigate("/products");
  };

  if (
    items.length === 0 &&
    step !== "confirmation" &&
    step !== "processing"
  ) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-lg p-8 md:p-12 text-center border border-[#89ADDB] bg-[#C9DEF5] shadow-lg rounded-2xl">
          <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-[#B3CCE8] border border-[#89ADDB] flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-[#1D4ED8]" />
          </div>
          <h2 className="text-2xl font-bold text-[#081224] mb-2 font-heading">
            Your cart is empty
          </h2>
          <p className="text-[#223A5E] text-sm mb-8">
            Add hardware products or installation packages before checking out.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => navigate("/products")}
              size="lg"
            >
              Shop Products
            </Button>
            <Button
              onClick={() => navigate("/services")}
              variant="outline"
              size="lg"
            >
              Browse Services
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (step === "confirmation") {
    const snap = receiptSnapshot;
    const displayOrderPaid = !paymentError && mpesaState.configured;
    return (
      <div className="min-h-screen bg-background flex items-start justify-center px-4 py-8 md:py-12">
        <Card className="w-full max-w-xl p-6 sm:p-8 md:p-10 border border-[#89ADDB] bg-[#C9DEF5] shadow-xl rounded-2xl">
          <div className="text-center mb-7">
            <div
              className={`mx-auto mb-5 w-16 h-16 rounded-2xl flex items-center justify-center border ${
                displayOrderPaid
                  ? "bg-[#B3CCE8] border-[#2563EB]/45"
                  : "bg-[#B3CCE8] border-[#89ADDB]"
              }`}
            >
              {displayOrderPaid ? (
                <CheckCircle className="h-8 w-8 text-[#1D4ED8]" />
              ) : (
                <Receipt className="h-8 w-8 text-[#081224]" />
              )}
            </div>
            <h2 className="mb-2 text-2xl md:text-3xl font-bold text-[#081224] font-heading">
              {displayOrderPaid ? "Order & Payment Confirmed" : "Order Recorded"}
            </h2>
            <p className="text-[#223A5E] text-sm">
              {paymentError
                ? paymentError
                : mpesaState.configured
                  ? "Thank you. Your M-Pesa payment and order details are confirmed."
                  : "Your order is saved. Complete M-Pesa Paybill/Till settlement using the order number below."}
            </p>
          </div>

          <div className="mb-6 rounded-xl bg-[#B3CCE8] border border-[#89ADDB] p-5 text-left">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                Order Reference
              </span>
              {orderId && (
                <span className="text-[11px] font-mono text-[#223A5E]">
                  #{orderId}
                </span>
              )}
            </div>
            <p className="text-lg md:text-xl font-bold text-[#081224] font-mono mb-4">
              {orderNumber}
            </p>

            {snap && snap.items.length > 0 && (
              <div className="space-y-2.5 border-y border-[#89ADDB]/70 py-4 mb-4">
                {snap.items.map(item => (
                  <div
                    key={`${item.itemType ?? "item"}-${item.id}`}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="text-[#081224]">
                      {item.name}{" "}
                      <span className="text-[#223A5E] font-mono text-xs">
                        ×{item.quantity}
                      </span>
                    </span>
                    <span className="font-semibold text-[#081224] tabular-nums whitespace-nowrap">
                      {formatKes(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              {[
                { label: "Customer", value: snap?.name ?? formData.name },
                { label: "Email", value: snap?.email ?? formData.email },
                { label: "Phone", value: snap?.phone ?? formData.phone },
                {
                  label: "Delivery",
                  value: snap
                    ? `${snap.address}, ${snap.town}, ${snap.county}`
                    : `${formData.address}, ${formData.town}, ${formData.county}`,
                },
                {
                  label: "Subtotal",
                  value: formatKes(snap?.subtotal ?? activeSubtotal),
                  num: true,
                },
                {
                  label: "Transport",
                  value: formatKes(snap?.transportFee ?? activeTransport),
                  num: true,
                },
                {
                  label: "VAT (16%)",
                  value: formatKes(snap?.tax ?? activeTax),
                  num: true,
                },
                {
                  label: "Total",
                  value: formatKes(snap?.totalAmount ?? activeTotal),
                  accent: true,
                  num: true,
                },
                { label: "Payment Method", value: "M-Pesa" },
              ].map(r => (
                <div key={r.label} className="flex justify-between gap-4">
                  <span className="text-[#64748B]">{r.label}</span>
                  <span
                    className={`font-semibold text-right ${
                      r.num ? "tabular-nums" : ""
                    } ${
                      r.accent ? "text-[#1D4ED8] text-base" : "text-[#0B1F3F]"
                    }`}
                  >
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-xl bg-[#B3CCE8] border border-[#89ADDB] p-4 text-sm text-[#081224] leading-relaxed">
            <p className="font-semibold text-[#081224] mb-1">Next steps</p>A
            Mwanga Grid coordinator will review your order and reach out on{" "}
            <strong>{snap?.phone ?? formData.phone}</strong> to schedule
            dispatch or site installation. Updates will also be sent to{" "}
            <strong>{snap?.email ?? formData.email}</strong>.
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="flex-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
              size="lg"
              onClick={handleNewOrder}
            >
              Continue Shopping
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => navigate("/account")}
            >
              View My Orders
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-blue-midnight text-[#F4F8FE] border-b border-white/10">
        <div className="container py-6 md:py-9">
          <button
            onClick={() => navigate("/cart")}
            className="flex items-center gap-1.5 text-xs text-blue-200 hover:text-white mb-3 transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back to Cart
          </button>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold tracking-tight">
            Checkout
          </h1>
          <p className="text-blue-200/80 text-sm mt-1">
            Confirm delivery location and pay securely via M-Pesa.
          </p>
        </div>
      </div>

      <div className="container py-6 md:py-10">
        <StepIndicator current={step} steps={steps} />

        <div className="grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {step === "details" && (
              <Card className="p-5 sm:p-7 border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#B3CCE8] border border-[#89ADDB] flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#081224] font-heading">
                      Delivery & Site Details
                    </h2>
                    <p className="text-xs text-[#223A5E]">
                      Where should we deliver or install your order?
                    </p>
                  </div>
                </div>
                {error && (
                  <div className="mb-5 rounded-xl bg-red-500/10 border border-red-600/30 p-3.5 text-sm text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-name"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        Full Name *
                      </label>
                      <Input
                        id="checkout-name"
                        autoComplete="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Jane Wanjiku"
                        className="bg-[#B3CCE8] border-[#89ADDB] focus:bg-[#C9DEF5]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        Email Address *
                      </label>
                      <Input
                        id="checkout-email"
                        autoComplete="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="jane@company.co.ke"
                        className="bg-[#B3CCE8] border-[#89ADDB] focus:bg-[#C9DEF5]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        M-Pesa Phone Number *
                      </label>
                      <Input
                        id="checkout-phone"
                        autoComplete="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="0712 345 678"
                        className="bg-[#B3CCE8] border-[#89ADDB] focus:bg-[#C9DEF5] font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-postal"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        Postal Code
                      </label>
                      <Input
                        id="checkout-postal"
                        autoComplete="postal-code"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        placeholder="00100"
                        className="bg-[#B3CCE8] border-[#89ADDB] focus:bg-[#C9DEF5] font-mono"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-[#223A5E]"
                    >
                      Street Address / Building *
                    </label>
                    <div className="flex gap-2">
                      <Input
                        id="checkout-address"
                        autoComplete="street-address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Building, estate, floor or nearest landmark"
                        className="bg-[#B3CCE8] border-[#89ADDB] focus:bg-[#C9DEF5] flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        title="Detect my current location"
                        className="shrink-0 h-9"
                        onClick={handleGetLocation}
                        disabled={locating}
                      >
                        {locating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Navigation className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-county"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        County *
                      </label>
                      <select
                        id="checkout-county"
                        autoComplete="address-level1"
                        name="county"
                        value={formData.county}
                        onChange={handleInputChange}
                        className="h-9 w-full rounded-md bg-[#B3CCE8] border border-[#89ADDB] px-3 text-sm text-[#081224] focus:bg-[#C9DEF5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {KENYA_COUNTIES.map(item => (
                          <option key={item.county} value={item.county}>
                            {item.county}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-town"
                        className="block text-xs font-semibold text-[#223A5E]"
                      >
                        Town / Area *
                      </label>
                      <select
                        id="checkout-town"
                        autoComplete="address-level2"
                        name="town"
                        value={formData.town}
                        onChange={handleInputChange}
                        className="h-9 w-full rounded-md bg-[#B3CCE8] border border-[#89ADDB] px-3 text-sm text-[#081224] focus:bg-[#C9DEF5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {countyTowns.map(town => (
                          <option key={town} value={town}>
                            {town}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#B3CCE8] border border-[#89ADDB] p-4 space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                        <div>
                          <p className="font-semibold text-[#081224] text-sm">
                            {transportZone.label}
                          </p>
                          <p className="text-[#223A5E] text-xs">
                            {transportZone.note}
                          </p>
                        </div>
                      </div>
                      <p className="text-base font-bold text-[#1D4ED8] tabular-nums">
                        {formatKes(transportZone.fee)}
                      </p>
                    </div>
                    {hasInternetPackage && (
                      <div className="pt-2.5 border-t border-[#89ADDB] text-[#081224]">
                        <p className="font-medium text-xs flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          {internetCovered
                            ? "Fiber / Wi-Fi coverage verified in this area."
                            : "Outside core fiber corridor — site survey required."}
                        </p>
                        {!internetCovered && (
                          <details className="mt-2 text-xs text-[#223A5E]">
                            <summary className="cursor-pointer hover:text-[#081224]">
                              View coverage areas
                            </summary>
                            <ul className="mt-2 grid grid-cols-2 gap-1 pl-4 list-disc">
                              {getInternetCoverageTowns().map(t => (
                                <li key={t.name}>
                                  {t.name} — {t.desc}
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                    )}
                  </div>

                  <Button
                    className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white group"
                    size="lg"
                    onClick={handlePlaceOrder}
                  >
                    Continue to Payment
                    <ChevronRight className="ml-1.5 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </Card>
            )}

            {step === "payment" && (
              <Card className="p-5 sm:p-7 border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#B3CCE8] border border-[#89ADDB] flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#081224] font-heading">
                      M-Pesa Express Checkout
                    </h2>
                    <p className="text-xs text-[#223A5E]">
                      Instant Lipa na M-Pesa STK prompt
                    </p>
                  </div>
                </div>
                {paymentError && (
                  <div className="mb-5 rounded-xl bg-red-500/10 border border-red-600/30 p-3.5 text-sm text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {paymentError}
                  </div>
                )}
                <div className="mb-5">
                  <div className="w-full rounded-xl bg-[#B3CCE8] border-2 border-[#2563EB] p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                          <Smartphone className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#081224] text-base font-heading">
                            M-Pesa STK Push
                          </h3>
                          <p className="text-xs sm:text-sm text-[#223A5E]">
                            Prompt will be sent to{" "}
                            <strong className="font-mono text-[#081224]">
                              {formData.phone}
                            </strong>
                          </p>
                        </div>
                      </div>
                      <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#2F6B16]">
                        <ShieldCheck className="w-4 h-4" /> Encrypted
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mb-6 rounded-xl bg-[#B3CCE8] border border-[#89ADDB] p-4 text-sm text-[#081224] leading-relaxed">
                  Click <strong>"Pay {formatKes(totalAmount)} with M-Pesa"</strong>{" "}
                  below. Unlock your phone, enter your M-Pesa PIN, and keep this
                  screen open while we verify your transaction.
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep("details")}
                  >
                    <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Details
                  </Button>
                  <Button
                    className="flex-1"
                    size="lg"
                    onClick={handleCompletePayment}
                    disabled={
                      createOrderMut.isPending || mpesaInitMut.isPending
                    }
                  >
                    {createOrderMut.isPending || mpesaInitMut.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Pay {formatKes(totalAmount)} with M-Pesa
                  </Button>
                </div>
              </Card>
            )}

            {step === "processing" && (
              <Card className="p-6 sm:p-10 text-center border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl">
                {mpesaState.configured ? (
                  <div>
                    <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-[#B3CCE8] border border-[#89ADDB] flex items-center justify-center">
                      {mpesaInitMut.isPending ? (
                        <Loader2 className="h-8 w-8 text-[#1D4ED8] animate-spin" />
                      ) : (
                        <Smartphone className="h-8 w-8 text-[#1D4ED8]" />
                      )}
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-[#081224] font-heading">
                      {paymentTimedOut
                        ? "Confirm Your Payment"
                        : "Check Your Phone"}
                    </h2>
                    <p className="text-[#223A5E] text-sm mb-2">
                      {mpesaState.customerMessage ||
                        `An M-Pesa prompt for ${formatKes(activeTotal)} was sent to ${formData.phone}.`}
                    </p>
                    <p className="text-xs text-[#223A5E] mb-6">
                      Order Reference:{" "}
                      <span className="font-mono text-[#1D4ED8] font-semibold">
                        {orderNumber}
                      </span>
                    </p>

                    {!paymentTimedOut ? (
                      <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-lg bg-[#B3CCE8] border border-[#89ADDB] mb-6">
                        <Loader2 className="w-4 h-4 text-[#1D4ED8] animate-spin" />
                        <span className="text-sm font-medium text-[#081224]">
                          Waiting for M-Pesa confirmation...
                        </span>
                      </div>
                    ) : null}

                    {paymentError && (
                      <div className="mb-6 rounded-xl bg-red-500/10 border border-red-600/30 p-3.5 text-sm text-red-900 text-left flex items-start gap-2 max-w-md mx-auto">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                      <Button
                        type="button"
                        onClick={handleRetryStk}
                        disabled={mpesaInitMut.isPending}
                        className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
                      >
                        <RefreshCw
                          className={`w-4 h-4 mr-1.5 ${mpesaInitMut.isPending ? "animate-spin" : ""}`}
                        />
                        Retry STK Push
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setStep("confirmation")}
                      >
                        View Order Summary
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-md mx-auto">
                    <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-[#B3CCE8] border border-[#89ADDB] flex items-center justify-center">
                      <Receipt className="h-8 w-8 text-[#1D4ED8]" />
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-[#081224] font-heading">
                      Complete M-Pesa Payment
                    </h2>
                    <p className="text-[#223A5E] text-sm mb-5">
                      {mpesaState.customerMessage}
                    </p>
                    <div className="rounded-xl bg-[#B3CCE8] border border-[#89ADDB] p-4 text-left text-sm space-y-2 mb-6">
                      <div className="flex justify-between">
                        <span className="text-[#223A5E]">Account / Ref</span>
                        <span className="font-mono font-bold text-[#1D4ED8]">
                          {orderNumber}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#223A5E]">Amount Due</span>
                        <span className="font-bold text-[#081224] tabular-nums">
                          {formatKes(activeTotal)}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => orderStatusQuery.refetch()}
                      >
                        <RefreshCw className="w-4 h-4 mr-1.5" />
                        Refresh Status
                      </Button>
                      <Button
                        className="flex-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
                        onClick={() => setStep("confirmation")}
                      >
                        View Order Confirmation
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 p-5 sm:p-6 border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="text-base font-bold text-[#081224] font-heading">
                  Order Summary
                </h2>
              </div>
              <p className="text-xs text-[#223A5E] mb-4">
                {activeItems.length} item{activeItems.length !== 1 ? "s" : ""}
              </p>
              <div className="mb-4 max-h-56 space-y-3 overflow-y-auto border-b border-[#89ADDB]/65 pb-4">
                {activeItems.map(item => (
                  <div
                    key={`${item.itemType ?? "item"}-${item.id}`}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="text-[#081224] truncate">
                      {item.name}{" "}
                      <span className="text-[#223A5E] font-mono text-xs">
                        ×{item.quantity}
                      </span>
                    </span>
                    <span className="font-semibold whitespace-nowrap text-[#081224] tabular-nums">
                      {formatKes(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mb-5 space-y-2.5 pb-4 border-b border-[#89ADDB]/65">
                {[
                  { label: "Subtotal", value: formatKes(activeSubtotal) },
                  { label: "Transport", value: formatKes(activeTransport) },
                  { label: "VAT (16%)", value: formatKes(activeTax) },
                ].map(r => (
                  <div
                    key={r.label}
                    className="flex justify-between text-[#223A5E] text-sm"
                  >
                    <span>{r.label}</span>
                    <span className="tabular-nums font-medium text-[#081224]">
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#081224]">Total</span>
                <span className="text-2xl font-bold text-[#1D4ED8] font-heading tabular-nums">
                  {formatKes(activeTotal)}
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
