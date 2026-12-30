import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { attemptLimits, type AttemptScope } from "@/data/security";
import { countAttempt, deleteAttempts, deleteExpiredAttempts } from "@/models/attemptModel";

// Se guarda cifrada con el secreto: la tabla no debe exponer IP, teléfonos ni usuarios.
function buildKey(scope: AttemptScope, identifier: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Falta la variable de entorno SESSION_SECRET para limitar los intentos.");
  return createHmac("sha256", secret).update(`${scope}:${identifier.toLowerCase()}`).digest("hex");
}

export async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwardedIp = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim();
  return forwardedIp || requestHeaders.get("x-real-ip") || "desconocida";
}

export async function isRateLimited(scope: AttemptScope, identifier: string): Promise<boolean> {
  const { max, windowMinutes } = attemptLimits[scope];
  try {
    const attempts = await countAttempt(buildKey(scope, identifier), windowMinutes);
    if (attempts === 1) await deleteExpiredAttempts();
    return attempts > max;
  } catch (error) {
    // Si el contador falla se permite el paso: no debe dejar al personal fuera ni frenar un pedido.
    console.error("Error al contar los intentos:", error);
    return false;
  }
}

export async function clearAttempts(scope: AttemptScope, identifier: string): Promise<void> {
  try {
    await deleteAttempts(buildKey(scope, identifier));
  } catch (error) {
    console.error("Error al limpiar los intentos:", error);
  }
}
