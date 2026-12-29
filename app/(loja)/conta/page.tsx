'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import BrandHeader from '@/components/loja/BrandHeader'
import { useCliente } from '@/lib/cliente'
import { meuPerfilCliente, salvarPerfil, type Perfil } from '@/lib/conta'
import { supabase } from '@/lib/supabase'

const VOLTAS = ['/cardapio', '/#cafes']
const campo = 'min-h-13 w-full rounded-xl border-2 border-custom-border/20 bg-white px-4 text-base outline-none focus:border-espresso'
const botao = 'min-h-13 w-full rounded-full bg-yellow font-bold text-black disabled:opacity-50'

export default function Conta() {
  const { cliente, carregando, google } = useCliente()
  const [modo, setModo] = useState<'criar' | 'entrar'>('criar')
  const [voltar, setVoltar] = useState('')
  const [trocandoSenha, setTrocandoSenha] = useState(false)
  const [form, setForm] = useState({ nome: '', telefone: '', email: '', senha: '', novidades: false })
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const v = q.get('voltar') || ''
    if (VOLTAS.includes(v)) setVoltar(v)
    setTrocandoSenha(q.get('nova') === '1')
  }, [])

  useEffect(() => {
    if (cliente) meuPerfilCliente().then(setPerfil)
  }, [cliente])

  const mudar = (chave: keyof typeof form, valor: string | boolean) => setForm((f) => ({ ...f, [chave]: valor }))
  const retorno = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(voltar || '/conta')}`

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setAviso('')
    setEnviando(true)

    if (modo === 'criar') {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.senha,
        options: {
          emailRedirectTo: retorno(),
          data: { full_name: form.nome.trim(), phone: form.telefone.trim(), accepts_news: form.novidades },
        },
      })
      if (error) setAviso('Não deu para criar a conta agora. Confira os dados e tente de novo.')
      else if (data.session) return window.location.assign(voltar || '/conta')
      else setAviso('Quase lá! Enviamos um link para o seu e-mail. Abra neste mesmo celular.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.senha })
      if (!error) return window.location.assign(voltar || '/conta')
      setAviso('E-mail ou senha incorretos.')
    }
    setEnviando(false)
  }

  const esqueci = async () => {
    if (!form.email.trim()) return setAviso('Digite seu e-mail primeiro.')
    await supabase.auth.resetPasswordForEmail(form.email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/conta?nova=1')}`,
    })
    setAviso('Se existir uma conta com esse e-mail, o link para trocar a senha vai chegar.')
  }

  const trocarSenha = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: form.senha })
    setAviso(error ? 'Não deu para trocar a senha.' : 'Senha trocada.')
    if (!error) setTrocandoSenha(false)
  }

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (perfil) setAviso((await salvarPerfil(perfil)) ? 'Dados salvos.' : 'Não deu para salvar.')
  }

  return (
    <main className="min-h-screen pb-10">
      <BrandHeader voltar="/cardapio" titulo={cliente ? 'Minha conta' : 'Cadastro'} />
      <div className="mx-auto max-w-md space-y-4 p-4">
        {carregando ? (
          <p className="py-10 text-center text-custom-gray">Carregando...</p>
        ) : cliente ? (
          <>
            <p className="font-display text-3xl font-black">fala, {perfil?.name.split(' ')[0] || 'comunidade'}!</p>

            {trocandoSenha && (
              <form onSubmit={trocarSenha} className="space-y-3 rounded-2xl bg-paper p-4 shadow-sm">
                <input type="password" required minLength={8} autoComplete="new-password" placeholder="Nova senha (8 ou mais)" value={form.senha} onChange={(e) => mudar('senha', e.target.value)} className={campo} />
                <button className={botao}>trocar senha</button>
              </form>
            )}

            {perfil && (
              <form onSubmit={salvar} className="space-y-3 rounded-2xl bg-paper p-4 shadow-sm">
                <p className="text-sm text-custom-gray">{cliente.email}</p>
                <input aria-label="Nome" autoComplete="name" placeholder="Seu nome" maxLength={100} value={perfil.name} onChange={(e) => setPerfil({ ...perfil, name: e.target.value })} className={campo} />
                <input aria-label="WhatsApp" type="tel" autoComplete="tel" placeholder="WhatsApp (opcional)" maxLength={20} value={perfil.phone || ''} onChange={(e) => setPerfil({ ...perfil, phone: e.target.value })} className={campo} />
                <label className="flex items-center gap-3 py-2 text-sm">
                  <input type="checkbox" checked={perfil.accepts_news} onChange={(e) => setPerfil({ ...perfil, accepts_news: e.target.checked })} className="size-5" />
                  Quero receber novidades da Madura
                </label>
                <button className={botao}>salvar</button>
              </form>
            )}

            {voltar && <Link href={voltar} className="flex min-h-13 items-center justify-center rounded-full border-2 border-espresso font-bold">voltar para onde eu estava</Link>}
            <Link href="/pedidos" className="flex min-h-13 items-center justify-center rounded-full border-2 border-espresso font-bold">meus pedidos</Link>
            <button onClick={() => supabase.auth.signOut()} className="min-h-11 w-full text-sm text-custom-gray underline">sair</button>
          </>
        ) : (
          <>
            <div className="text-center">
              <p className="font-display text-3xl font-black">{modo === 'criar' ? 'entra pro clube' : 'bom te ver de novo'}</p>
              {voltar === '/#cafes' && <p className="mt-1 text-sm text-custom-gray">Falta pouco para encomendar. Sua escolha de moagem fica guardada.</p>}
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-full bg-cream p-1">
              {(['criar', 'entrar'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={modo === m} onClick={() => { setModo(m); setAviso('') }} className={`min-h-11 rounded-full text-sm font-bold ${modo === m ? 'bg-black text-yellow' : 'text-medium-brown'}`}>
                  {m === 'criar' ? 'criar conta' : 'já tenho conta'}
                </button>
              ))}
            </div>

            <button type="button" disabled={!google} onClick={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: retorno() } })} className="min-h-13 w-full rounded-full border-2 border-espresso bg-white font-bold disabled:opacity-40">
              Continuar com Google
            </button>
            {!google && <p className="text-center text-xs text-custom-gray">Login com Google em breve.</p>}
            <p className="text-center text-xs uppercase tracking-widest text-custom-gray">ou com e-mail</p>

            <form onSubmit={enviar} className="space-y-3">
              {modo === 'criar' && (
                <>
                  <input required aria-label="Nome" autoComplete="name" placeholder="Seu nome" maxLength={100} value={form.nome} onChange={(e) => mudar('nome', e.target.value)} className={campo} />
                  <input aria-label="WhatsApp" type="tel" autoComplete="tel" placeholder="WhatsApp (opcional)" maxLength={20} value={form.telefone} onChange={(e) => mudar('telefone', e.target.value)} className={campo} />
                </>
              )}
              <input required aria-label="E-mail" type="email" autoComplete="email" placeholder="E-mail" value={form.email} onChange={(e) => mudar('email', e.target.value)} className={campo} />
              <input required aria-label="Senha" type="password" minLength={modo === 'criar' ? 8 : undefined} autoComplete={modo === 'criar' ? 'new-password' : 'current-password'} placeholder={modo === 'criar' ? 'Crie uma senha (8 ou mais)' : 'Senha'} value={form.senha} onChange={(e) => mudar('senha', e.target.value)} className={campo} />
              {modo === 'criar' && (
                <>
                  <label className="flex items-center gap-3 py-1 text-sm">
                    <input type="checkbox" checked={form.novidades} onChange={(e) => mudar('novidades', e.target.checked)} className="size-5" />
                    Quero receber novidades da Madura
                  </label>
                  <p className="text-xs text-custom-gray">Ao criar a conta você concorda com o <Link href="/privacidade" className="underline">aviso de privacidade</Link>.</p>
                </>
              )}
              <button disabled={enviando} className={botao}>{enviando ? 'um instante...' : modo === 'criar' ? 'criar minha conta' : 'entrar'}</button>
              {modo === 'entrar' && <button type="button" onClick={esqueci} className="min-h-11 w-full text-sm text-custom-gray underline">esqueci minha senha</button>}
            </form>
          </>
        )}
        {aviso && <p role="status" className="rounded-xl bg-cream p-3 text-center text-sm font-medium">{aviso}</p>}
      </div>
    </main>
  )
}
