"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import { useRouter } from "next/navigation";
import useSWR, { mutate } from "swr";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Edit, Trash2, Package, DollarSign, ShoppingBag, Eye } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Product {
  _id: string;
  title: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  condition: string;
  createdAt: string;
}

export default function SellerDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const userId = user?.mongoId;
  const userRole = user?.role;

  const { data, isLoading } = useSWR(
    userId ? `/api/products?seller=${userId}&limit=50` : null,
    fetcher
  );

  const { data: ordersData } = useSWR(
    !!user ? "/api/orders" : null,
    fetcher
  );

  if (!user && !loading) {
    router.push("/auth/login");
    return null;
  }

  if (userRole === "buyer") {
    router.push("/profile?upgrade=seller");
    return null;
  }

  const products: Product[] = data?.products || [];
  const orders = ordersData?.orders || [];

  const totalRevenue = orders
    .filter((o: { status: string }) => ["paid", "shipped", "delivered"].includes(o.status))
    .reduce((sum: number, o: { totalAmount: number }) => sum + o.totalAmount, 0);

  const handleDelete = async (productId: string) => {
    setDeletingId(productId);
    try {
      const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Product deleted");
        mutate(`/api/products?seller=${userId}&limit=50`);
      } else {
        toast.error("Failed to delete product");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Seller Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your listings and track performance</p>
        </div>
        <Link href="/products/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> List Product
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Listings", value: products.length, icon: Package, color: "text-blue-600" },
          { label: "Active Stock", value: products.filter((p) => p.stock > 0).length, icon: ShoppingBag, color: "text-green-600" },
          { label: "Total Orders", value: orders.length, icon: Eye, color: "text-purple-600" },
          { label: "Revenue (USD)", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-primary" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-0.5">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color} opacity-70`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Products table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Your Listings</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-4">No products listed yet.</p>
              <Link href="/products/new">
                <Button variant="outline"><Plus className="w-4 h-4 mr-1.5" />List your first product</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/30 transition-colors"
                >
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
                    {product.images?.[0] ? (
                      <Image src={product.images[0]} alt={product.title} fill className="object-cover" sizes="48px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{product.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{product.category}</span>
                      <Badge variant="outline" className="text-xs capitalize py-0">{product.condition}</Badge>
                      {product.stock === 0 && <Badge variant="destructive" className="text-xs py-0">Out of stock</Badge>}
                    </div>
                  </div>
                  <div className="text-right shrink-0 mr-2">
                    <p className="font-bold text-primary text-sm">${product.price.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link href={`/products/${product._id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                    <Link href={`/products/${product._id}/edit`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Product</AlertDialogTitle>
                          <AlertDialogDescription>
                            Delete &quot;{product.title}&quot;? This cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(product._id)}
                            className="bg-destructive text-destructive-foreground"
                            disabled={deletingId === product._id}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
