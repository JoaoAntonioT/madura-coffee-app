'use client'

import Link from 'next/link'
import { paginaDeCadastro, useCliente } from '@/lib/cliente'
import estilos from './Clube.module.css'

// Arte do clube no cardápio: convida, mas nunca impede o pedido
export default function ConviteClube() {
  const { convidar } = useCliente()

  if (!convidar) return null

  return (
    <Link href={paginaDeCadastro('/cardapio')} className={estilos.clube}>
        <strong>clube da Madura</strong>
        <small>Chega mais, comunidade: o cartão fidelidade vem aí.</small>
        <span className={estilos.selos} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={estilos.selo}>{i === 0 ? '☕' : ''}</span>
          ))}
        </span>
        <span className={estilos.chamada}>quero participar</span>
    </Link>
  )
}
