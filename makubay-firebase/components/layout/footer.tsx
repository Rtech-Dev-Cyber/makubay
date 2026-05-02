import Link from "next/link";
import { Package } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Package className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg">MakuBay</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              The trusted marketplace for Makerere University students and the broader Uganda community. Buy and sell with confidence.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3">Marketplace</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-foreground transition-colors">Browse Products</Link></li>
              <li><Link href="/products?category=Electronics" className="hover:text-foreground transition-colors">Electronics</Link></li>
              <li><Link href="/products?category=Books" className="hover:text-foreground transition-colors">Books</Link></li>
              <li><Link href="/products?category=Clothing" className="hover:text-foreground transition-colors">Clothing</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/auth/register" className="hover:text-foreground transition-colors">Register</Link></li>
              <li><Link href="/auth/login" className="hover:text-foreground transition-colors">Sign In</Link></li>
              <li><Link href="/profile" className="hover:text-foreground transition-colors">Profile</Link></li>
              <li><Link href="/orders" className="hover:text-foreground transition-colors">My Orders</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} MakuBay. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built for Makerere University, Uganda
          </p>
        </div>
      </div>
    </footer>
  );
}
