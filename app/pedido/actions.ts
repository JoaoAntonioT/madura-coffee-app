'use server'

import { supabaseAdmin as supabase } from '../../lib/supabaseAdmin'

// O cliente não lê mais a tabela de pedidos. Ele apresenta o token do pedido
// (um código impossível de adivinhar) e o servidor devolve só aquele pedido.
const ehToken = (t: unknown): t is string =>
  typeof t === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)

export async function buscarPedidos(tokens: string[]) {
  const validos = (Array.isArray(tokens) ? tokens : []).filter(ehToken).slice(0, 50)
  if (validos.length === 0) return []

  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .in('token', validos)
    .order('created_at', { ascending: false })

  return data || []
}

export async function buscarPedido(token: string) {
  const [order] = await buscarPedidos([token])
  if (!order) return { order: null, pix: null }

  let pix = null
  if (order.status === 'AWAITING_PAYMENT') {
    const { data } = await supabase
      .from('payment_attempts')
      .select('qr_code, qr_code_base64')
      .eq('order_id', order.id)
      .eq('status', 'PENDING')
      .maybeSingle()
    pix = data
  }

  return { order, pix }
}

// Quantos pedidos estão na frente deste
export async function posicaoNaFila(token: string) {
  const [order] = await buscarPedidos([token])
  if (!order) return null

  const { count } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .in('status', ['PAID', 'IN_PRODUCTION'])
    .lt('created_at', order.created_at)

  return count
}
