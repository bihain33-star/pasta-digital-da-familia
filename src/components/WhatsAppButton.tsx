import { MessageCircle } from "lucide-react";
import { WHATSAPP_URL } from "../config";

export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-4 right-3 z-40 flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#1FB858] focus:outline-none focus:ring-4 focus:ring-green-300 sm:bottom-5 sm:right-5 sm:h-auto sm:w-auto sm:px-4 sm:py-3"
    >
      <MessageCircle className="h-5 w-5 fill-white text-white" />
      <span className="hidden sm:inline">Dúvidas no WhatsApp</span>
    </a>
  );
}
