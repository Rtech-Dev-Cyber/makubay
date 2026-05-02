"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart, Star } from "lucide-react";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { mutate } from "swr";

interface Product {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  stock: number;
  seller: { _id: string; name: string; avatar?: string } | string;
}

interface ProductCardProps {
  product: Record<string, unknown>;
}

export function ProductCard({ product }: ProductCardProps) {
  const p = product as unknown as Product;
  const { user, loading } = useAuth();
  const router = useRouter();

  const sellerName =
    typeof p.seller === "object" && p.seller !== null
      ? (p.seller as { name: string }).name
      : "Unknown";

  const mainImage = p.images?.[0];

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login");
      return;
    }

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: p._id, quantity: 1 }),
      });

      if (res.ok) {
        toast.success("Added to cart!");
        mutate("/api/cart");
      } else {
        toast.error("Failed to add to cart");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-200 border-border">
      <Link href={`/products/${p._id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={p.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-4xl">
              📦
            </div>
          )}
          <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
            <Badge
              variant={p.condition === "new" ? "default" : "secondary"}
              className="text-xs capitalize"
            >
              {p.condition}
            </Badge>
          </div>
          {p.stock === 0 && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
              <Badge variant="destructive">Out of Stock</Badge>
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-3">
        <div className="mb-1">
          <Badge variant="outline" className="text-xs mb-1">
            {p.category}
          </Badge>
          <Link href={`/products/${p._id}`}>
            <h3 className="font-medium text-sm leading-tight line-clamp-2 hover:text-primary transition-colors">
              {p.title}
            </h3>
          </Link>
        </div>
        <div className="flex items-center gap-1 mb-2">
          <Star className="w-3 h-3 fill-primary text-primary" />
          <span className="text-xs text-muted-foreground">{sellerName}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-primary text-base">
            ${p.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2 text-xs"
            onClick={handleAddToCart}
            disabled={p.stock === 0}
          >
            <ShoppingCart className="w-3 h-3 mr-1" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
