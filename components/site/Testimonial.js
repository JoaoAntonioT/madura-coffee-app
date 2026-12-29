export default function Testimonial() {
  return (
    <div className="sp-depo-wrap">
      <div className="sp-depo" role="blockquote">
        <div className="sp-depo-quote">&ldquo;</div>
        <div className="sp-depo-stars">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="sp-ds" />
          ))}
        </div>
        <p className="sp-depo-text">
          &ldquo;Pra visitar e virar cliente! Excelente café coado na aeropress. Um salve para a Isabele, Isabela e
          Diego. Sabem muito de café e são ótimos de papo. Voltarei para experimentar outros cafés e modos de preparo!
          Recomendado!.&rdquo;
        </p>
        <div className="sp-depo-author">João Paulo</div>
        <div className="sp-depo-loc">Guia local, Rio de Janeiro</div>
      </div>
    </div>
  );
}
