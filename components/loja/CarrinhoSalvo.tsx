'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/lib/store'

// Recupera o carrinho guardado no celular
export default function CarrinhoSalvo() {
  useEffect(() => {
    useCartStore.persist.rehydrate()
  }, [])
  return null
}
