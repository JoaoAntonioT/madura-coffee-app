import { fontVariables } from '@/lib/fonts-site';
import './globals.css';

// Layout raiz do site institucional: estilos próprios, sem Tailwind
export default function SiteLayout({ children }) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
