'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { linkWhatsApp } from '@/data/site/contato';
import { MenuIcon } from './icons';

const links = [
  { href: '/', label: 'cafés' },
  { href: '/cardapio', label: 'cardápio da loja' },
  { href: '/caminho-do-cafe', label: 'da fazenda à xícara' },
  { href: '/conta', label: 'minha conta' },
  { href: linkWhatsApp('Oi, Madura!'), label: 'contato' },
];

// Cabeçalho + linha decorativa, usado nas duas páginas
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="header">
        <div className="logo">
          <Link href="/" aria-label="Madura Coffee - página inicial">
            <Image src="/assets/logo.svg" alt="Madura Coffee" width={673} height={386} className="logo-img" priority />
          </Link>
        </div>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {links.map((link) => (
            <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/cardapio" className="btn-pedir-agora">pedir agora</Link>
          <button
            className="menu-toggle"
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MenuIcon />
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
