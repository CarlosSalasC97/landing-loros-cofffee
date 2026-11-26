const WHATSAPP_BASE_URL = "https://wa.me";

export function buildWhatsAppUrl(internationalNumber: string, message?: string): string {
  const url = `${WHATSAPP_BASE_URL}/${internationalNumber}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
