import Link from 'next/link';

export default function Hero() {
  return (
    <div className="hero-content">
      <div className="bg-logo-pattern" aria-hidden="true" />
      <div className="hero-text">
        <p className="subtitle">
          <span className="dot">•</span> TORREFADORA POPULAR CARIOCA
        </p>
        <h1 className="title">
          café com malemolência
          <br />
          e <span className="highlight">borogodó.</span>
        </h1>
        <div className="hero-ctas">
          <Link href="/cardapio" className="cta cta--principal">pedir na loja</Link>
          <a href="#cafes" className="cta cta--secundario">levar café pra casa</a>
        </div>
        <p className="hero-info">quinta a domingo, 10h às 18h · Rua Almirante Gavião, 6c</p>
      </div>
    </div>
  );
}
