import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/lib/models/Cart";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const cart = await Cart.findOne({ user: session.mongoId })
      .populate({
        path: "items.product",
        select: "title price images stock seller",
        populate: { path: "seller", select: "name" },
      })
      .lean();

    return NextResponse.json({ cart: cart || { items: [] } });
  } catch (error) {
    console.error("[cart] GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId, quantity = 1 } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    await connectDB();
    let cart = await Cart.findOne({ user: session.mongoId });

    if (!cart) {
      cart = await Cart.create({ user: session.mongoId, items: [] });
    }

    const existingItem = cart.items.find(
      (item: { product: { toString(): string } }) =>
        item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("[cart] POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId, quantity } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    await connectDB();
    const cart = await Cart.findOne({ user: session.mongoId });
    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const item = cart.items.find(
      (i: { product: { toString(): string } }) =>
        i.product.toString() === productId
    );

    if (!item) {
      return NextResponse.json({ error: "Item not in cart" }, { status: 404 });
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (i: { product: { toString(): string } }) =>
          i.product.toString() !== productId
      );
    } else {
      item.quantity = quantity;
    }

    await cart.save();
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("[cart] PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await req.json();

    await connectDB();
    const cart = await Cart.findOne({ user: session.mongoId });
    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    if (productId) {
      cart.items = cart.items.filter(
        (i: { product: { toString(): string } }) =>
          i.product.toString() !== productId
      );
    } else {
      cart.items = [];
    }

    await cart.save();
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("[cart] DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
