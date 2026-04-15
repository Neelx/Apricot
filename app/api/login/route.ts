import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { login } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let email = body.email?.trim().toLowerCase();
    
    // Automatically append @rehab.test if logging in with just an MRN (no @ sign)
    if (email && !email.includes('@')) {
      email = `${email.replace(/\\s+/g, '-')}@rehab.test`;
    }

    const password = body.password?.trim();

    const user = await db.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive'
        }
      },
    });

    if (!user || !user.passwordHash || user.passwordHash !== password) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    await login(user.id, user.role);

    return NextResponse.json({ success: true, role: user.role });
  } catch (error: any) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json({ error: error.message || "Internal Error" }, { status: 500 });
  }
}
