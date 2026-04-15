import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.userId || session.role !== 'PATIENT') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { currentPassword, newPassword } = await request.json();

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { id: session.userId as string }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.passwordHash !== 'password') {
      if (user.passwordHash !== currentPassword) {
        return NextResponse.json({ error: "Incorrect current password" }, { status: 400 });
      }
    }

    await db.user.update({
      where: { id: session.userId as string },
      data: { passwordHash: newPassword }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("PASSWORD UPDATE ERROR:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
