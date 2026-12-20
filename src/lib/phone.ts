const LOCAL_PHONE_DIGITS = 8;
const COUNTRY_CODE = "506";

/** Devuelve el número de Costa Rica en 8 dígitos, o null si no es válido. */
export function normalizePhone(rawPhone: string): string | null {
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.length === COUNTRY_CODE.length + LOCAL_PHONE_DIGITS && digits.startsWith(COUNTRY_CODE)) {
    digits = digits.slice(COUNTRY_CODE.length);
  }
  return digits.length === LOCAL_PHONE_DIGITS ? digits : null;
}

export function formatPhone(phone: string): string {
  return `${phone.slice(0, 4)}-${phone.slice(4)}`;
}
