import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { useLocation } from "wouter";
import {
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Package,
} from "lucide-react";
import {
  getProductImage,
  isBlockedOrLegacyImageUrl,
} from "@/lib/productImages";

function CartThumbnail({
  image,
  category,
  name,
}: {
  image?: string;
  category: string;
  name: string;
}) {
  const [failed, setFailed] = useState(false);
  const src =
    image && !isBlockedOrLegacyImageUrl(image)
      ? image
      : getProductImage({ name, category, image });

  return (
    <div className="w-20 sm:w-24 h-20 sm:h-24 bg-blue-card-stage border border-[#1D4ED8]/30 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Package className="w-7 h-7 text-[#93C5FD]/45" />
      )}
    </div>
  );
}

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart();
  const [, navigate] = useLocation();
  const estimatedVat = Math.round(total * 0.16);
  const estimatedTotal = total + estimatedVat;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-blue-midnight text-[#F0F6FF] border-b border-white/10">
          <div className="container py-8 md:py-11">
            <h1 className="text-2xl sm:text-4xl font-heading font-bold">
              Shopping Cart
            </h1>
            <p className="text-[#DBEAFE]/80 text-sm mt-1">
              Review hardware and service packages before checkout.
            </p>
          </div>
        </div>
        <div className="container py-10 md:py-16">
          <Card className="p-8 md:p-12 text-center border border-[#89ADDB] bg-[#C9DEF5] rounded-2xl max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-[#0D1D36] text-[#7AD93F] flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#081224] mb-2 font-heading">
              Your cart is empty
            </h2>
            <p className="text-[#223A5E] text-sm mb-7">
              Browse certified solar, security, and networking equipment or book
              an engineering installation package.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate("/products")} size="lg">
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-blue-midnight text-[#F0F6FF] border-b border-white/10">
        <div className="container py-7 md:py-10">
          <h1 className="text-2xl sm:text-4xl font-heading font-bold mb-1">
            Shopping Cart
          </h1>
          <p className="text-sm sm:text-base text-[#DBEAFE]/80">
            {items.length} item{items.length !== 1 ? "s" : ""} ready for checkout
          </p>
        </div>
      </div>

      <div className="container py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3.5">
            {items.map(item => (
              <Card
                key={`${item.itemType ?? "item"}-${item.id}`}
                className="p-3.5 sm:p-4 flex gap-3.5 sm:gap-4 border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl"
              >
                <CartThumbnail
                  image={item.image}
                  category={item.category || ""}
                  name={item.name}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#081224] mb-1 text-sm sm:text-base line-clamp-2 font-heading">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#223A5E] mb-2 uppercase tracking-wide font-medium">
                    {item.itemType === "service" || item.category === "service"
                      ? "Service Package"
                      : (item.category || "hardware").replace(/-/g, " ")}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#1D4ED8] tabular-nums">
                    KES {item.price.toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-col items-end justify-between shrink-0 ml-1">
                  <button
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 hover:bg-destructive/15 rounded-lg transition text-destructive"
                  >
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <div className="flex items-center border border-[#89ADDB] bg-[#B3CCE8] rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="px-2.5 py-1 text-[#081224] hover:bg-[#9DBCE0] transition font-semibold"
                    >
                      −
                    </button>
                    <span className="px-2.5 py-1 font-semibold text-sm text-[#081224] min-w-7 text-center tabular-nums bg-[#C9DEF5]">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="px-2.5 py-1 text-[#081224] hover:bg-[#9DBCE0] transition font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <Card className="p-5 sm:p-6 sticky top-24 border border-[#89ADDB] bg-[#C9DEF5] shadow-xs rounded-2xl">
              <h2 className="text-lg sm:text-xl font-bold text-[#081224] mb-5 font-heading">
                Order Summary
              </h2>

              <div className="space-y-3 mb-5 pb-5 border-b border-[#89ADDB] text-sm">
                <div className="flex justify-between text-[#223A5E]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#081224] tabular-nums">
                    KES {total.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[#223A5E]">
                  <span>Transport</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex justify-between text-[#223A5E]">
                  <span>Estimated VAT (16%)</span>
                  <span className="font-semibold text-[#081224] tabular-nums">
                    KES {estimatedVat.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mb-5">
                <span className="text-base font-bold text-[#081224]">
                  Estimated Total
                </span>
                <span className="text-2xl font-bold text-[#081224] font-heading tabular-nums">
                  KES {estimatedTotal.toLocaleString()}
                </span>
              </div>

              <div className="mb-5 flex items-center gap-2 rounded-xl bg-[#2F6B16]/12 border border-[#2F6B16]/30 px-3 py-2.5 text-xs font-semibold text-[#2F6B16]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#2F6B16]" />
                Secure checkout · Instant M-Pesa STK Push
              </div>

              <Button
                className="w-full mb-3"
                size="lg"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate("/products")}
              >
                Continue Shopping
              </Button>

              <button
                onClick={clearCart}
                className="w-full mt-4 text-destructive hover:opacity-80 text-xs font-medium transition"
              >
                Clear Cart
              </button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
