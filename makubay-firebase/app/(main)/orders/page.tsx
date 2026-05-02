"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ArrowRight, ChevronRight } from "lucide-react";
import { format } from "date-fns";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending", variant: "secondary" },
  paid: { label: "Paid", variant: "default" },
  shipped: { label: "Shipped", variant: "outline" },
  delivered: { label: "Delivered", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

interface OrderItem {
  product: { _id: string; title: string; images: string[] } | null;
  quantity: number;
  priceAtTime: number;
  title: string;
  image?: string;
}

interface Order {
  _id: string;
  status: string;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
  shippingAddress: {
    city: string;
    country: string;
  };
}

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { data, isLoading } = useSWR(
    !!user ? "/api/orders" : null,
    fetcher
  );

  if (!user && !loading) {
    router.push("/auth/login");
    return null;
  }

  const orders: Order[] = data?.orders || [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Package className="w-6 h-6" /> My Orders
      </h1>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">Start shopping to place your first order.</p>
          <Link href="/products">
            <Button>Browse Products <ArrowRight className="ml-2 w-4 h-4" /></Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const previewImage = order.items[0]?.image || (order.items[0]?.product as { images?: string[] })?.images?.[0];

            return (
              <Card key={order._id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(order.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                      <CardTitle className="text-sm font-mono text-muted-foreground">
                        #{order._id.slice(-8).toUpperCase()}
                      </CardTitle>
                    </div>
                    <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="flex items-center gap-3">
                    {previewImage ? (
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                        <Image
                          src={previewImage}
                          alt={order.items[0]?.title || "Product"}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center shrink-0 text-xl">📦</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">
                        {order.items[0]?.title}
                        {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items.length} item{order.items.length !== 1 ? "s" : ""} •{" "}
                        {order.shippingAddress?.city}, {order.shippingAddress?.country}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-primary">${order.totalAmount.toFixed(2)}</p>
                      <Link href={`/orders/${order._id}`}>
                        <Button variant="ghost" size="sm" className="h-6 text-xs mt-1">
                          Details <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
