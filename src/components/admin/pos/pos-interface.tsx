"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Product, Category, ProductVariant } from "@/lib/types/product";
import { getProducts, getProductVariants } from "@/lib/services/products";
import { createPOSOrder } from "@/lib/actions/pos";
import { CartItem } from "@/lib/store/cart";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { Search, ShoppingCart, Plus, Minus, User, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

import { toast } from "sonner";

interface POSInterfaceProps {
  initialCategories: Category[];
  currentUserId: string;
  mode?: "admin" | "seller";
  sellerId?: string;
}

export function POSInterface({
  initialCategories,
  currentUserId,
  mode = "admin",
  sellerId,
}: POSInterfaceProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Categories scroll
  const categoriesRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: "left" | "right") => {
    if (categoriesRef.current) {
      const scrollAmount = 200;
      categoriesRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "upi">(
    "cash",
  );
  const [isProcessing, setIsProcessing] = useState(false);

  // ----------------------------
  // Products fetch (debounced)
  // ----------------------------
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await getProducts({
          search,
          categorySlug: selectedCategory || undefined,
          limit: 60,
        });
        setProducts(data || []);
      } catch (error) {
        toast.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(fetchProducts, 300);
    return () => clearTimeout(t);
  }, [search, selectedCategory]);

  // ----------------------------
  // Variant Dialog State
  // ----------------------------
  const [selectedProductForVariant, setSelectedProductForVariant] =
    useState<Product | null>(null);
  const [isVariantDialogOpen, setIsVariantDialogOpen] = useState(false);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [availableVariants, setAvailableVariants] = useState<ProductVariant[]>(
    [],
  );
  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, string>
  >({});

  const variantAttributes = useMemo(() => {
    if (!availableVariants.length) return {};
    const attrs: Record<string, Set<string>> = {};

    availableVariants.forEach((v) => {
      Object.entries(v.variant_attributes).forEach(([key, val]) => {
        if (!attrs[key]) attrs[key] = new Set();
        attrs[key].add(val as string);
      });
    });

    return Object.fromEntries(
      Object.entries(attrs).map(([k, v]) => [k, Array.from(v)]),
    );
  }, [availableVariants]);

  const matchingVariant = useMemo(() => {
    if (!availableVariants.length) return null;
    if (Object.keys(selectedAttributes).length === 0) return null;

    return (
      availableVariants.find((v) =>
        Object.entries(selectedAttributes).every(
          ([key, val]) => v.variant_attributes[key] === val,
        ),
      ) || null
    );
  }, [availableVariants, selectedAttributes]);

  // ----------------------------
  // Cart helpers
  // ----------------------------
  const addToCart = async (product: Product) => {
    if (product.has_variants) {
      setSelectedProductForVariant(product);
      setVariantsLoading(true);
      setIsVariantDialogOpen(true);
      setSelectedAttributes({});
      setAvailableVariants([]);

      try {
        const variants = await getProductVariants(product.id);
        setAvailableVariants(variants || []);
      } catch (e) {
        toast.error("Failed to load variants");
        setIsVariantDialogOpen(false);
      } finally {
        setVariantsLoading(false);
      }
      return;
    }

    // Non variant product
    if (product.stock_quantity <= 0) {
      toast.error("Out of stock");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);

      if (existing) {
        if (existing.quantity >= existing.maxStock) {
          toast.error("Max stock reached");
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          price: product.selling_price,
          image: product.images?.[0]?.url,
          quantity: 1,
          maxStock: product.stock_quantity,
        },
      ];
    });
  };

  const addVariantToCart = () => {
    if (!selectedProductForVariant || !matchingVariant) return;

    const product = selectedProductForVariant;
    const variant = matchingVariant;

    if (variant.stock_quantity <= 0) {
      toast.error("Selected variant is out of stock");
      return;
    }

    setCart((prev) => {
      const cartItemId = `${product.id}-${variant.id}`;
      const existing = prev.find((i) => i.id === cartItemId);

      if (existing) {
        if (existing.quantity >= variant.stock_quantity) {
          toast.error("Max stock reached for this variant");
          return prev;
        }
        return prev.map((i) =>
          i.id === cartItemId ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }

      const price = product.selling_price + (variant.price_adjustment || 0);

      const variantName = `${product.name} (${Object.values(
        variant.variant_attributes,
      ).join(" / ")})`;

      return [
        ...prev,
        {
          id: cartItemId,
          productId: product.id,
          variantId: variant.id,
          name: variantName,
          slug: product.slug,
          price,
          image: variant.images?.[0] || product.images?.[0]?.url,
          quantity: 1,
          maxStock: variant.stock_quantity,
        },
      ];
    });

    setIsVariantDialogOpen(false);
    toast.success("Added to cart");
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== itemId) return item;

          const newQty = Math.max(0, item.quantity + delta);
          if (newQty > item.maxStock) {
            toast.error("Max stock reached");
            return item;
          }

          return { ...item, quantity: newQty };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
  };

  // ----------------------------
  // Additional Order Options
  // ----------------------------
  const [orderNotes, setOrderNotes] = useState("")
  const [includePaperBag, setIncludePaperBag] = useState(false)
  const PAPER_BAG_PRICE = 5 // Hardcoded for now, or pass as prop

  // ----------------------------
  // Totals
  // ----------------------------
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const total = subtotal + (includePaperBag ? PAPER_BAG_PRICE : 0);

  // ----------------------------
  // Checkout
  // ----------------------------
  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setIsProcessing(true);

    try {
      const posItems = cart.map(item => ({
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        sku: item.slug, // using slug as sku fallback
        quantity: item.quantity,
        unitPrice: item.price,
        taxRate: 0 // Default tax rate if not available in cart item
      }));

      const result = await createPOSOrder({
        shiftId: "",
        customerId: undefined,
        customerName: customerName || "Walk-in Customer",
        customerPhone,
        items: posItems,
        amountTendered: undefined, // Add logic if needed
        discountAmount: 0,
        paymentMethod, // This works if paymentMethod matches 'cash' | 'card' | 'upi'
        orderNotes,
        paperBagCharges: includePaperBag ? PAPER_BAG_PRICE : 0
      });

      if (result.success && result.orderNumber) {
        toast.success(`Order created! #${result.orderNumber}`);
        clearCart();
        setOrderNotes("");
        setIncludePaperBag(false);
      } else {
        toast.error(result.error || "Failed to create order");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create order");
    } finally {
      setIsProcessing(false);
    }
  };

  // ----------------------------
  // UI
  // ----------------------------
  return (
    <div
      className={cn(
        "w-full max-w-full min-w-0 overflow-x-hidden bg-muted/20",
        "flex flex-col md:flex-row",
        mode === "admin" && "h-[calc(100vh-4rem)] -m-4 md:-m-6 lg:-m-8",
        mode === "seller" && "min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)]",
      )}
    >
      {/* ===================== LEFT (Products) ===================== */}
      <div className="w-full md:w-4/6 min-w-0 flex flex-col border-r bg-background">
        {/* Top Bar */}
        <div className="border-b px-3 md:px-4 py-2 flex flex-col md:flex-row md:items-center gap-3">
          {/* Search */}
          <div className="relative w-full md:w-2/6">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Categories */}
          <div className="w-full md:w-4/6 min-w-0 flex items-center gap-0">
            <button
              className="h-[29px] w-[29px] border flex justify-center items-center"
              onClick={() => scrollCategories("left")}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={categoriesRef}
              className="flex-1 overflow-x-auto hide-scrollbar"
            >
              <div className="flex gap-0 min-w-max px-0">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={cn(
                    "px-3 py-1 rounded-md text-sm border whitespace-nowrap transition-colors",
                    !selectedCategory
                      ? "bg-black text-white border-black"
                      : "bg-white text-black border-border hover:bg-muted",
                  )}
                >
                  All
                </button>

                {initialCategories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={cn(
                        "px-3 py-1 rounded-md text-sm border whitespace-nowrap transition-colors",
                        active
                          ? "bg-black text-white border-black"
                          : "bg-white text-black border-border hover:bg-muted",
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              className="h-[29px] w-[29px] border flex justify-center items-center"
              onClick={() => scrollCategories("right")}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4 hide-scrollbar">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <PackageIcon className="h-12 w-12 mb-2 opacity-50" />
              <p>No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 pb-4">
              {products.map((product) => (
                <button
                  key={product.id}
                  className={cn(
                    "text-left group flex flex-col overflow-hidden rounded-lg border bg-background",
                    "hover:border-primary/50 hover:shadow-md transition-all",
                  )}
                  onClick={() => addToCart(product)}
                >
                  <div className="aspect-4/3 bg-muted relative">
                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <PackageIcon className="h-8 w-8" />
                      </div>
                    )}

                    {/* Out of stock overlay only for non-variant */}
                    {product.stock_quantity <= 0 && !product.has_variants && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <Badge variant="destructive">Out of Stock</Badge>
                      </div>
                    )}

                    {product.has_variants && (
                      <div className="absolute top-2 left-2">
                        <Badge variant="secondary" className="text-[10px]">
                          Variants
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div className="p-2 md:p-3">
                    <h3
                      className="font-medium truncate text-xs md:text-sm"
                      title={product.name}
                    >
                      {product.name}
                    </h3>

                    <div className="flex justify-between items-center mt-1">
                      <span className="font-bold text-sm md:text-base">
                        ₹{product.selling_price}
                      </span>

                      <Badge variant="secondary" className="text-xs">
                        {product.stock_quantity}
                      </Badge>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===================== RIGHT (Cart) ===================== */}
      <div className="w-full md:w-2/6 min-w-0 flex flex-col bg-background border-t md:border-t-0 md:border-l">
        {/* Customer */}
        <div className="p-3 md:p-4 border-b space-y-3">
          <h2 className="font-semibold flex items-center gap-2 text-sm md:text-base">
            <User className="h-4 w-4" /> Customer
          </h2>

          <div className="flex flex-col gap-2">
            <Input
              placeholder="Walk-in Customer (Name)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="h-9 text-sm"
            />

            <div className="flex gap-2">
              <Input
                placeholder="Phone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="h-9 text-sm w-1/2"
              />
              <Input
                placeholder="Email (Optional)"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="h-9 text-sm w-1/2"
              />
            </div>
          </div>
        </div>

        {/* Items Header */}
        <div className="p-2 md:p-3 bg-muted/30 border-b font-medium text-xs text-muted-foreground flex justify-between items-center">
          <span>Items ({cart.length})</span>
          <button
            className="hover:text-destructive"
            onClick={clearCart}
            disabled={cart.length === 0}
          >
            Clear All
          </button>
        </div>

        {/* Cart list */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 p-4">
              <ShoppingCart className="h-8 w-8 mb-2" />
              <p className="text-sm">Cart is empty</p>
            </div>
          ) : (
            <div className="w-full">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-2 md:p-3 flex gap-2 md:gap-3 w-full min-w-0 overflow-hidden items-center justify-between"
                >
                  <div className="flex items-center justify-start gap-3 w-full">
                    {/* Image */}
                    <div className="h-10 w-10 md:h-12 md:w-12 bg-muted rounded overflow-hidden shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          className="w-full h-full object-cover"
                          alt={item.name}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <PackageIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0 max-w-24 text-xs md:text-sm font-medium">
                      <p className="text-xs md:text-sm font-medium truncate">
                        {item.name}
                      </p>
                      <p className="">
                        ₹{item.price} x {item.quantity}
                      </p>
                    </div>
                  </div>

                  {/* Price + qty */}
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        className="h-7 w-7 rounded border border-black flex items-center justify-center hover:bg-muted"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </button>

                      <span className="w-6 text-center text-xs whitespace-nowrap">
                        {item.quantity}
                      </span>

                      <button
                        className="h-7 w-7 rounded border border-black flex items-center justify-center hover:bg-muted"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Totals */}
        <div className="p-3 md:p-4 border-t bg-muted/10 space-y-3 shrink-0">

          {/* Order Notes & Paper Bag */}
          <div className="space-y-2">
            <Input
              placeholder="Order Notes (Optional)"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              className="h-8 text-xs mb-2"
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paperBag"
                className="h-4 w-4 rounded border-gray-300"
                checked={includePaperBag}
                onChange={(e) => setIncludePaperBag(e.target.checked)}
              />
              <label htmlFor="paperBag" className="text-sm font-medium cursor-pointer select-none">
                Add Paper Bag (+₹{PAPER_BAG_PRICE})
              </label>
            </div>
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="whitespace-nowrap">
                ₹{subtotal.toLocaleString()}
              </span>
            </div>

            {includePaperBag && (
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Paper Bag</span>
                <span>₹{PAPER_BAG_PRICE}</span>
              </div>
            )}

            <Separator />


            <div className="flex justify-between font-bold text-base md:text-lg">
              <span>Total</span>
              <span className="whitespace-nowrap">
                ₹{total.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-2">
            {(["cash", "card", "upi"] as const).map((method) => (
              <Button
                key={method}
                variant={paymentMethod === method ? "default" : "outline"}
                size="sm"
                className="capitalize"
                onClick={() => setPaymentMethod(method)}
              >
                {method}
              </Button>
            ))}
          </div>

          <Button
            className="w-full h-11 md:h-12 text-base"
            disabled={cart.length === 0 || isProcessing}
            onClick={handleCheckout}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>Charge ₹{total.toLocaleString()}</>
            )}
          </Button>
        </div>
      </div>

      {/* ===================== Variant Dialog ===================== */}
      <Dialog open={isVariantDialogOpen} onOpenChange={setIsVariantDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedProductForVariant?.name}</DialogTitle>
            <DialogDescription>Select options to add to cart</DialogDescription>
          </DialogHeader>

          {variantsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : availableVariants.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No available variants found.
            </div>
          ) : (
            <div className="space-y-6 py-2">
              {Object.entries(variantAttributes).map(([name, values]) => (
                <div key={name} className="space-y-2">
                  <h4 className="text-sm font-medium capitalize">{name}</h4>

                  <div className="flex flex-wrap gap-2">
                    {values.map((val) => {
                      const isSelected = selectedAttributes[name] === val;

                      return (
                        <Badge
                          key={val}
                          variant={isSelected ? "default" : "outline"}
                          className={cn(
                            "cursor-pointer px-3 py-1 text-xs capitalize transition-all",
                            isSelected
                              ? "ring-2 ring-primary ring-offset-1"
                              : "hover:bg-muted",
                          )}
                          onClick={() =>
                            setSelectedAttributes((prev) => ({
                              ...prev,
                              [name]: val,
                            }))
                          }
                        >
                          {val}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Stock & Price */}
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                <div>
                  {matchingVariant ? (
                    <div className="flex flex-col">
                      <span className="text-lg font-bold whitespace-nowrap">
                        ₹
                        {(selectedProductForVariant?.selling_price || 0) +
                          (matchingVariant.price_adjustment || 0)}
                      </span>

                      <span
                        className={cn(
                          "text-xs font-medium",
                          matchingVariant.stock_quantity > 0
                            ? "text-green-600"
                            : "text-destructive",
                        )}
                      >
                        {matchingVariant.stock_quantity > 0
                          ? `${matchingVariant.stock_quantity} in stock`
                          : "Out of stock"}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground italic">
                      Select options to see price
                    </span>
                  )}
                </div>

                <Button
                  onClick={addVariantToCart}
                  disabled={
                    !matchingVariant || matchingVariant.stock_quantity <= 0
                  }
                >
                  Add to Cart
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PackageIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}
