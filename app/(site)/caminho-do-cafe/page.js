import Header from '@/components/site/Header';
import Timeline from '@/components/site/Timeline';
import Watermark from '@/components/site/Watermark';
import './caminho.css';

export const metadata = {
  title: 'Caminho do Café — Da Fazenda à Xícara',
};

export default function CaminhoDoCafe() {
  return (
    <div className="page-caminho">
      <Watermark />

      <div className="page-container" style={{ paddingBottom: 0 }}>
        <div className="hero-card" style={{ minHeight: 'auto' }}>
          <Header />
        </div>
      </div>

      <div className="page-hero">
        <div className="subtitle">Torrefadora Popular Carioca</div>
        <h1>
          o caminho do
          <br />
          nosso <em>café.</em>
        </h1>
      </div>

      <Timeline />

      <section className="final-section">
        <span className="cup-icon">☕</span>
        <p>
          cada gole conta uma <em>história.</em>
        </p>
      </section>

      <div className="stripe-bar-bottom">
        <div className="green" />
        <div className="red" />
        <div className="gold" />
      </div>
    </div>
  );
}
