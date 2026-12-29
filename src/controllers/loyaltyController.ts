"use server";

import { redirect } from "next/navigation";
import { ORDER_PAGE_PATH } from "@/data/site";
import { forgetCard, rememberCard } from "@/lib/cardCookie";
import { isDuplicateError } from "@/lib/db";
import { readField } from "@/lib/formData";
import { normalizePhone } from "@/lib/phone";
import { getSession } from "@/lib/session";
import { addPurchaseStamp, createCard, findCardByPhone, redeemReward, undoMovement } from "@/models/loyaltyCardModel";
import type { Customer } from "@/types/order";

export interface RegisterCardState {
  error?: string;
  name?: string;
  phone?: string;
  registeredCard?: Customer;
  canContinue?: boolean;
}

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;
const ADMIN_PATH = "/admin";

async function findOrCreateCardCode(name: string, phone: string): Promise<string> {
  const existingCard = await findCardByPhone(phone);
  if (existingCard) return existingCard.code;
  try {
    return await createCard(name, phone);
  } catch (error) {
    // Dos registros simultáneos con el mismo teléfono: el segundo choca con la clave única y reutiliza la tarjeta creada.
    const cardCreatedMeanwhile = isDuplicateError(error) ? await findCardByPhone(phone) : null;
    if (cardCreatedMeanwhile) return cardCreatedMeanwhile.code;
    throw error;
  }
}

export async function registerCard(_previousState: RegisterCardState, formData: FormData): Promise<RegisterCardState> {
  const name = readField(formData, "name");
  const rawPhone = readField(formData, "phone");
  const phone = normalizePhone(rawPhone);

  if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
    return { error: "Escribe tu nombre.", name, phone: rawPhone };
  }
  if (!phone) {
    return { error: "Escribe un número de celular de 8 dígitos.", name, phone: rawPhone };
  }

  try {
    await rememberCard(await findOrCreateCardCode(name, phone));
    return { registeredCard: { name, phone } };
  } catch (error) {
    console.error("Error al crear la tarjeta:", error);
    return { error: "No pudimos crear tu tarjeta. Intenta de nuevo.", name, phone: rawPhone, canContinue: true };
  }
}

export async function rememberExistingCard(phone: string): Promise<boolean> {
  const normalizedPhone = normalizePhone(phone);
  const card = normalizedPhone ? await findCardByPhone(normalizedPhone) : null;
  if (!card) return false;
  await rememberCard(card.code);
  return true;
}

export async function signOutOfCard(): Promise<void> {
  await forgetCard();
  redirect(ORDER_PAGE_PATH);
}

async function requireStaffUserId(): Promise<number> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.userId;
}

function adminResultPath(phone: string, notice: string): string {
  const params = new URLSearchParams({ telefono: phone, aviso: notice });
  return `${ADMIN_PATH}?${params}`;
}

export async function stampCard(formData: FormData): Promise<void> {
  const staffUserId = await requireStaffUserId();
  const cardId = Number(readField(formData, "cardId"));
  const phone = readField(formData, "phone");

  const wasStamped = await addPurchaseStamp(cardId, staffUserId);
  redirect(adminResultPath(phone, wasStamped ? "sellado" : "tarjeta-llena"));
}

export async function redeemCardReward(formData: FormData): Promise<void> {
  const staffUserId = await requireStaffUserId();
  const cardId = Number(readField(formData, "cardId"));
  const phone = readField(formData, "phone");

  const wasRedeemed = await redeemReward(cardId, staffUserId);
  redirect(adminResultPath(phone, wasRedeemed ? "canjeado" : "sin-premio"));
}

export async function undoCardMovement(formData: FormData): Promise<void> {
  await requireStaffUserId();
  const cardId = Number(readField(formData, "cardId"));
  const movementId = Number(readField(formData, "movementId"));
  const phone = readField(formData, "phone");

  const wasUndone = await undoMovement(cardId, movementId);
  redirect(adminResultPath(phone, wasUndone ? "deshecho" : "sin-cambios"));
}
