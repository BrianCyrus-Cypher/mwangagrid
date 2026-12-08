import React, { createContext, useContext, useState, useEffect } from "react";
import { getProductImage, isBlockedOrLegacyImageUrl } from "@/lib/productImages";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category?: string;
  itemType?: "product" | "service";
}

function sanitizeCartImage(item: Omit<CartItem, "quantity">): string {
  if (item.image && !isBlockedOrLegacyImageUrl(item.image)) {
    return item.image;
  }
  return getProductImage({
    id: item.id,
    name: item.name,
    category: item.category,
    image: item.image,
  });
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load cart from localStorage on mount and sanitize any stale legacy image URLs
  useEffect(() => {
    const savedCart = localStorage.getItem("mwanga-cart");
    if (savedCart) {
      try {
        const parsed: CartItem[] = JSON.parse(savedCart);
        let changed = false;
        const sanitized = parsed
          .filter(item => item.id !== 999)
          .map(item => {
            const safeImage = sanitizeCartImage(item);
            if (safeImage !== item.image) changed = true;
            return { ...item, image: safeImage };
          });
        setItems(sanitized);
        if (sanitized.length !== parsed.length || changed) {
          localStorage.setItem("mwanga-cart", JSON.stringify(sanitized));
        }
      } catch (e) {
        console.error("Failed to load cart:", e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("mwanga-cart", JSON.stringify(items));
  }, [items]);

  const addItem = (item: Omit<CartItem, "quantity">) => {
    const safeItem = { ...item, image: sanitizeCartImage(item) };
    setItems(prevItems => {
      const existingItem = prevItems.find(i => i.id === safeItem.id);
      if (existingItem) {
        return prevItems.map(i =>
          i.id === safeItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...safeItem, quantity: 1 }];
    });
  };

  const removeItem = (id: number) => {
    setItems(prevItems => prevItems.filter(i => i.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems(prevItems =>
      prevItems.map(i => (i.id === id ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
