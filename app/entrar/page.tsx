'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'
import { supabase } from '../../lib/supabase'

// Os botões sociais só aparecem depois de configurados no Supabase.
// Ex.: NEXT_PUBLIC_LOGIN_SOCIAL=google,facebook
const sociais = (process.env.NEXT_PUBLIC_LOGIN_SOCIAL || '').split(',').map((s) => s.trim())
const provedores = ([['google', 'Google'], ['facebook', 'Facebook']] as const).filter(([id]) => sociais.includes(id))

export default function Entrar() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) {
      setErro('E-mail ou senha incorretos.')
      setEnviando(false)
      return
    }
    router.replace('/balcao')
  }

  const handleSocial = async (provider: 'google' | 'facebook') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setErro('Não foi possível entrar. Tente com e-mail e senha.')
  }

  const campo = 'w-full border-2 border-gray-200 rounded-xl p-3 mb-3 focus:border-[#3E2723] outline-none'

  return (
    <main className="min-h-screen bg-[#3E2723] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full text-center">
        <div className="w-16 h-16 bg-amber-100 text-[#3E2723] rounded-full flex items-center justify-center mx-auto mb-6"><Lock size={32} /></div>
        <h1 className="text-2xl font-black text-[#3E2723] mb-6">Entrar</h1>

        <form onSubmit={handleLogin}>
          <input type="email" required autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
          <input type="password" required autoComplete="current-password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} className={campo} />
          {erro && <p className="text-red-600 text-sm mb-3 font-medium">{erro}</p>}
          <button type="submit" disabled={enviando} className="w-full bg-[#3E2723] text-white font-bold py-4 rounded-xl hover:bg-[#4E342E] disabled:opacity-50">
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {provedores.map(([id, nome]) => (
          <button key={id} type="button" onClick={() => handleSocial(id)} className="w-full mt-3 border-2 border-gray-200 text-[#3E2723] font-bold py-3 rounded-xl hover:bg-gray-50">
            Entrar com {nome}
          </button>
        ))}
      </div>
    </main>
  )
}
