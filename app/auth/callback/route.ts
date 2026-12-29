import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

// Destinos permitidos, para o link não poder mandar a pessoa para outro site
const DESTINOS = ['/', '/#cafes', '/cardapio', '/conta', '/conta?nova=1', '/balcao']

// Volta do Google: troca o código recebido por uma sessão
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const pedido = searchParams.get('next') || ''
  const destino = DESTINOS.includes(pedido) ? pedido : '/balcao'

  if (code) {
    const supabase = await supabaseServer()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${destino}`)
  }

  // Quem desistiu ou falhou volta para onde estava
  return NextResponse.redirect(`${origin}${destino === '/balcao' ? '/entrar?erro=social' : destino}`)
}
