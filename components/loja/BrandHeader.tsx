import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export function Stripe() {
  return (
    <div className="flex h-1 w-full" aria-hidden="true">
      <div className="w-[62%] bg-yellow" />
      <div className="w-[19%] bg-red" />
      <div className="w-[19%] bg-green" />
    </div>
  )
}

// Cabeçalho das telas do cliente, no mesmo desenho do site principal
export default function BrandHeader({ voltar, titulo, children }: { voltar?: string; titulo?: string; children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 w-full bg-black text-white">
      <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
        {voltar && (
          <Link href={voltar} aria-label="Voltar" className="-ml-2 rounded-full p-2 hover:bg-white/10">
            <ChevronLeft size={22} />
          </Link>
        )}
        <Link href="/" aria-label="Ir para o site da Madura Coffee">
          <Image src="/assets/logo.svg" alt="Madura Coffee" width={673} height={386} className="h-10 w-auto" priority />
        </Link>
        {titulo && <h1 className="ml-1 font-display text-xl font-black uppercase tracking-wide">{titulo}</h1>}
        <div className="ml-auto">{children}</div>
      </div>
      <Stripe />
    </header>
  )
}
