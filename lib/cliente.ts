'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

let consulta: Promise<boolean> | null = null

// Pergunta ao Supabase se o Google já foi ligado no painel
function googleLigado() {
  consulta ??= fetch(`${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim()}/auth/v1/settings`, {
    headers: { apikey: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim() },
  })
    .then((r) => r.json())
    .then((s) => Boolean(s?.external?.google))
    .catch(() => false)
  return consulta
}

// Ligue depois de configurar o envio de e-mails (SMTP) no Supabase
const emailPronto = process.env.NEXT_PUBLIC_LOGIN_EMAIL === '1'

export function useCliente() {
  const [cliente, setCliente] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [google, setGoogle] = useState(false)

  useEffect(() => {
    googleLigado().then(setGoogle)
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      setCliente(sessao?.user ?? null)
      setCarregando(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Só convida (ou exige) cadastro quando ele funciona de verdade. Em desenvolvimento, sempre.
  const convidar = !cliente && (google || emailPronto || process.env.NODE_ENV === 'development')

  return { cliente, carregando, google, convidar, nome: (cliente?.user_metadata?.full_name as string) || '' }
}

export const paginaDeCadastro = (voltarPara: string) => `/conta?voltar=${encodeURIComponent(voltarPara)}`
