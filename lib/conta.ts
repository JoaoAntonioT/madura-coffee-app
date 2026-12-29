'use server'

import { supabaseAdmin } from './supabaseAdmin'
import { supabaseServer } from './supabaseServer'

export type Perfil = { name: string; phone: string | null; accepts_news: boolean }

// Quem está logado vem sempre da sessão, nunca do que o navegador informa
async function usuarioAtual() {
  const supabase = await supabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

const limpar = (texto: unknown, max: number) => String(texto || '').trim().slice(0, max)

// Devolve o perfil, criando-o no primeiro acesso com o que veio do cadastro
export async function meuPerfilCliente(): Promise<Perfil | null> {
  const user = await usuarioAtual()
  if (!user) return null

  const { data } = await supabaseAdmin.from('profiles').select('name, phone, accepts_news').eq('id', user.id).maybeSingle()
  if (data) return data

  const dados = user.user_metadata || {}
  const perfil: Perfil = {
    name: limpar(dados.full_name, 100),
    phone: limpar(dados.phone, 20) || null,
    accepts_news: dados.accepts_news === true,
  }
  await supabaseAdmin.from('profiles').upsert({ id: user.id, ...perfil })
  return perfil
}

export async function salvarPerfil(perfil: Perfil) {
  const user = await usuarioAtual()
  if (!user) return false

  const { error } = await supabaseAdmin.from('profiles').upsert({
    id: user.id,
    name: limpar(perfil?.name, 100),
    phone: limpar(perfil?.phone, 20) || null,
    accepts_news: perfil?.accepts_news === true,
  })
  return !error
}

const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Liga à conta os pedidos feitos neste celular e devolve todos os pedidos dela
export async function pedidosDaConta(tokensDoCelular: string[]): Promise<string[]> {
  const user = await usuarioAtual()
  if (!user) return []

  const tokens = (Array.isArray(tokensDoCelular) ? tokensDoCelular : []).filter((t) => TOKEN.test(t)).slice(0, 50)
  if (tokens.length) {
    // Só pedidos que ainda não têm dono
    await supabaseAdmin.from('orders').update({ user_id: user.id }).in('token', tokens).is('user_id', null)
  }

  const { data } = await supabaseAdmin
    .from('orders')
    .select('token')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)
  return (data || []).map((o) => o.token as string)
}
