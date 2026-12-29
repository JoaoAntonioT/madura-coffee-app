import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { supabaseAdmin as supabase } from '../../../../lib/supabaseAdmin'
import { AGUARDANDO_PAGAMENTO } from '../../../../lib/pagamento'

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! })

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // O Mercado Pago manda o ID do pagamento que foi atualizado
    const paymentId = body?.data?.id || body?.id
    if (!paymentId) return NextResponse.json({ error: 'ID não fornecido' }, { status: 400 })

    // Nunca confiamos no aviso: perguntamos o status direto ao Mercado Pago
    const paymentInfo = await new Payment(client).get({ id: paymentId })

    const { data: attempt, error: attemptError } = await supabase
      .from('payment_attempts')
      .select('*')
      .eq('provider_payment_id', paymentId.toString())
      .maybeSingle()

    if (attemptError) throw attemptError
    // Se não achou, responde OK para o Mercado Pago parar de avisar
    if (!attempt) return NextResponse.json({ message: 'Pagamento ignorado' }, { status: 200 })

    const novoStatus = paymentInfo.status?.toUpperCase()

    const { error: updateError } = await supabase
      .from('payment_attempts')
      .update({ status: novoStatus })
      .eq('id', attempt.id)
    if (updateError) throw updateError

    if (novoStatus === 'APPROVED') {
      if (Number(paymentInfo.transaction_amount) < Number(attempt.amount)) {
        console.error(`Pagamento ${paymentId} com valor menor que o do pedido`)
        return NextResponse.json({ message: 'Valor divergente' }, { status: 200 })
      }

      // O mesmo aviso pode chegar várias vezes. Só quem AINDA espera pagamento vira PAID,
      // então um pedido em preparo ou entregue não volta atrás.
      // EXPIRED entra porque o cliente pode pagar o PIX depois dos 15 minutos.
      const { data: alterados, error: orderError } = await supabase
        .from('orders')
        .update({ status: 'PAID', payment_method: attempt.method })
        .eq('id', attempt.order_id)
        .in('status', [...AGUARDANDO_PAGAMENTO, 'EXPIRED'])
        .select('id')
      if (orderError) throw orderError
      if (!alterados?.length) console.warn(`Pagamento ${paymentId} aprovado, pedido ${attempt.order_id} não alterado`)
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Erro no webhook:', error)
    // Erro 500 faz o Mercado Pago tentar de novo mais tarde
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
