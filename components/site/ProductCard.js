import Image from 'next/image';
import { linkWhatsApp } from '@/data/site/contato';

export default function ProductCard({ product }) {
  const { number, name, origin, image, chalk, stars, halfStar, tags, scarcity, oldPrice, price, weight, featured, ribbon, ariaLabel } = product;

  return (
    <article className={featured ? 'sp-card sp-card--destaque' : 'sp-card'} role="listitem" aria-label={ariaLabel}>
      {ribbon && <div className="sp-ribbon">{ribbon}</div>}
      <div className="sp-card-img">
        <Image {...image} alt={image.alt} sizes="(max-width: 768px) 100vw, 460px" />
      </div>
      <div className="sp-chalk" style={{ background: chalk }} />
      <div className="sp-social">
        <div className="sp-stars">
          {Array.from({ length: stars }, (_, i) => (
            <div key={i} className="sp-star" />
          ))}
          {halfStar && <div className="sp-star sp-star--half" />}
        </div>
      </div>
      <div className="sp-card-body">
        <div className="sp-card-num">{number}</div>
        <h3 className="sp-card-name">{name}</h3>
        <div className="sp-origin">{origin}</div>
        <div className="sp-divider" />
        <div className="sp-tags">
          {tags.map((tag) => (
            <span key={tag} className="sp-tag">{tag}</span>
          ))}
        </div>
        {scarcity && (
          <div className="sp-scarcity">
            <div className="sp-scarcity-dot" />
            {scarcity}
          </div>
        )}
        <div className="sp-foot" style={scarcity ? undefined : { marginTop: 24 }}>
          <div>
            {oldPrice && <div className="sp-price-old">{oldPrice}</div>}
            <div className="sp-price">
              {price} <span className="sp-price-gram">/ {weight}</span>
            </div>
          </div>
          <a
            className={featured ? 'sp-btn' : 'sp-btn sp-btn--outline'}
            href={linkWhatsApp(`Oi, Madura! Quero encomendar o ${name} (${weight}).`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Encomendar ${name} pelo WhatsApp`}
          >
            encomendar
          </a>
        </div>
      </div>
    </article>
  );
}
