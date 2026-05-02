"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import { useRouter } from "next/navigation";
import useSWR, { mutate } from "swr";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { Users, Package, ShoppingCart, DollarSign, Trash2, Shield, Settings } from "lucide-react";
import { format } from "date-fns";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  createdAt: string;
}

interface AdminProduct {
  _id: string;
  title: string;
  price: number;
  stock: number;
  category: string;
  seller: { name: string } | string;
}

interface RecentOrder {
  _id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);

  const userRole = user?.role;

  const { data: statsData, isLoading: statsLoading } = useSWR(
    userRole === "admin" ? "/api/admin/stats" : null,
    fetcher
  );

  const { data: usersData, isLoading: usersLoading } = useSWR(
    userRole === "admin" ? "/api/admin/users?limit=50" : null,
    fetcher
  );

  const { data: productsData, isLoading: productsLoading } = useSWR(
    userRole === "admin" ? "/api/products?limit=50" : null,
    fetcher
  );

  if (!user && !loading) {
    router.push("/auth/login");
    return null;
  }

  if (!!user && userRole !== "admin") {
    router.push("/");
    return null;
  }

  const stats = statsData || {};
  const users: AdminUser[] = usersData?.users || [];
  const products: AdminProduct[] = productsData?.products || [];
  const recentOrders: RecentOrder[] = stats.recentOrders || [];

  const ordersByStatusChart = (stats.ordersByStatus || []).map((s: { _id: string; count: number }) => ({
    status: s._id,
    count: s.count,
  }));

  const handleDeleteUser = async (userId: string) => {
    const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("User deleted");
      mutate("/api/admin/users?limit=50");
    } else {
      toast.error("Failed to delete user");
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    setUpdatingUser(userId);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      toast.success("User role updated");
      mutate("/api/admin/users?limit=50");
    } else {
      toast.error("Failed to update role");
    }
    setUpdatingUser(null);
  };

  const handleDeleteProduct = async (productId: string) => {
    const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Product deleted");
      mutate("/api/products?limit=50");
    } else {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Platform management and analytics</p>
        </div>
      </div>

      {/* Stats overview */}
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Users", value: stats.totalUsers || 0, icon: Users, color: "text-blue-600" },
            { label: "Total Products", value: stats.totalProducts || 0, icon: Package, color: "text-green-600" },
            { label: "Total Orders", value: stats.totalOrders || 0, icon: ShoppingCart, color: "text-purple-600" },
            { label: "Total Revenue", value: `$${(stats.revenue || 0).toFixed(2)}`, icon: DollarSign, color: "text-primary" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-2xl font-bold mt-0.5">{s.value}</p>
                  </div>
                  <s.icon className={`w-8 h-8 ${s.color} opacity-70`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts + Recent Orders */}
      <div className="grid md:grid-cols-2 gap-5 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersByStatusChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={ordersByStatusChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="status" className="text-xs" tick={{ fontSize: 11 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-2.5">
                {recentOrders.slice(0, 5).map((order) => (
                  <div key={order._id} className="flex items-center justify-between text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{order.user?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(order.createdAt), "MMM d, h:mm a")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="capitalize text-xs">{order.status}</Badge>
                      <span className="font-bold text-primary">${order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Management tabs */}
      <Tabs defaultValue="users">
        <TabsList className="mb-4">
          <TabsTrigger value="users"><Users className="w-3.5 h-3.5 mr-1.5" />Users ({users.length})</TabsTrigger>
          <TabsTrigger value="products"><Package className="w-3.5 h-3.5 mr-1.5" />Products ({products.length})</TabsTrigger>
        </TabsList>

        {/* Users tab */}
        <TabsContent value="users">
          <Card>
            <CardContent className="pt-4">
              {usersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {users.map((user) => (
                    <div key={user._id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/20">
                      <Avatar className="w-8 h-8 shrink-0">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {user.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <Select
                        value={user.role}
                        onValueChange={(val) => handleUpdateUserRole(user._id, val)}
                        disabled={updatingUser === user._id}
                      >
                        <SelectTrigger className="w-24 h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="buyer">Buyer</SelectItem>
                          <SelectItem value="seller">Seller</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive shrink-0">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete User</AlertDialogTitle>
                            <AlertDialogDescription>
                              Delete &quot;{user.name}&quot;? This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteUser(user._id)}
                              className="bg-destructive text-destructive-foreground"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products tab */}
        <TabsContent value="products">
          <Card>
            <CardContent className="pt-4">
              {productsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {products.map((product) => (
                    <div key={product._id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/20">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.category} •{" "}
                          {typeof product.seller === "object" ? product.seller?.name : "Unknown"}
                          {" "} • Stock: {product.stock}
                        </p>
                      </div>
                      <span className="font-bold text-primary text-sm shrink-0">${product.price.toFixed(2)}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link href={`/products/${product._id}`}>
                          <Button variant="ghost" size="sm" className="h-7 text-xs">View</Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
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
                                onClick={() => handleDeleteProduct(product._id)}
                                className="bg-destructive text-destructive-foreground"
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
