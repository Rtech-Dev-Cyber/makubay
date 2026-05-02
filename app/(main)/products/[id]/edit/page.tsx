import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { ProductFormComponent } from "@/components/products/product-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const { id } = await params;
  await connectDB();
  const product = await Product.findById(id).lean();

  if (!product) notFound();

  if (product.seller.toString() !== session.mongoId && session.role !== "admin") {
    redirect("/products");
  }

  const safeProduct = JSON.parse(JSON.stringify(product));

  return (
    <div className="container mx-auto px-4 py-8">
      <ProductFormComponent mode="edit" initialData={safeProduct} />
    </div>
  );
}
