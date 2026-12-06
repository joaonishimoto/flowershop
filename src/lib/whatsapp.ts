/** Link that opens a WhatsApp conversation with the shop, with a message already typed. */
export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** A Brazilian phone as WhatsApp wants it: digits only, with the country code. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("55") && digits.length > 11 ? digits : `55${digits}`;
}
