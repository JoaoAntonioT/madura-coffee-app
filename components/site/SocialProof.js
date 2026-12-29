import { CheckIcon, StarIcon, UsersIcon } from './icons';

const items = [
  { Icon: UsersIcon, color: '#FFB905', top: '+200 clientes', sub: 'que fazem parte da comunidade Madura' },
  { Icon: CheckIcon, color: '#395A08', top: 'desde 2018', sub: 'na Rua Almirante Gavião, Tijuca' },
  { Icon: StarIcon, color: '#970E0F', top: '4.9 de avaliação', sub: '16 avaliações no Google' },
];

export default function SocialProof() {
  return (
    <div className="sp-social-strip" role="complementary">
      {items.map(({ Icon, color, top, sub }) => (
        <div key={top} className="sp-ss-item">
          <div className="sp-ss-icon" style={{ background: color }}>
            <Icon />
          </div>
          <div>
            <div className="sp-ss-top">{top}</div>
            <div className="sp-ss-sub">{sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
