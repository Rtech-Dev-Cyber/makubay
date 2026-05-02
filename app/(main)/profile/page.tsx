"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/firebase-auth-provider";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR, { mutate } from "swr";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, User, MapPin, ShoppingBag } from "lucide-react";
import { Suspense } from "react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  avatar: z.string().optional(),
});

const addressSchema = z.object({
  street: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  postalCode: z.string().min(3),
});

type ProfileForm = z.infer<typeof profileSchema>;
type AddressForm = z.infer<typeof addressSchema>;

function ProfileContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsUpgrade = searchParams.get("upgrade") === "seller";

  const { data: profileData, isLoading } = useSWR(
    !!user ? "/api/user/profile" : null,
    fetcher
  );

  const user = profileData?.user;

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  const {
    register: regAddress,
    handleSubmit: handleAddressSubmit,
    formState: { errors: addressErrors, isSubmitting: addressSubmitting },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: "Uganda" },
  });

  useEffect(() => {
    if (user) {
      resetProfile({ name: user.name, email: user.email, avatar: user.avatar || "" });
    }
  }, [user, resetProfile]);

  if (!user && !loading) {
    router.push("/auth/login");
    return null;
  }

  const userRole = user?.role;

  const onUpdateProfile = async (data: ProfileForm) => {
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success("Profile updated");
        mutate("/api/user/profile");
        await update({ name: data.name, image: data.avatar });
      } else {
        toast.error("Failed to update profile");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const onBecomeSeller = async () => {
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "seller" }),
      });
      if (res.ok) {
        toast.success("You are now a seller! You can list products.");
        mutate("/api/user/profile");
        await update({ role: "seller" });
        router.push("/products/new");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const onAddAddress = async (data: AddressForm) => {
    if (!user) return;
    try {
      const addresses = [...(user.addresses || []), data];
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addresses }),
      });
      if (res.ok) {
        toast.success("Address added");
        mutate("/api/user/profile");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const removeAddress = async (index: number) => {
    if (!user) return;
    const addresses = user.addresses.filter((_: unknown, i: number) => i !== index);
    const res = await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addresses }),
    });
    if (res.ok) {
      toast.success("Address removed");
      mutate("/api/user/profile");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-64 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-6">
        <Avatar className="w-16 h-16">
          <AvatarImage src={user?.avatar || user?.image || ""} alt={user?.name} />
          <AvatarFallback className="text-xl bg-primary/10 text-primary">
            {user?.name?.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-bold">{user?.name}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <Badge variant="secondary" className="mt-1 capitalize">{userRole}</Badge>
        </div>
      </div>

      {/* Seller upgrade banner */}
      {(userRole === "buyer" || wantsUpgrade) && (
        <Card className="mb-5 border-primary/30 bg-primary/5">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">Want to sell on MakuBay?</p>
                <p className="text-xs text-muted-foreground">Upgrade your account to start listing products.</p>
              </div>
              <Button size="sm" onClick={onBecomeSeller}>
                <ShoppingBag className="w-3.5 h-3.5 mr-1.5" /> Become a Seller
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="profile">
        <TabsList className="grid grid-cols-2 mb-5">
          <TabsTrigger value="profile"><User className="w-3.5 h-3.5 mr-1.5" />Profile</TabsTrigger>
          <TabsTrigger value="addresses"><MapPin className="w-3.5 h-3.5 mr-1.5" />Addresses</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal Information</CardTitle>
              <CardDescription>Update your name, email and avatar.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input {...regProfile("name")} className={profileErrors.name ? "border-destructive" : ""} />
                  {profileErrors.name && <p className="text-xs text-destructive">{profileErrors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input {...regProfile("email")} type="email" className={profileErrors.email ? "border-destructive" : ""} />
                  {profileErrors.email && <p className="text-xs text-destructive">{profileErrors.email.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Avatar URL</Label>
                  <Input {...regProfile("avatar")} placeholder="https://example.com/avatar.jpg" />
                </div>
                <Button type="submit" disabled={profileSubmitting}>
                  {profileSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Shipping Addresses</CardTitle>
              <CardDescription>Manage your saved delivery addresses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user?.addresses?.length > 0 ? (
                <div className="space-y-3">
                  {user.addresses.map((addr: { street: string; city: string; state: string; country: string; postalCode: string }, i: number) => (
                    <div key={i} className="flex items-start justify-between bg-accent/40 rounded-lg p-3">
                      <div className="text-sm">
                        <p>{addr.street}</p>
                        <p className="text-muted-foreground">{addr.city}, {addr.state} {addr.postalCode}</p>
                        <p className="text-muted-foreground">{addr.country}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive text-xs h-7"
                        onClick={() => removeAddress(i)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Separator />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No addresses saved yet.</p>
              )}

              <div>
                <p className="text-sm font-medium mb-3">Add New Address</p>
                <form onSubmit={handleAddressSubmit(onAddAddress)} className="space-y-3">
                  <Input {...regAddress("street")} placeholder="Street Address" className={`h-8 text-sm ${addressErrors.street ? "border-destructive" : ""}`} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input {...regAddress("city")} placeholder="City" className="h-8 text-sm" />
                    <Input {...regAddress("state")} placeholder="State/Region" className="h-8 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input {...regAddress("country")} placeholder="Country" className="h-8 text-sm" />
                    <Input {...regAddress("postalCode")} placeholder="Postal Code" className="h-8 text-sm" />
                  </div>
                  <Button type="submit" size="sm" disabled={addressSubmitting}>
                    {addressSubmitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                    Add Address
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileContent />
    </Suspense>
  );
}
