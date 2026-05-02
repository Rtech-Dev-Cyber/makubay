"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X, Plus } from "lucide-react";

const CATEGORIES = ["Electronics", "Books", "Clothing", "Food", "Furniture", "Sports", "Services", "Other"];

const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, "Price must be a positive number"),
  category: z.string().min(1, "Category is required"),
  condition: z.enum(["new", "used"]),
  stock: z.string().refine((v) => !isNaN(parseInt(v)) && parseInt(v) >= 0, "Stock must be 0 or more"),
});

type ProductForm = z.infer<typeof productSchema>;

interface ProductFormProps {
  initialData?: {
    _id?: string;
    title?: string;
    description?: string;
    price?: number;
    category?: string;
    condition?: "new" | "used";
    images?: string[];
    stock?: number;
  };
  mode: "create" | "edit";
}

export function ProductFormComponent({ initialData, mode }: ProductFormProps) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [newImageUrl, setNewImageUrl] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      price: initialData?.price?.toString() || "",
      category: initialData?.category || "",
      condition: initialData?.condition || "new",
      stock: initialData?.stock?.toString() || "1",
    },
  });

  const selectedCategory = watch("category");
  const selectedCondition = watch("condition");

  const addImage = () => {
    const url = newImageUrl.trim();
    if (!url) return;
    if (!url.startsWith("http")) {
      toast.error("Please enter a valid image URL");
      return;
    }
    setImages((prev) => [...prev, url]);
    setNewImageUrl("");
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProductForm) => {
    try {
      const url = mode === "edit" ? `/api/products/${initialData?._id}` : "/api/products";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, images }),
      });

      const json = await res.json();

      if (!res.ok) {
        toast.error(json.error || "Failed to save product");
        return;
      }

      toast.success(mode === "edit" ? "Product updated!" : "Product listed successfully!");
      router.push(mode === "edit" ? `/products/${initialData?._id}` : "/dashboard/seller");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{mode === "edit" ? "Edit Product" : "List a New Product"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Product Title *</Label>
            <Input id="title" {...register("title")} placeholder="What are you selling?" className={errors.title ? "border-destructive" : ""} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Describe your product in detail..."
              rows={4}
              className={errors.description ? "border-destructive" : ""}
            />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD) *</Label>
              <Input id="price" {...register("price")} type="number" step="0.01" min="0" placeholder="0.00" className={errors.price ? "border-destructive" : ""} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stock">Stock Quantity *</Label>
              <Input id="stock" {...register("stock")} type="number" min="0" placeholder="1" className={errors.stock ? "border-destructive" : ""} />
              {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={selectedCategory} onValueChange={(val) => setValue("category", val)}>
                <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Condition *</Label>
              <div className="flex gap-2">
                {(["new", "used"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setValue("condition", c)}
                    className={`flex-1 py-2 px-3 rounded-lg border-2 text-sm capitalize transition-colors ${selectedCondition === c ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Product Images</Label>
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="Paste image URL (https://...)"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
              />
              <Button type="button" variant="outline" size="icon" onClick={addImage}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {images.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-2">
                {images.map((img, i) => (
                  <div key={i} className="relative group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`Image ${i + 1}`} className="w-16 h-16 object-cover rounded-lg border border-border" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Tip: Upload images to Cloudinary or Imgur and paste the URL here.</p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {mode === "edit" ? "Save Changes" : "List Product"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
