import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "taskflow_session";

export async function getSessionUserId() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function getCurrentUserRecord() {
  const userId = await getSessionUserId();
  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    include: { department: true, roles: true }
  });
}

export async function signInWithPassword(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { department: true, roles: true }
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return null;
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });

  return user;
}

export async function signOutSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
