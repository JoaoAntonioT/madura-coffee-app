import { products } from '@/data/site/products';
import Filters from './Filters';
import ProductCard from './ProductCard';
import SocialProof from './SocialProof';
import Testimonial from './Testimonial';
import UrgencyTimer from './UrgencyTimer';
import { TruckIcon } from './icons';

const trust = ['torra fresca toda semana', 'desde 2018 na Tijuca', '+25 mil seguidores', 'frete grátis acima de R$ 120'];

export default function ProductSection() {
  return (
    <div className="sp-page-wrap">
      <section className="sp-wrap" aria-label="Cafés da Semana — Madura Coffee">
        <div className="sp-trust" role="complementary">
          {trust.map((item) => (
            <div key={item} className="sp-trust-item">
              <div className="sp-tdot" />
              {item}
            </div>
          ))}
        </div>

        <div className="sp-head">
          <div className="sp-head-top">
            <div>
              <h2 className="sp-title">cafés da semana</h2>
              <p className="sp-sub">torra artesanal · Vargem Pequena, Rio de Janeiro</p>
            </div>
            <div className="sp-meta">
              <div className="sp-torra-badge">torra fresca</div>
              <div className="sp-updated">atualizado toda semana</div>
            </div>
          </div>
        </div>

        <Filters />

        <div className="sp-grid-wrap">
          <div className="sp-grid" role="list" aria-label="Produtos Madura Coffee">
            {products.map((product) => (
              <ProductCard key={product.number} product={product} />
            ))}
          </div>
        </div>

        <div className="sp-frete" role="note">
          <div className="sp-frete-txt">
            São Paulo e Rio de Janeiro: <em>frete grátis</em> em pedidos acima de R$ 120 · envio toda{' '}
            <em>sexta-feira</em> pelos Correios
          </div>
          <div className="sp-frete-badge">entrega em todo Brasil</div>
        </div>
        <br />

        <SocialProof />
        <Testimonial />

        <div className="sp-urgencia">
          <div className="sp-urg-box" role="alert" aria-live="polite">
            <div className="sp-urg-left">
              <div className="sp-urg-icon">
                <TruckIcon />
              </div>
              <div className="sp-urg-text">
                peça até <em>quinta às 14h</em> para receber <em>essa sexta-feira</em>
              </div>
            </div>
            <UrgencyTimer />
          </div>
        </div>
      </section>
    </div>
  );
}
