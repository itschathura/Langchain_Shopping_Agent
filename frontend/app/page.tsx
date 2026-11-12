"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Heart,
  Leaf,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";

import { CatalogGrid } from "@/components/catalog-grid";
import { ChatDrawer } from "@/components/chat-drawer";
import { PreferencesModal, UserPreferences } from "@/components/preferences-modal";
import { Product } from "@/components/product-card";

// Fallback curated seed catalog for instant zero-latency preview
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Organic Raw Wildflower Honey",
    description: "100% pure unfiltered raw organic wildflower honey harvested from sustainable apiaries.",
    category: "Honey & Sweeteners",
    price: 14.99,
    is_organic: true,
    stock: 45,
    image_url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Standard Clover Honey",
    description: "Everyday sweet clover honey in an easy-squeeze bear bottle.",
    category: "Honey & Sweeteners",
    price: 6.99,
    is_organic: false,
    stock: 80,
    image_url: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Premium Imported Manuka Honey MGO 400+",
    description: "Authentic New Zealand raw active Manuka honey with powerful natural properties.",
    category: "Honey & Sweeteners",
    price: 35.00,
    is_organic: true,
    stock: 15,
    image_url: "https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Organic Pure Maple Syrup Grade A",
    description: "Rich dark amber 100% pure organic Vermont maple syrup.",
    category: "Honey & Sweeteners",
    price: 12.50,
    is_organic: true,
    stock: 35,
    image_url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    name: "Organic Rolled Oats",
    description: "Gluten-free certified organic whole grain rolled oats for creamy morning oatmeal.",
    category: "Pantry & Grains",
    price: 4.50,
    is_organic: true,
    stock: 100,
    image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 7,
    name: "Standard Quick 1-Minute Oats",
    description: "Fast-cooking fortified rolled oats.",
    category: "Pantry & Grains",
    price: 2.99,
    is_organic: false,
    stock: 120,
    image_url: "https://images.unsplash.com/photo-1517093157656-b9ec91b3ba71?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 8,
    name: "Organic Royal White Quinoa",
    description: "High-protein ancient Andean grain, pre-washed and saponin-free.",
    category: "Pantry & Grains",
    price: 5.99,
    is_organic: true,
    stock: 60,
    image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 11,
    name: "Organic Extra Virgin Cold-Pressed Olive Oil",
    description: "First cold press from single-estate organic Mediterranean olives.",
    category: "Oils & Condiments",
    price: 13.99,
    is_organic: true,
    stock: 40,
    image_url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 14,
    name: "Organic Oat Milk Barista Edition",
    description: "Creamy foamable organic oat milk perfect for artisan coffee and cereal.",
    category: "Dairy & Alternatives",
    price: 4.29,
    is_organic: true,
    stock: 75,
    image_url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 20,
    name: "Gluten-Free Sea Salt Almond Flour Crackers",
    description: "Crispy wholesome snack crackers baked with organic rosemary.",
    category: "Snacks",
    price: 4.79,
    is_organic: false,
    stock: 65,
    image_url: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 21,
    name: "Organic Dark Chocolate 85% Cacao",
    description: "Single-origin fair-trade certified organic dark chocolate bar.",
    category: "Snacks",
    price: 3.89,
    is_organic: true,
    stock: 90,
    image_url: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 28,
    name: "Organic Raw Kombucha Ginger Lemon",
    description: "Naturally effervescent live probiotic fermented green tea.",
    category: "Beverages",
    price: 3.79,
    is_organic: true,
    stock: 55,
    image_url: "https://images.unsplash.com/photo-1559839914-ba2ae647c050?auto=format&fit=crop&w=600&q=80",
  },
];

export default function StorefrontPage() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [cartCount, setCartCount] = useState<number>(0);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active user memory state
  const [activeUserId, setActiveUserId] = useState<number>(1);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    user_id: 1,
    prefers_organic: true,
    max_price_limit: 20.0,
    notes: "Alex prefers organic items under $20 cap.",
  });

  // Fetch products from FastAPI backend
  const loadProducts = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/products?limit=50");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      }
    } catch {
      // Keep fallback catalog if backend isn't running yet
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fetch preferences for the selected user
  const loadUserPreferences = async (uid: number) => {
    try {
      const res = await fetch(`/api/users/${uid}/preferences`);
      if (res.ok) {
        const data = await res.json();
        setUserPreferences(data);
      }
    } catch {
      // Keep state if offline
    }
  };

  useEffect(() => {
    loadProducts();
    loadUserPreferences(activeUserId);
  }, [activeUserId]);

  const handleAddToCart = () => {
    setCartCount((prev) => prev + 1);
  };

  const handleSavePreferences = async (updated: UserPreferences) => {
    try {
      await fetch(`/api/users/${updated.user_id}/preferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      setUserPreferences(updated);
    } catch {
      setUserPreferences(updated);
    }
  };

  const handleSwitchUser = (uid: number) => {
    setActiveUserId(uid);
    if (uid === 1) {
      setUserPreferences({
        user_id: 1,
        prefers_organic: true,
        max_price_limit: 20.0,
        notes: "Alex prefers organic items under $20 cap.",
      });
    } else {
      setUserPreferences({
        user_id: 2,
        prefers_organic: false,
        max_price_limit: 10.0,
        notes: "Bob focuses on budget under $10.",
      });
    }
    loadUserPreferences(uid);
  };

  return (
    <div className="relative min-h-screen bg-slate-50/70 pb-24">
      {/* Top Banner: Free Tier Architecture Info */}
      <div className="bg-slate-900 px-4 py-2 text-center text-[11px] font-medium text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
          <span>
            <strong>100% Free-Tier Architecture:</strong> Google Gemini 1.5 Flash (15 RPM Safe) • Two-Tier Zero-Cost Guardrails • Code Anti-Hallucination DB Verification
          </span>
        </div>
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900">
                Nature<span className="text-emerald-600">Bounty</span>
              </span>
              <span className="ml-2 hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 sm:inline">
                AI Storefront
              </span>
            </div>
          </div>

          {/* User Memory Chip & Controls */}
          <div className="flex items-center gap-2.5">
            {/* Active AI Context Pill */}
            <button
              onClick={() => setIsPreferencesOpen(true)}
              className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/80 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all"
              title="Click to change active AI preferences"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                U{activeUserId}
              </div>
              <span className="hidden sm:inline">
                {activeUserId === 1 ? "Alex (Organic / $20 cap)" : "Bob (Budget $10)"}
              </span>
              <Settings className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {/* Reload Catalog */}
            <button
              onClick={loadProducts}
              disabled={isRefreshing}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 transition-colors"
              title="Refresh catalog from backend"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </button>

            {/* Shopping Cart Button */}
            <button className="relative flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-all active:scale-95">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white animate-in zoom-in">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {/* Hero Section */}
        <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-950 p-6 text-white shadow-lg sm:p-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              LangGraph + Gemini 1.5 Flash Multimodal Agent
            </div>
            <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-4xl">
              Fresh Groceries Curated with AI Intelligence.
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Experience zero-cost guardrail verification, anti-hallucination catalog matching, and instant photo nutrition analysis. Click the assistant on the bottom-right to start chatting!
            </p>

            {/* Highlights */}
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-md">
                🍃 Certified Organic Filter
              </span>
              <span className="rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-md">
                🛡️ Zero-Cost Rule Guardrails
              </span>
              <span className="rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-md">
                📸 Multimodal Photo Lookup
              </span>
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        <CatalogGrid
          products={products}
          onAddToCart={handleAddToCart}
          userBudgetCap={userPreferences.max_price_limit}
        />
      </main>

      {/* Floating AI Shopping Assistant Drawer */}
      <ChatDrawer
        userId={activeUserId}
        userPreferencesSummary={
          userPreferences.prefers_organic
            ? `Organic Preferred • Max $${userPreferences.max_price_limit || 20}`
            : `Conventional OK • Max $${userPreferences.max_price_limit || 10}`
        }
      />

      {/* Preferences Modal */}
      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={userPreferences}
        onSave={handleSavePreferences}
        onSwitchUser={handleSwitchUser}
      />
    </div>
  );
}

