import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ProductFormComponent } from "@/components/products/product-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "List a Product" };

export default async function NewProductPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  if (session.role !== "seller" && session.role !== "admin") {
    redirect("/profile?upgrade=seller");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <ProductFormComponent mode="create" />
    </div>
  );
}
