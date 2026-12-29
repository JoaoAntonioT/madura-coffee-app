'use client';

import Image from 'next/image';
import { useState } from 'react';
import { linkWhatsApp } from '@/data/site/contato';

// Eles moem na hora do pedido: quem encomenda já escolhe como quer
const moagens = ['em grão', 'coado', 'espresso', 'prensa'];

export default function ProductCard({ product }) {
  const { name, origin, image, color, tags, price, oldPrice, weight, label } = product;
  const [moagem, setMoagem] = useState(moagens[0]);

  const pedido = `Oi, Madura! Quero encomendar o ${name} (${weight}), ${moagem === 'em grão' ? 'em grão' : `moído para ${moagem}`}.`;

  return (
    <article className="cafe" style={{ '--cafe-cor': color }} role="listitem">
      <div className="cafe-foto">
        <Image {...image} alt={image.alt} sizes="(max-width: 860px) 100vw, 440px" />
        {label && <span className="cafe-selo">{label}</span>}
      </div>

      <div className="cafe-corpo">
        <p className="cafe-origem">{origin}</p>
        <h3 className="cafe-nome">{name}</h3>
        <ul className="cafe-notas">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <fieldset className="cafe-moagem">
          <legend>como você quer?</legend>
          {moagens.map((opcao) => (
            <label key={opcao}>
              <input type="radio" name={`moagem-${name}`} checked={moagem === opcao} onChange={() => setMoagem(opcao)} />
              <span>{opcao}</span>
            </label>
          ))}
        </fieldset>

        <div className="cafe-rodape">
          <p className="cafe-preco">
            {oldPrice && <s>{oldPrice}</s>}
            <strong>{price}</strong> <small>/ {weight}</small>
          </p>
          <a className="cafe-botao" href={linkWhatsApp(pedido)} target="_blank" rel="noopener noreferrer">
            encomendar
          </a>
        </div>
      </div>
    </article>
  );
}
