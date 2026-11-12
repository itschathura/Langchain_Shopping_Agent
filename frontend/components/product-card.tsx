"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Leaf, Plus, ShoppingBag } from "lucide-react";

export interface Product {
  id: number;
  name: string;
  description?: string;
  category: string;
  price: number;
  is_organic: boolean;
  stock: number;
  image_url?: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState(
    product.image_url ||
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
  );

  const handleAdd = () => {
    setAdded(true);
    onAddToCart?.(product);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-emerald-200">
      {/* Product Image */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <Image
          src={imgSrc}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() =>
            setImgSrc(
              "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
            )
          }
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_organic && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
              <Leaf className="h-3 w-3" />
              Organic
            </span>
          )}
          <span className="rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            #{product.id}
          </span>
        </div>

        {/* Stock Alert */}
        {product.stock <= 20 && (
          <div className="absolute right-3 top-3">
            <span className="rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              Low Stock
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
          {product.category}
        </div>
        <h3 className="mt-1 line-clamp-1 text-base font-semibold text-slate-800 title-truncate group-hover:text-emerald-700 transition-colors">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
          {product.description || "Fresh natural item carefully sourced for optimal nutrition."}
        </p>

        {/* Price & Add Button */}
        <div className="mt-auto pt-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">Price</span>
            <div className="text-lg font-bold text-slate-900">
              ${product.price.toFixed(2)}
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={added}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-sm transition-all duration-200 ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white active:scale-95"
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

