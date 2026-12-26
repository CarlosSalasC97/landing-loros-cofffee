import "server-only";
import { redirect } from "next/navigation";
import { ADMIN_HOME } from "@/data/adminNav";
import { getSession, type SessionPayload } from "@/lib/session";

const ADMIN_ROLE = "admin";

export function isAdmin(session: SessionPayload | null): boolean {
  return session?.role === ADMIN_ROLE;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!isAdmin(session)) redirect(ADMIN_HOME);
  return session;
}

export async function requireStaff(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
