"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import useSWR, { mutate } from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Package, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const shippingSchema = z.object({
  street: z.string().min(3, "Street address required"),
  city: z.string().min(2, "City required"),
  state: z.string().min(2, "State/Region required"),
  country: z.string().min(2, "Country required"),
  postalCode: z.string().min(3, "Postal code required"),
});

type ShippingForm = z.infer<typeof shippingSchema>;

interface CartItem {
  product: {
    _id: string;
    title: string;
    price: number;
    images: string[];
    stock: number;
  };
  quantity: number;
}

export default function CartPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [checkingOut, setCheckingOut] = useState(false);

  const { data, isLoading } = useSWR(
    !!user ? "/api/cart" : null,
    fetcher
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingForm>({
    resolver: zodResolver(shippingSchema),
    defaultValues: { country: "Uganda" },
  });

  if (!user && !loading) {
    router.push("/auth/login");
    return null;
  }

  const items: CartItem[] = data?.cart?.items || [];
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (res.ok) mutate("/api/cart");
      else toast.error("Failed to update cart");
    } catch {
      toast.error("Something went wrong");
    }
  };

  const removeItem = async (productId: string) => {
    try {
      const res = await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
      if (res.ok) {
        mutate("/api/cart");
        toast.success("Item removed");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const onCheckout = async (shippingAddress: ShippingForm) => {
    if (items.length === 0) return;
    setCheckingOut(true);
    try {
      const checkoutItems = items.map((item) => ({
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.images?.[0],
      }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: checkoutItems, shippingAddress }),
      });

      const json = await res.json();

      if (res.ok && json.url) {
        window.location.href = json.url;
      } else {
        toast.error(json.error || "Checkout failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <ShoppingCart className="w-6 h-6" /> Shopping Cart
      </h1>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Start shopping to add items to your cart.</p>
          <Link href="/products">
            <Button>Browse Products <ArrowRight className="ml-2 w-4 h-4" /></Button>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="md:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.product._id} className="flex gap-4 bg-card border border-border rounded-xl p-4">
                <Link href={`/products/${item.product._id}`} className="shrink-0">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted">
                    {item.product.images?.[0] ? (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.title}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">📦</div>
                    )}
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product._id}`}>
                    <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                      {item.product.title}
                    </h3>
                  </Link>
                  <p className="text-primary font-bold mt-1">${item.product.price.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">
                    Subtotal: ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    onClick={() => removeItem(item.product._id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="flex items-center border border-border rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary + checkout */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => (
                  <div key={item.product._id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">
                      {item.product.title} ×{item.quantity}
                    </span>
                    <span className="font-medium shrink-0">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Shipping address form */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Shipping Address</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onCheckout)} className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Street Address</Label>
                    <Input {...register("street")} placeholder="123 Makerere Road" className={`h-8 text-sm ${errors.street ? "border-destructive" : ""}`} />
                    {errors.street && <p className="text-xs text-destructive">{errors.street.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">City</Label>
                      <Input {...register("city")} placeholder="Kampala" className={`h-8 text-sm ${errors.city ? "border-destructive" : ""}`} />
                      {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">State/Region</Label>
                      <Input {...register("state")} placeholder="Central" className={`h-8 text-sm ${errors.state ? "border-destructive" : ""}`} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Country</Label>
                      <Input {...register("country")} placeholder="Uganda" className={`h-8 text-sm ${errors.country ? "border-destructive" : ""}`} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Postal Code</Label>
                      <Input {...register("postalCode")} placeholder="00256" className={`h-8 text-sm ${errors.postalCode ? "border-destructive" : ""}`} />
                    </div>
                  </div>

                  <Button type="submit" className="w-full mt-2" disabled={checkingOut}>
                    {checkingOut ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4 mr-2" />
                    )}
                    {checkingOut ? "Redirecting..." : "Proceed to Payment"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
