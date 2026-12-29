'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// Atalhos fixos no celular: aparecem depois que os botões do topo saem da tela
export default function MobileBar() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > 320);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  return (
    <nav className={visivel ? 'barra-celular visivel' : 'barra-celular'} aria-label="Atalhos de pedido">
      <Link href="/cardapio" className="cta cta--principal">pedir na loja</Link>
      <a href="#cafes" className="cta cta--secundario">café em casa</a>
    </nav>
  );
}
