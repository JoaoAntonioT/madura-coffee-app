import 'server-only'
import { supabaseServer } from './supabaseServer'
import { supabaseAdmin } from './supabaseAdmin'

export type Role = 'ADMIN' | 'BARISTA' | 'VENDEDOR'
export type Membro = { id: string; name: string; role: Role }

// Quem está pedindo? Ter uma conta (Google, por exemplo) não basta:
// só é da equipe quem tem uma linha na tabela team ligada ao seu usuário.
export async function membroAtual(): Promise<Membro | null> {
  const supabase = await supabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabaseAdmin
    .from('team')
    .select('id, name, role')
    .eq('user_id', user.id)
    .maybeSingle()

  return data as Membro | null
}

export async function membroComCargo(...roles: Role[]) {
  const membro = await membroAtual()
  return membro && roles.includes(membro.role) ? membro : null
}
