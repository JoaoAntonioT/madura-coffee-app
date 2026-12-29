const a = 'CAMINHO DO CAFÉ \u00a0 MADURA COFFEE \u00a0 CAMINHO DO CAFÉ \u00a0 MADURA COFFEE \u00a0';
const b = 'MADURA COFFEE \u00a0 CAMINHO DO CAFÉ \u00a0 MADURA COFFEE \u00a0 CAMINHO DO CAFÉ \u00a0';

export default function Watermark() {
  return (
    <div className="watermark" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} className="watermark-text">{i % 2 ? b : a}</div>
      ))}
    </div>
  );
}
