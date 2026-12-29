import Header from '@/components/site/Header';
import Hero from '@/components/site/Hero';
import ProductSection from '@/components/site/ProductSection';
import MobileBar from '@/components/site/MobileBar';
import './home.css';

export const metadata = {
  title: 'Madura Coffee | Alma Carioca',
  description: 'Madura Coffee - Torrefadora Popular Carioca. Café com malemolência e borogodó.',
};

export default function Home() {
  return (
    <div className="page-home">
      <div className="page-container">
        <main className="hero-card">
          <Header />
          <Hero />
        </main>
      </div>

      <ProductSection />
      <MobileBar />

      {/* Rodapé colorido — faixa de marca */}
      <footer style={{ width: '100%', maxWidth: 1440, padding: '0 16px' }}>
        <div style={{ display: 'flex', height: 5, borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
          <div style={{ flex: 3, background: '#FFB905' }} />
          <div style={{ flex: 2, background: '#970E0F' }} />
          <div style={{ flex: 1, background: '#395A08' }} />
        </div>
      </footer>
    </div>
  );
}
