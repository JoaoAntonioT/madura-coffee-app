// WhatsApp publicado pela loja (DDI + DDD + número)
const WHATSAPP = '5521999688434';

export const linkWhatsApp = (mensagem) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
