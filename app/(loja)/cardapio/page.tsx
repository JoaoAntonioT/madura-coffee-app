'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, X, ArrowRight, UserRound, ClipboardList, Search } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import Link from 'next/link'
import ConviteClube from '@/components/cliente/ConviteClube'
import BrandHeader from '@/components/loja/BrandHeader'
import { buscarPedidos } from '../pedido/actions'

type Product = {
  id: string
  name: string
  description: string
  price: number
  is_available: boolean | null
}

type Category = {
  id: string
  name: string
  products: Product[]
}

export default function Menu() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [observation, setObservation] = useState('')
  const [activeToken, setActiveToken] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const addItem = useCartStore(state => state.addItem)
  const totalItems = useCartStore(state => state.totalItems())
  const totalPrice = useCartStore(state => state.totalPrice())

  useEffect(() => {
    // 1. Verifica se o cliente tem um pedido em andamento salvo no celular
    const token = localStorage.getItem('active_order_token')
    if (token) {
      const savedTokens = JSON.parse(localStorage.getItem('order_tokens_history') || '[]')
      if (!savedTokens.includes(token)) {
        localStorage.setItem('order_tokens_history', JSON.stringify([token, ...savedTokens]))
      }
      buscarPedidos([token]).then(([data]) => {
        if (data && !['DELIVERED', 'CANCELLED', 'REFUNDED', 'EXPIRED'].includes(data.status)) {
          setActiveToken(token)
        } else {
          localStorage.removeItem('active_order_token')
          setActiveToken(null)
        }
      })
    }

    async function fetchMenu() {
      const { data } = await supabase
        .from('categories')
        .select('*, products(*)')
        .order('sort_order')

      if (data) {
        const formattedData = data.map(cat => ({
          ...cat,
          // Esgotados não aparecem; categoria que ficar vazia some pelo filtro abaixo
          products: cat.products.filter((p: Product) => p.is_available !== false).sort((a: Product, b: Product) => a.name.localeCompare(b.name))
        }))
        setCategories(formattedData)
      }
      setLoading(false)
    }
    fetchMenu()
  }, [])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price)
  }

  const handleConfirmAdd = () => {
    if (selectedProduct) {
      addItem(selectedProduct, observation)
      setSelectedProduct(null)
      setObservation('')
    }
  }

  const norm = (t: string) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const q = norm(searchQuery.trim())

  // Na busca, nome que começa com o termo vem antes de nome que contém, e a descrição por último
  const getScore = (p: Product) => {
    if (!q) return 0
    const nome = norm(p.name)
    if (nome.startsWith(q)) return 0
    if (nome.includes(q)) return 1
    return norm(p.description).includes(q) ? 2 : 99
  }

  const visiveis = categories
    .map((cat) => {
      const products = cat.products.filter((p) => getScore(p) < 99)
      if (q) products.sort((a, b) => getScore(a) - getScore(b) || a.name.localeCompare(b.name))
      return { ...cat, products, bestScore: Math.min(99, ...products.map(getScore)) }
    })
    .filter((cat) => cat.products.length > 0)
    .sort((a, b) => (q ? a.bestScore - b.bestScore : 0))

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="animate-pulse text-custom-gray">Carregando cardápio...</p>
      </div>
    )
  }

  return (
    <main className="relative min-h-screen pb-28">
      {activeToken && (
        <Link href={`/pedido/${activeToken}`} className="flex items-center justify-center gap-2 bg-green p-3 text-sm font-bold text-cream">
          Você tem um pedido em andamento! Acompanhar <ArrowRight size={16} />
        </Link>
      )}

      <BrandHeader>
        <div className="flex gap-2">
        <Link href="/conta" aria-label="Minha conta" className="flex size-11 items-center justify-center rounded-xl border border-white/20 text-white/90">
          <UserRound size={18} />
        </Link>
        <Link href="/pedidos" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90">
          <ClipboardList size={16} /> meus pedidos
        </Link>
        </div>
      </BrandHeader>

      <section className="bg-black px-4 pb-4 pt-3 text-white sm:pb-6 sm:pt-5">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-yellow">Cardápio da loja</p>
          <h1 className="mt-1 font-display text-2xl font-black leading-none sm:text-4xl">
            peça aqui, <span className="text-yellow">retire no balcão.</span>
          </h1>
          <div className="relative mt-3">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-custom-gray" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar café, bebida ou lanche..."
              aria-label="Buscar no cardápio"
              className="w-full rounded-xl bg-paper py-3 pl-10 pr-4 text-base font-medium text-espresso outline-none ring-yellow placeholder:text-custom-gray focus:ring-2"
            />
          </div>
        </div>
      </section>

      {!q && visiveis.length > 1 && (
        <nav aria-label="Categorias" className="sticky top-[68px] z-10 border-b border-custom-border/10 bg-cream">
          <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-3">
            {visiveis.map((cat) => (
              <a key={cat.id} href={`#cat-${cat.id}`} className="whitespace-nowrap rounded-full border border-custom-border/20 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-medium-brown hover:border-black hover:bg-black hover:text-yellow">
                {cat.name}
              </a>
            ))}
          </div>
        </nav>
      )}

      <div className="mx-auto max-w-3xl space-y-10 px-4 pt-6">
        {visiveis.length === 0 && <p className="py-10 text-center text-custom-gray">Nada encontrado para essa busca.</p>}

        {!q && <ConviteClube />}

        {visiveis.map((category) => (
          <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-32">
            <h2 className="mb-4 font-display text-3xl font-black lowercase text-espresso">{category.name}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {category.products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  aria-label={`Adicionar ${product.name}, ${formatPrice(product.price)}`}
                  className="flex items-center gap-3 rounded-2xl border border-custom-border/10 bg-paper p-4 text-left transition hover:border-yellow active:scale-[0.98]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-bold leading-tight text-espresso">{product.name}</span>
                    {product.description && <span className="mt-1 line-clamp-2 block text-sm leading-snug text-custom-gray">{product.description}</span>}
                    <span className="mt-2 block text-base font-bold text-espresso">{formatPrice(product.price)}</span>
                  </span>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow text-black">
                    <Plus size={22} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl animate-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-xl text-[#1A0A00]">{selectedProduct.name}</h3>
              <button onClick={() => setSelectedProduct(null)} aria-label="Fechar" className="p-3 text-custom-gray hover:bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            
            {selectedProduct.description && <p className="mb-4 text-sm text-custom-gray">{selectedProduct.description}</p>}

            <label className="block mb-2 text-sm font-semibold text-medium-brown">
              Alguma observação? (Opcional)
            </label>
            <textarea 
              className="w-full border-2 border-custom-border/20 rounded-xl p-3 mb-4 focus:border-[#1A0A00] focus:ring-0 outline-none resize-none"
              rows={2}
              placeholder="Ex: Sem chantilly, sem gelo..."
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
            />

            <button 
              onClick={handleConfirmAdd}
              className="flex w-full items-center justify-between rounded-2xl bg-yellow px-5 py-4 font-bold text-black active:scale-[0.98]"
            >
              <span>Adicionar</span>
              <span>{formatPrice(selectedProduct.price)}</span>
            </button>
          </div>
        </div>
      )}

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-gray-50 via-gray-50/90 to-transparent px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-6">
          <Link href="/checkout" className="mx-auto flex min-h-14 max-w-md items-center justify-between rounded-2xl bg-black px-5 text-white shadow-xl active:scale-[0.98]">
            <span className="flex items-center gap-3 font-bold">
              <span className="flex size-7 items-center justify-center rounded-full bg-yellow text-sm text-black">{totalItems}</span>
              Ver meu pedido
            </span>
            <span className="text-lg font-bold text-yellow">{formatPrice(totalPrice)}</span>
          </Link>
        </div>
      )}
    </main>
  )
}
