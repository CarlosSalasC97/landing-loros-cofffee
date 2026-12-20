import "server-only";
import { cookies } from "next/headers";

const CARD_COOKIE = "loros_tarjeta";
const CARD_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export async function rememberCard(code: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(CARD_COOKIE, code, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: CARD_COOKIE_MAX_AGE_SECONDS,
  });
}

export async function getRememberedCardCode(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CARD_COOKIE)?.value ?? null;
}

export async function forgetCard(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(CARD_COOKIE);
}
