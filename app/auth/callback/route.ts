import { NextResponse } from 'next/server'
import { supabaseServer } from '../../../lib/supabaseServer'

// Volta do Google/Facebook: troca o código recebido por uma sessão
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await supabaseServer()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    // Destino fixo, para o link não poder mandar a pessoa para outro site
    if (!error) return NextResponse.redirect(`${origin}/balcao`)
  }

  return NextResponse.redirect(`${origin}/entrar?erro=social`)
}
