"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { mutate } from "swr";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // Clear the cart in SWR cache after successful payment
    mutate("/api/cart", { cart: { items: [] } }, false);
    // Also clear on server
    fetch("/api/cart", { method: "DELETE" }).catch(() => {});
  }, []);

  return (
    <div className="container mx-auto px-4 py-20 max-w-lg">
      <Card className="text-center shadow-lg">
        <CardContent className="pt-10 pb-8 space-y-5">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-9 h-9 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-muted-foreground">
              Thank you for your order. You will receive a confirmation email shortly.
            </p>
          </div>
          {sessionId && (
            <div className="bg-muted rounded-lg p-3 text-xs text-muted-foreground font-mono break-all">
              Order ref: {sessionId}
            </div>
          )}
          <div className="flex flex-col gap-3">
            <Link href="/orders">
              <Button className="w-full">
                <Package className="w-4 h-4 mr-2" /> View My Orders
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" className="w-full">
                Continue Shopping <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
