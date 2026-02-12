"use client";

import { useState, useMemo } from "react";
import { Product, ProductVariant } from "@/lib/types/product";
import { ProductGallery } from "@/components/products/product-gallery";
import { VariantSelector } from "@/components/products/variant-selector";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShoppingBag, Check } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";

interface ProductDetailClientProps {
  product: Product;
  allProducts: Product[];
  userId?: string;
  wishlistIds?: string[];
}

export function ProductDetailClient({ product, allProducts, userId, wishlistIds = [] }: ProductDetailClientProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null,
  );
  const addItem = useCartStore((state) => state.addItem);
  const [isSuccess, setIsSuccess] = useState(false);

  // Size guide
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const openSizeGuide = () => setIsSizeGuideOpen(true);
  const closeSizeGuide = () => setIsSizeGuideOpen(false);

  const imagesToShow = useMemo(() => {
    if (!product.images) return [];

    // If user selected a variant -> show ONLY that variant images
    if (selectedVariant?.id) {
      return product.images
        .filter((img: any) => img.variant_id === selectedVariant.id)
        .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
    }

    // If no variant selected -> show ONLY product-level images
    return product.images
      .filter((img: any) => !img.variant_id)
      .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
  }, [product.images, selectedVariant?.id]);

  // --- DO NOT TOUCH: add to cart logic (your original logic) ---
  const handleAddToCart = async () => {
    if (product.has_variants && !selectedVariant) return;

    // Add to local store (optimistic)
    addItem(product, selectedVariant);
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 2000);

    // Sync with backend
    try {
      const { addToCart } = await import("@/lib/services/cart");
      await addToCart(product.id, selectedVariant?.id || null, 1);
    } catch (error) {
      console.error("Failed to add to backend cart:", error);
    }
  };

  return (
    <main>
      {/* Full height 2-column layout (Represent style) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 lg:gap-0 min-h-[91vh]">
        {/* LEFT: Sticky image gallery (50%) */}
        <div className="relative lg:min-h-[91vh]">
          <div className="lg:sticky lg:top-14 h-[91vh]">
            <ProductGallery
              images={imagesToShow}
              className="h-full"
              imageClassName="object-contain"
            />
          </div>
        </div>

        {/* RIGHT: Product meta (50%) */}
        <div className="mt-14 relative min-h-[91vh]">
          <div className="px-6 md:px-10 lg:px-14 max-w-180">
            {/* Title + Price */}
            <div className="space-y-3">
              <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">
                {product.name}
              </h1>

              <div className="flex items-end gap-4">
                <p className="text-2xl md:text-3xl font-bold">
                  ₹
                  {(selectedVariant
                    ? (selectedVariant.selling_price ?? product.selling_price)
                    : product.selling_price
                  ).toLocaleString("en-IN")}
                </p>

                {(selectedVariant
                  ? (selectedVariant.base_price ?? product.base_price)
                  : product.base_price) >
                  (selectedVariant
                    ? (selectedVariant.selling_price ?? product.selling_price)
                    : product.selling_price) && (
                    <p className="text-lg text-muted-foreground line-through decoration-1">
                      ₹
                      {(selectedVariant
                        ? (selectedVariant.base_price ?? product.base_price)
                        : product.base_price
                      ).toLocaleString("en-IN")}
                    </p>
                  )}
              </div>
            </div>

            <Separator className="my-8" />

            {/* Variant selector */}
            {product.has_variants && product.variants && (
              <div className="space-y-4">
                {/* Button + Size Guide Panel (anchored under button) */}
                <div className="relative flex items-center justify-end">
                  <button
                    type="button"
                    onClick={openSizeGuide}
                    className="text-sm font-medium text-muted-foreground absolute right-0 top-20 mt-3 z-50
                     underline underline-offset-4 hover:text-foreground transition-colors whitespace-nowrap"
                  >
                    Size & Fit Guide
                  </button>

                  {/* SIZE GUIDE PANEL */}
                  <div
                    className={cn(
                      "absolute right-0 top-full mt-3 z-50",
                      "w-[640px] h-96",
                      "bg-white border shadow-xl",
                      "transition-all duration-300 ease-out origin-top",
                      isSizeGuideOpen
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 -translate-y-2 pointer-events-none",
                    )}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b">
                      <p className="text-sm font-medium text-muted-foreground">
                        Size Guide
                      </p>

                      <button
                        type="button"
                        onClick={closeSizeGuide}
                        className="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-black transition-colors"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Content */}
                    <div className="h-[60vh] overflow-auto">
                      <img
                        src="/size-guide.png"
                        alt="Size Guide"
                        className="w-full h-auto block"
                      />
                    </div>

                    {/* Bottom bar */}
                    <div className="border-t">
                      <button
                        type="button"
                        onClick={closeSizeGuide}
                        className="w-full h-14 bg-black text-white uppercase tracking-widest font-bold text-xs"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>

                {/* Actual Variant Selector */}
                <VariantSelector
                  variants={product.variants}
                  onVariantChange={setSelectedVariant}
                />
              </div>
            )}

            {/* Stock status */}
            <div className="space-y-1 mt-6">
              {selectedVariant ? (
                selectedVariant.stock_quantity > 0 ? (
                  <p
                    className={cn(
                      "text-sm font-medium",
                      selectedVariant.stock_quantity <=
                        (product.low_stock_threshold || 5)
                        ? "text-orange-600"
                        : "text-green-600",
                    )}
                  >
                    {selectedVariant.stock_quantity <=
                      (product.low_stock_threshold || 5)
                      ? `Only ${selectedVariant.stock_quantity} left in stock - order soon`
                      : `In Stock (${selectedVariant.stock_quantity} available)`}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-destructive">
                    Out of Stock
                  </p>
                )
              ) : !product.has_variants ? (
                product.stock_quantity > 0 ? (
                  <p
                    className={cn(
                      "text-sm font-medium",
                      product.stock_quantity <= (product.low_stock_threshold || 5)
                        ? "text-orange-600"
                        : "text-green-600",
                    )}
                  >
                    {product.stock_quantity <= (product.low_stock_threshold || 5)
                      ? `Only ${product.stock_quantity} left in stock - order soon`
                      : `In Stock (${product.stock_quantity} available)`}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-destructive">
                    Out of Stock
                  </p>
                )
              ) : null}
            </div>

            {/* Add to cart */}
            <div className="mt-8">
              <Button
                size="lg"
                className={cn(
                  "w-full uppercase tracking-wider font-bold h-14 transition-all rounded-none",
                  isSuccess && "bg-green-600 hover:bg-green-700",
                )}
                onClick={handleAddToCart}
                disabled={
                  (product.has_variants && !selectedVariant) ||
                  selectedVariant?.stock_quantity === 0 ||
                  (!product.has_variants && product.stock_quantity === 0) ||
                  isSuccess
                }
              >
                {isSuccess ? (
                  <Check className="mr-2 h-4 w-4" />
                ) : (
                  <ShoppingBag className="mr-2 h-4 w-4" />
                )}
                {isSuccess
                  ? "Added to Cart"
                  : product.has_variants && !selectedVariant
                    ? "Select Options"
                    : "Add to Cart"}
              </Button>
            </div>

            {/* Info blocks */}
            <div className="mt-10 space-y-10">
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wide">
                  Description
                </h3>
                <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                  <MarkdownRenderer
                    content={
                      product.long_description || product.short_description || ""
                    }
                  />
                </div>
              </div>
            </div>

            <div className="h-10" />
          </div>
        </div>
      </section>
      <section className="flex justify-center py-8">
        <h2 className="text-2xl font-normal tracking-wider uppercase">
          You may also like
        </h2>
      </section>

      <section className="px-6 md:px-10 lg:px-14 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {buildRelatedProducts({
            currentProductId: product.id,
            currentCategoryId: product.category_id ?? null,
            allProducts: allProducts,
            limit: 4,
          }).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              userId={userId}
              isInWishlist={wishlistIds.includes(p.id)}
            />
          ))}
        </div>
      </section>

    </main>
  );
}


function buildRelatedProducts({
  currentProductId,
  currentCategoryId,
  allProducts,
  limit = 4,
}: {
  currentProductId: string
  currentCategoryId: string | null
  allProducts: Product[]
  limit?: number
}) {
  const result: any[] = []
  const added = new Set<string>()

  const push = (p: any) => {
    if (!p?.id) return
    if (p.id === currentProductId) return
    if (added.has(p.id)) return
    result.push(p)
    added.add(p.id)
  }

  // 1) Best sellers in same category
  const bestSameCategory = allProducts
    .filter((p) => p.category_id === currentCategoryId)
    .filter((p) => p.is_best_seller === true)
    .sort((a, b) => (b.sold_count ?? 0) - (a.sold_count ?? 0))

  bestSameCategory.forEach(push)

  // 2) Same category (any)
  if (result.length < limit) {
    const sameCategory = allProducts
      .filter((p) => p.category_id === currentCategoryId)
      .sort((a, b) => (b.created_at ? new Date(b.created_at).getTime() : 0) - (a.created_at ? new Date(a.created_at).getTime() : 0))

    sameCategory.forEach(push)
  }

  // 3) Global best sellers
  if (result.length < limit) {
    const globalBest = allProducts
      .filter((p) => p.is_best_seller === true)
      .sort((a, b) => (b.sold_count ?? 0) - (a.sold_count ?? 0))

    globalBest.forEach(push)
  }

  return result.slice(0, limit)
}
