import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Cliente do servidor que age em nome de quem está logado (lê a sessão dos cookies)
export async function supabaseServer() {
  const cookieStore = await cookies()

  return createServerClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim(),
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim(),
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Server Components não gravam cookies; o proxy.ts cuida da renovação
          }
        },
      },
    }
  )
}
