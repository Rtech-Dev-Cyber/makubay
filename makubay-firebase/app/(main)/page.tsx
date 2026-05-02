import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/products/product-card";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { ArrowRight, ShieldCheck, Truck, CreditCard, Star } from "lucide-react";

const CATEGORIES = [
  { name: "Electronics", emoji: "💻", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { name: "Books", emoji: "📚", color: "bg-green-50 text-green-700 border-green-200" },
  { name: "Clothing", emoji: "👕", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { name: "Food", emoji: "🍎", color: "bg-red-50 text-red-700 border-red-200" },
  { name: "Furniture", emoji: "🪑", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { name: "Sports", emoji: "⚽", color: "bg-teal-50 text-teal-700 border-teal-200" },
  { name: "Services", emoji: "🛠️", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { name: "Other", emoji: "📦", color: "bg-gray-50 text-gray-700 border-gray-200" },
];

async function getFeaturedProducts() {
  if (!process.env.MONGODB_URI) return [];
  try {
    await connectDB();
    const products = await Product.find({ stock: { $gt: 0 } })
      .populate("seller", "name avatar")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    return JSON.parse(JSON.stringify(products));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/30 py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-4 text-sm">
            Uganda&apos;s Campus Marketplace
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6 text-balance">
            Buy &amp; Sell on<br />
            <span className="text-primary">MakuBay</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
            The trusted marketplace for Makerere University students and the broader Uganda community. Find great deals or start selling today.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products">
              <Button size="lg" className="w-full sm:w-auto">
                Browse Products <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Start Selling
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 mt-10 flex-wrap">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Secure Payments
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Star className="w-4 h-4 text-primary" />
              Trusted Sellers
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Truck className="w-4 h-4 text-primary" />
              Fast Delivery
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CreditCard className="w-4 h-4 text-primary" />
              Easy Checkout
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Shop by Category</h2>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              View all <ArrowRight className="ml-1 w-3 h-3" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${cat.name}`}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center hover:shadow-md transition-shadow ${cat.color}`}
            >
              <span className="text-2xl">{cat.emoji}</span>
              <span className="text-xs font-medium">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Latest Listings</h2>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              See all <ArrowRight className="ml-1 w-3 h-3" />
            </Button>
          </Link>
        </div>
        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product: Record<string, unknown>) => (
              <ProductCard key={product._id as string} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No products yet. Be the first to list something!</p>
            <Link href="/auth/register" className="mt-4 inline-block">
              <Button>Start Selling</Button>
            </Link>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary/5 border-y border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 text-balance">
            Ready to start selling?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
            Join thousands of sellers on MakuBay. List your first product for free and reach buyers across Uganda.
          </p>
          <Link href="/auth/register">
            <Button size="lg">
              Create Your Account <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
