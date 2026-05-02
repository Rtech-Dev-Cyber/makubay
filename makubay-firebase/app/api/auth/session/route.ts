import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { connectDB } from "@/lib/mongodb";
import User from "@/lib/models/User";
import {
  createSessionToken,
  getSession,
  SESSION_COOKIE,
} from "@/lib/session";

const SEVEN_DAYS = 60 * 60 * 24 * 7;

/** GET — return current session info (used by FirebaseAuthProvider on mount) */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    return NextResponse.json({ user: session });
  } catch {
    return NextResponse.json({ user: null });
  }
}

/**
 * POST — verify Firebase ID token, upsert user in MongoDB, set session cookie.
 * Body: { idToken: string, role?: "buyer" | "seller", name?: string }
 */
export async function POST(req: NextRequest) {
  try {
    const { idToken, role, name } = await req.json();

    if (!idToken) {
      return NextResponse.json({ error: "idToken is required" }, { status: 400 });
    }

    // Verify with Firebase Admin
    const decoded = await adminAuth.verifyIdToken(idToken);

    await connectDB();

    // Upsert user in MongoDB
    let dbUser = await User.findOne({ uid: decoded.uid });

    if (!dbUser) {
      // Also check by email in case they previously used credentials
      dbUser = await User.findOne({ email: decoded.email });
    }

    if (!dbUser) {
      // New user — create them
      dbUser = await User.create({
        uid: decoded.uid,
        name: name ?? decoded.name ?? decoded.email?.split("@")[0] ?? "User",
        email: decoded.email,
        role: role === "seller" ? "seller" : "buyer",
        avatar: decoded.picture ?? null,
      });
    } else {
      // Existing user — sync Firebase UID if missing
      if (!dbUser.uid) {
        dbUser.uid = decoded.uid;
        await dbUser.save();
      }
    }

    const sessionPayload = {
      uid: decoded.uid,
      mongoId: dbUser._id.toString(),
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      image: dbUser.avatar ?? decoded.picture ?? null,
    };

    const token = await createSessionToken(sessionPayload);

    const response = NextResponse.json({ user: sessionPayload });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SEVEN_DAYS,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("[session] POST error:", error);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}

/** DELETE — clear the session cookie (sign out) */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
