import { fontVariables } from '@/lib/fonts-site';
import './globals.css';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Layout raiz do site institucional: estilos próprios, sem Tailwind
export default function SiteLayout({ children }) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
