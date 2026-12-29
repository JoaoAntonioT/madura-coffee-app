'use client'

import BrandHeader from '@/components/loja/BrandHeader'
import { useState } from 'react'
import { useCliente } from '@/lib/cliente'
import { useCartStore } from '@/lib/store'
import { criarPedido } from './actions'
import { useRouter } from 'next/navigation'
import { Minus, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function Checkout() {
  const router = useRouter()
  const { items, updateQuantity, removeItem, totalPrice, clearCart } = useCartStore()
  
  const { cliente, nome } = useCliente()

  // Quem tem conta já vem com os dados preenchidos (e pode trocar)
  const [nomeDigitado, setName] = useState<string | null>(null)
  const [emailDigitado, setEmail] = useState<string | null>(null)
  const name = nomeDigitado ?? nome
  const email = emailDigitado ?? cliente?.email ?? ''
  const [loading, setLoading] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price)
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0 || !name.trim()) return
    
    setLoading(true)

    // O servidor busca os preços e calcula o total
    const order = await criarPedido(
      name,
      email,
      items.map(item => ({ productId: item.product.id, quantity: item.quantity, observation: item.observation }))
    ).catch(() => null)

    if (!order?.success) {
      alert(order?.error || 'Erro ao criar pedido. Tente novamente.')
      setLoading(false)
      return
    }

    // 4. Sucesso! Salva o Token no celular do cliente e limpa o carrinho
    localStorage.setItem('active_order_token', order.token)
    const savedTokens = JSON.parse(localStorage.getItem('order_tokens_history') || '[]')
    if (!savedTokens.includes(order.token)) {
      localStorage.setItem('order_tokens_history', JSON.stringify([order.token, ...savedTokens]))
    }
    clearCart()
    
    // 5. Redireciona para a tela de acompanhamento
    router.push(`/pedido/${order.token}`)
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold text-[#1A0A00] mb-4">Seu carrinho está vazio</h2>
        <Link href="/cardapio" className="text-[#1A0A00] font-bold bg-amber-100 px-6 py-3 rounded-xl">
          Voltar ao Cardápio
        </Link>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <BrandHeader voltar="/cardapio" titulo="Revisar pedido" />

      <form onSubmit={handleCheckout} className="max-w-md mx-auto p-4 space-y-6">
        {/* Lista de Itens */}
        <section className="bg-white p-4 rounded-xl shadow-sm border border-custom-border/10 space-y-4">
          {items.map(item => (
            <div key={item.id} className="flex flex-col gap-2 border-b border-custom-border/20 border-gray-50 pb-4 last:border-0 last:pb-0">
              <div className="flex justify-between font-bold text-[#1A0A00]">
                <span>{item.product.name}</span>
                <span className="text-amber-700">{formatPrice(item.product.price * item.quantity)}</span>
              </div>
              
              {item.observation && (
                <p className="text-sm text-custom-gray italic">Obs: {item.observation}</p>
              )}

              <div className="flex items-center justify-between mt-2">
                <button type="button" onClick={() => removeItem(item.id)} aria-label="Remover item" className="text-red p-3 hover:bg-red-50 rounded-lg">
                  <Trash2 size={18} />
                </button>

                <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
                  <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label="Diminuir" className="p-3 bg-white rounded shadow-sm text-medium-brown">
                    <Minus size={16} />
                  </button>
                  <span className="font-bold w-6 text-center">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label="Aumentar" className="p-3 bg-white rounded shadow-sm text-medium-brown">
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Dados do Cliente */}
        <section className="bg-white p-4 rounded-xl shadow-sm border border-custom-border/10 space-y-4">
          <h2 className="font-bold text-[#1A0A00]">Seus dados</h2>
          
          <div>
            <label className="block text-sm font-semibold text-medium-brown mb-1">Seu nome</label>
            <input 
              required
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              placeholder="Como devemos te chamar?"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border-2 border-custom-border/20 rounded-xl p-3 focus:border-[#1A0A00] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-medium-brown mb-1">E-mail (Opcional)</label>
            <input 
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Para receber novidades no futuro"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 border-custom-border/20 rounded-xl p-3 focus:border-[#1A0A00] outline-none"
            />
          </div>
        </section>

        <p className="text-center text-sm text-custom-gray">Na próxima tela você escolhe como pagar: Pix, cartão ou no balcão.</p>

        {/* Botão Fixo de Finalizar */}
        <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 right-4 max-w-md mx-auto z-40">
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-yellow text-black font-bold p-4 rounded-2xl shadow-xl disabled:bg-gray-200 flex justify-between items-center"
          >
            <span>{loading ? 'Processando...' : 'Fazer pedido'}</span>
            <span>{formatPrice(totalPrice())}</span>
          </button>
        </div>
      </form>
    </main>
  )
}