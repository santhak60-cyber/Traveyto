import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/format';

export function FloatingWhatsApp() {
  const href = buildWhatsAppUrl(
    'Namaste Traveyto! I would like to plan a domestic tour.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Traveyto on WhatsApp"
      className="fixed bottom-20 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-whatsapp text-on-whatsapp font-label text-[14px] font-semibold shadow-lg hover:opacity-95 active:scale-[0.98] transition-transform duration-150"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">Chat on WhatsApp</span>
    </a>
  );
}
