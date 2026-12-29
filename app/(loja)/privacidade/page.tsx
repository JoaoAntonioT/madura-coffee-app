import BrandHeader from '@/components/loja/BrandHeader'

export const metadata = { title: 'Madura Coffee | Privacidade' }

export default function Privacidade() {
  return (
    <main className="min-h-screen pb-10">
      <BrandHeader voltar="/conta" titulo="Privacidade" />
      <div className="mx-auto max-w-md space-y-4 p-4 text-sm leading-relaxed">
        <p><strong>O que guardamos:</strong> nome, e-mail, WhatsApp (se você informar) e os pedidos feitos na sua conta.</p>
        <p><strong>Para quê:</strong> atender seus pedidos, cuidar do cartão fidelidade e entender o que a comunidade mais gosta. Novidades, só se você marcar essa opção.</p>
        <p><strong>Com quem:</strong> não vendemos seus dados. Usamos o Supabase (cadastro e banco de dados), o Mercado Pago (pagamentos) e, se você escolher, o Google (login).</p>
        <p><strong>Seus direitos:</strong> você pode ver, corrigir ou pedir para apagar seus dados pelo e-mail comercial.maduracoffee@gmail.com.</p>
      </div>
    </main>
  )
}
