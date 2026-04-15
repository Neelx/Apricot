import { Role, User } from "@prisma/client";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "./session";

export async function getUserFromId(userId: string): Promise<User | null> {
  return db.user.findUnique({ where: { id: userId } });
}

export async function requireUser(): Promise<User> {
  const session = await getSession();
  const userId = session?.userId as string | undefined;

  if (!userId) {
    throw new Error("Missing userId in session");
  }

  const user = await getUserFromId(userId);
  if (!user) {
    throw new Error("Invalid userId");
  }

  return user;
}

export function hasRole(user: User, roles: Role[]) {
  return roles.includes(user.role);
}

export async function getUserIdFromRequest(request: NextRequest) {
  const session = await getSession();
  return session?.userId as string | null;
}
