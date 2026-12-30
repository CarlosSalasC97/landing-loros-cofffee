"use server";

import { redirect } from "next/navigation";
import { TOO_MANY_ATTEMPTS_MESSAGE } from "@/data/security";
import { forgetCard, rememberCard } from "@/lib/cardCookie";
import { isDuplicateError } from "@/lib/db";
import { readField } from "@/lib/formData";
import { namesMatch } from "@/lib/names";
import { normalizePhone } from "@/lib/phone";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { getSession } from "@/lib/session";
import {
  addPurchaseStamp,
  createCard,
  findCardByPhone,
  redeemReward,
  undoMovement,
  type LoyaltyCard,
} from "@/models/loyaltyCardModel";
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
const CARD_PATH = "/tarjeta";
const INVALID_PHONE_ERROR = "Escribe un número de celular de 8 dígitos.";

async function isCardAccessLimited(phone: string): Promise<boolean> {
  const [isIpLimited, isPhoneLimited] = await Promise.all([
    isRateLimited("cardByIp", await getClientIp()),
    isRateLimited("cardByPhone", phone),
  ]);
  return isIpLimited || isPhoneLimited;
}

/** El teléfono solo no basta para abrir una tarjeta: mostraría el nombre y las compras de otra persona. */
async function rememberOwnCard(card: LoyaltyCard, name: string): Promise<boolean> {
  if (!namesMatch(name, card.name)) return false;
  await rememberCard(card.code);
  return true;
}

async function rememberOrCreateCard(name: string, phone: string): Promise<void> {
  const existingCard = await findCardByPhone(phone);
  if (existingCard) {
    await rememberOwnCard(existingCard, name);
    return;
  }
  try {
    await rememberCard(await createCard(name, phone));
  } catch (error) {
    // Dos registros simultáneos con el mismo teléfono: el segundo choca con la clave única y reutiliza la tarjeta creada.
    const cardCreatedMeanwhile = isDuplicateError(error) ? await findCardByPhone(phone) : null;
    if (!cardCreatedMeanwhile) throw error;
    await rememberOwnCard(cardCreatedMeanwhile, name);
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
    return { error: INVALID_PHONE_ERROR, name, phone: rawPhone };
  }

  if (await isCardAccessLimited(phone)) {
    return { error: TOO_MANY_ATTEMPTS_MESSAGE, name, phone: rawPhone, canContinue: true };
  }

  try {
    await rememberOrCreateCard(name, phone);
    return { registeredCard: { name, phone } };
  } catch (error) {
    console.error("Error al crear la tarjeta:", error);
    return { error: "No pudimos crear tu tarjeta. Intenta de nuevo.", name, phone: rawPhone, canContinue: true };
  }
}

export async function rememberExistingCard({ name, phone }: Customer): Promise<boolean> {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) return false;
  // Con el límite agotado se responde que sí: el pedido sigue al menú y no se revela si hay tarjeta.
  if (await isCardAccessLimited(normalizedPhone)) return true;
  const card = await findCardByPhone(normalizedPhone);
  if (!card) return false;
  await rememberOwnCard(card, name);
  return true;
}

export async function lookUpCard(_previousState: RegisterCardState, formData: FormData): Promise<RegisterCardState> {
  const name = readField(formData, "name");
  const rawPhone = readField(formData, "phone");
  const phone = normalizePhone(rawPhone);

  if (!name) return { error: "Escribe tu nombre.", name, phone: rawPhone };
  if (!phone) return { error: INVALID_PHONE_ERROR, name, phone: rawPhone };

  if (await isCardAccessLimited(phone)) return { error: TOO_MANY_ATTEMPTS_MESSAGE, name, phone: rawPhone };

  let card: LoyaltyCard | null;
  try {
    card = await findCardByPhone(phone);
  } catch (error) {
    console.error("Error al consultar la tarjeta:", error);
    return { error: "No pudimos consultar tu tarjeta. Intenta de nuevo.", name, phone: rawPhone };
  }

  // El mismo mensaje en ambos casos, para no revelar qué teléfonos tienen tarjeta.
  if (!card || !(await rememberOwnCard(card, name))) {
    return { error: "No encontramos una tarjeta con ese nombre y teléfono.", name, phone: rawPhone };
  }

  redirect(`${CARD_PATH}/${card.code}`);
}

export async function signOutOfCard(): Promise<void> {
  await forgetCard();
  redirect(CARD_PATH);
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
