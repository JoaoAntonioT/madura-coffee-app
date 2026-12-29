import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { supabaseAdmin as supabase } from '../../../lib/supabaseAdmin'
import { AGUARDANDO_PAGAMENTO } from '../../../lib/pagamento'

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! })

export async function POST(request: Request) {
  try {
    const { order_id, token, issuer_id, payment_method_id, installments, payer } = await request.json()

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    // Não cobra pedido já pago, cancelado ou expirado
    if (!AGUARDANDO_PAGAMENTO.includes(order.status)) {
      return NextResponse.json({ error: 'Este pedido não está aguardando pagamento.' }, { status: 409 })
    }

    const { data: settings } = await supabase.from('settings').select('value').eq('id', 'payment_methods').single()
    if (settings && !settings.value.credit_card) {
      return NextResponse.json({ error: 'Pagamento com cartão está desativado.' }, { status: 409 })
    }

    const mpResponse = await new Payment(client).create({
      body: {
        transaction_amount: Number(order.total_amount),
        token: token,
        description: `Pedido #${order.short_id} - MADURA COFFEE`,
        installments: installments,
        payment_method_id: payment_method_id,
        issuer_id: issuer_id,
        payer: {
          email: payer?.email || order.customer_email || 'cliente@maduracoffee.com.br',
          identification: payer?.identification
        }
      },
      // Se o mesmo envio chegar duas vezes, o Mercado Pago cobra uma só
      requestOptions: { idempotencyKey: `cartao-${order.id}-${token}` }
    })

    const { error: attemptError } = await supabase.from('payment_attempts').insert({
      order_id: order.id,
      method: 'CREDIT_CARD',
      provider_payment_id: mpResponse.id?.toString(),
      amount: order.total_amount,
      status: mpResponse.status?.toUpperCase()
    })
    if (attemptError) console.error('Erro ao registrar pagamento:', attemptError)

    if (mpResponse.status === 'approved') {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'PAID', payment_method: 'CREDIT_CARD' })
        .eq('id', order.id)
        .in('status', AGUARDANDO_PAGAMENTO)
      if (error) console.error('Cartão aprovado, mas o pedido não foi atualizado:', error)
    }

    return NextResponse.json({ status: mpResponse.status, id: mpResponse.id })
  } catch (error) {
    console.error('Erro ao processar cartão:', error)
    return NextResponse.json({ error: 'Erro interno ao processar pagamento' }, { status: 500 })
  }
}
