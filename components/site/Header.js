'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { linkWhatsApp } from '@/data/site/contato';
import { MenuIcon } from './icons';

const links = [
  { href: '/#cafes', label: 'cafés da semana' },
  { href: '/cardapio', label: 'cardápio da loja' },
  { href: '/caminho-do-cafe', label: 'da fazenda à xícara' },
  { href: '/conta', label: 'minha conta' },
  { href: linkWhatsApp('Oi, Madura!'), label: 'contato' },
];

// Cabeçalho + linha decorativa, usado nas duas páginas
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pagina = usePathname();

  useEffect(() => {
    const aoTeclar = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);

  return (
    <>
      <header className="header">
        <div className="logo">
          <Link href="/" aria-label="Madura Coffee - página inicial">
            <Image src="/assets/logo.svg" alt="Madura Coffee" width={673} height={386} className="logo-img" priority />
          </Link>
        </div>

        <nav id="menu-site" className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {links.map((link) => (
            <Link key={link.label} href={link.href} aria-current={link.href.split('#')[0] === pagina ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/cardapio" className="btn-pedir-agora">pedir agora</Link>
          <button
            className="menu-toggle"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-controls="menu-site"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFB905" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <MenuIcon />
            )}
          </button>
        </div>
      </header>

      <div className="decorative-line">
        <div className="line-yellow" />
        <div className="line-red" />
        <div className="line-green" />
      </div>
    </>
  );
}
