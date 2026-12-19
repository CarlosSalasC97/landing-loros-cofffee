"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";
import { findActiveUserByUsername, registerLogin } from "@/models/userModel";

export interface LoginState {
  error?: string;
  username?: string;
}

const INVALID_CREDENTIALS_MESSAGE = "Usuario o contraseña incorrectos.";
const MISSING_FIELDS_MESSAGE = "Ingresa tu usuario y contraseña.";
const SERVER_ERROR_MESSAGE = "No pudimos conectar con la base de datos. Intenta de nuevo.";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const username = readField(formData, "username");
  const password = readField(formData, "password");

  if (!username || !password) {
    return { error: MISSING_FIELDS_MESSAGE, username };
  }

  try {
    const user = await findActiveUserByUsername(username);
    const isValidPassword = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !isValidPassword) {
      return { error: INVALID_CREDENTIALS_MESSAGE, username };
    }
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
