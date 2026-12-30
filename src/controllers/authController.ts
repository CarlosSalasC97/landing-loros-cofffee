"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { PASSWORD_MAX_LENGTH, TOO_MANY_ATTEMPTS_MESSAGE, USERNAME_MAX_LENGTH } from "@/data/security";
import { readField } from "@/lib/formData";
import { clearAttempts, getClientIp, isRateLimited } from "@/lib/rateLimit";
import { createSession, deleteSession } from "@/lib/session";
import { findActiveUserByUsername, registerLogin } from "@/models/userModel";

export interface LoginState {
  error?: string;
  username?: string;
}

const INVALID_CREDENTIALS_MESSAGE = "Usuario o contraseña incorrectos.";
const MISSING_FIELDS_MESSAGE = "Ingresa tu usuario y contraseña.";
const SERVER_ERROR_MESSAGE = "No pudimos conectar con la base de datos. Intenta de nuevo.";

// Se compara aunque el usuario no exista, para que el tiempo de respuesta no revele qué usuarios hay.
const DECOY_HASH_ROUNDS = 10;
const decoyHash = bcrypt.hash("", DECOY_HASH_ROUNDS);

async function isLoginLimited(ip: string, username: string): Promise<boolean> {
  const [isIpLimited, isUserLimited] = await Promise.all([
    isRateLimited("loginByIp", ip),
    isRateLimited("loginByUser", username),
  ]);
  return isIpLimited || isUserLimited;
}

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const username = readField(formData, "username");
  const password = readField(formData, "password");

  if (!username || !password) {
    return { error: MISSING_FIELDS_MESSAGE, username };
  }
  if (username.length > USERNAME_MAX_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }

  const ip = await getClientIp();
  if (await isLoginLimited(ip, username)) return { error: TOO_MANY_ATTEMPTS_MESSAGE, username };

  try {
    const user = await findActiveUserByUsername(username);
    const isValidPassword = await bcrypt.compare(password, user?.passwordHash ?? (await decoyHash));
    if (!user || !isValidPassword) {
      return { error: INVALID_CREDENTIALS_MESSAGE, username };
    }
    await Promise.all([clearAttempts("loginByIp", ip), clearAttempts("loginByUser", username)]);
    await registerLogin(user.id);
    await createSession({ userId: user.id, username: user.username, name: user.name, role: user.role });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    return { error: SERVER_ERROR_MESSAGE, username };
  }

  redirect("/admin");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
