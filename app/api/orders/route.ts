import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const orders = await Order.find({ user: session.mongoId })
      .populate("items.product", "title images")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("[orders] GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { items, totalAmount, shippingAddress, paymentId } = body;

    if (!items || !totalAmount || !shippingAddress) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.create({
      user: session.mongoId,
      items,
      totalAmount,
      shippingAddress,
      paymentId,
      status: paymentId ? "paid" : "pending",
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("[orders] POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
