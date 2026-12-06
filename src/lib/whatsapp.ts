/** Link that opens a WhatsApp conversation with the shop, with a message already typed. */
export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
