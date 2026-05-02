"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Suspense } from "react";

const CATEGORIES = ["Electronics", "Books", "Clothing", "Food", "Furniture", "Sports", "Services", "Other"];
const CONDITIONS = ["new", "used"];

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    params.set("page", page.toString());
    params.set("limit", "12");
    return params.toString();
  };

  const { data, isLoading } = useSWR(`/api/products?${buildQuery()}`, fetcher, {
    keepPreviousData: true,
  });

  useEffect(() => {
    setPage(1);
  }, [search, category, condition, minPrice, maxPrice]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  const hasFilters = search || category || condition || minPrice || maxPrice;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters sidebar */}
        <aside className={`md:w-56 shrink-0 ${filtersOpen ? "block" : "hidden md:block"}`}>
          <div className="bg-card border border-border rounded-xl p-4 space-y-5 sticky top-20">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Filters</h3>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 text-xs text-destructive hover:text-destructive">
                  Clear all
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Category</Label>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => setCategory("")}
                  className={`text-left text-sm px-2 py-1 rounded-md transition-colors ${!category ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent"}`}
                >
                  All Categories
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(category === cat ? "" : cat)}
                    className={`text-left text-sm px-2 py-1 rounded-md transition-colors ${category === cat ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Condition</Label>
              <div className="flex gap-2">
                {CONDITIONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCondition(condition === c ? "" : c)}
                    className={`flex-1 text-sm py-1.5 px-2 rounded-lg border capitalize transition-colors ${condition === c ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Price Range ($)</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="h-8 text-sm"
                />
                <span className="text-muted-foreground text-sm">–</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search + filter bar */}
          <div className="flex gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              className="md:hidden shrink-0"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              {filtersOpen ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
            </Button>
          </div>

          {/* Active filters */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mb-4">
              {search && <Badge variant="secondary" className="gap-1">{search}<button onClick={() => setSearch("")}><X className="w-3 h-3" /></button></Badge>}
              {category && <Badge variant="secondary" className="gap-1">{category}<button onClick={() => setCategory("")}><X className="w-3 h-3" /></button></Badge>}
              {condition && <Badge variant="secondary" className="gap-1 capitalize">{condition}<button onClick={() => setCondition("")}><X className="w-3 h-3" /></button></Badge>}
              {(minPrice || maxPrice) && <Badge variant="secondary" className="gap-1">${minPrice || 0} – ${maxPrice || "∞"}<button onClick={() => { setMinPrice(""); setMaxPrice(""); }}><X className="w-3 h-3" /></button></Badge>}
            </div>
          )}

          {/* Results count */}
          {data && (
            <p className="text-sm text-muted-foreground mb-4">
              {data.total} product{data.total !== 1 ? "s" : ""} found
            </p>
          )}

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : data?.products?.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {data.products.map((product: Record<string, unknown>) => (
                  <ProductCard key={product._id as string} product={product} />
                ))}
              </div>
              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    disabled={page === data.totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-lg font-medium mb-1">No products found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
              {hasFilters && (
                <Button variant="outline" onClick={clearFilters} className="mt-4">
                  Clear all filters
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense>
      <ProductsContent />
    </Suspense>
  );
}
