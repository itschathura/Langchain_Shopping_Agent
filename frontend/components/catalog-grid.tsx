"use client";

import React, { useMemo, useState } from "react";
import { Filter, Leaf, Search, X } from "lucide-react";
import { Product, ProductCard } from "./product-card";

interface CatalogGridProps {
  products: Product[];
  onAddToCart?: (product: Product) => void;
  userBudgetCap?: number | null;
}

const CATEGORIES = [
  "All",
  "Honey & Sweeteners",
  "Pantry & Grains",
  "Dairy & Alternatives",
  "Snacks",
  "Oils & Condiments",
  "Beverages",
  "Produce",
];

export function CatalogGrid({ products, onAddToCart, userBudgetCap }: CatalogGridProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [organicOnly, setOrganicOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState<number>(userBudgetCap ?? 50);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      // Category filter
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      // Organic filter
      if (organicOnly && !item.is_organic) {
        return false;
      }
      // Price cap filter
      if (item.price > maxPrice) {
        return false;
      }
      // Keyword search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = (item.description || "").toLowerCase().includes(q);
        const matchesCat = item.category.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) {
          return false;
        }
      }
      return true;
    });
  }, [products, selectedCategory, organicOnly, maxPrice, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setOrganicOnly(false);
    setSearchQuery("");
    setMaxPrice(50);
  };

  return (
    <section className="w-full">
      {/* Controls Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by keyword (honey, oats, almond milk, gluten-free)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Organic Switch */}
            <button
              onClick={() => setOrganicOnly(!organicOnly)}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                organicOnly
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              Organic Only
            </button>

            {/* Price Cap Slider Indicator */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
              <span className="font-medium text-slate-600">Max: ${maxPrice}</span>
              <input
                type="range"
                min="3"
                max="50"
                step="1"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer accent-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 text-xs font-semibold text-slate-400">Department:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{filteredProducts.length}</strong> of {products.length} products
        </span>
        {(selectedCategory !== "All" || organicOnly || searchQuery || maxPrice < 50) && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 hover:underline"
          >
            <Filter className="h-3 w-3" />
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-800">No matching groceries found</h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Try adjusting your budget limit, search terms, or clearing organic filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Clear Filters
          </button>
        </div>
      )}
    </section>
  );
}

