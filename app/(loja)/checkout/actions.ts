'use server'

import { supabaseAdmin as supabase } from '@/lib/supabaseAdmin'
import { supabaseServer } from '@/lib/supabaseServer'

// O navegador só diz O QUE quer. Preço, nome do produto e total vêm do banco.
type ItemPedido = { productId: string; quantity: number; observation: string }

const MAX_ITENS = 50
const MAX_QUANTIDADE = 50

export async function criarPedido(customerName: string, customerEmail: string, items: ItemPedido[]) {
  const falha = (error: string) => ({ success: false as const, error })

  // Esta função pode ser chamada de fora do app, então tudo que chega é conferido
  const nome = String(customerName || '').trim().slice(0, 100)
  const email = String(customerEmail || '').trim().slice(0, 200)
  if (!nome) return falha('Informe seu nome.')
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITENS) return falha('Carrinho inválido.')
  if (!items.every((i) => Number.isInteger(i?.quantity) && i.quantity > 0 && i.quantity <= MAX_QUANTIDADE)) {
    return falha('Quantidade inválida.')
  }

  const ids = [...new Set(items.map((i) => String(i.productId)))]
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, price, is_available')
    .in('id', ids)

  if (productsError || !products) {
    console.error('Erro ao buscar produtos:', productsError)
    return falha('Não foi possível criar o pedido.')
  }

  const catalogo = new Map(products.map((p) => [p.id, p]))
  const orderItems = []
  let totalCentavos = 0

  for (const item of items) {
    const product = catalogo.get(item.productId)
    if (!product || product.is_available === false) {
      return falha('Um item do carrinho não está mais disponível. Remova-o e tente de novo.')
    }
    // Soma em centavos para não acumular erro de casas decimais
    totalCentavos += Math.round(Number(product.price) * 100) * item.quantity
    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity: item.quantity,
      observation: String(item.observation || '').slice(0, 300),
    })
  }

  // Quem está logado fica como dono do pedido; sem conta, segue vazio
  const { data: { user } } = await (await supabaseServer()).auth.getUser()

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ customer_name: nome, customer_email: email || null, total_amount: totalCentavos / 100, user_id: user?.id ?? null })
    .select('id, token')
    .single()

  if (orderError || !order) {
    console.error('Erro ao criar pedido:', orderError)
    return falha('Não foi possível criar o pedido.')
  }

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

  if (itemsError) {
    console.error('Erro ao salvar itens:', itemsError)
    await supabase.from('orders').delete().eq('id', order.id) // não deixa pedido vazio
    return falha('Não foi possível criar o pedido.')
  }

  return { success: true as const, token: order.token as string }
}
