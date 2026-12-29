'use client';

import { useEffect, useRef, useState } from 'react';
import { steps } from '@/data/site/steps';

function TimelineNode({ step, index }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  // Revela a etapa quando ela entra na tela
  useEffect(() => {
    let timeout;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        timeout = setTimeout(() => setVisible(true), index * 100);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [index]);

  const content = (
    <div className="node-content">
      <div className="time-label">{step.time}</div>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
      <div className={open ? 'detail open' : 'detail'}>
        <div className="detail-inner">{step.detail}</div>
      </div>
    </div>
  );
  const center = (
    <div className="node-center">
      <div className="connector-line top" />
      <div className="circle-outer" onClick={() => setOpen((value) => !value)}>
        <span className="circle-icon">{step.icon}</span>
        <span className="step-number">{step.number}</span>
      </div>
      <div className="connector-line" />
    </div>
  );
  const empty = <div className="node-empty" />;

  return (
    <div ref={ref} className={visible ? 'node visible' : 'node'}>
      {/* alterna o lado do texto: esquerda nas ímpares, direita nas pares */}
      {index % 2 === 0 ? <>{content}{center}{empty}</> : <>{empty}{center}{content}</>}
    </div>
  );
}

export default function Timeline() {
  return (
    <section className="timeline-container">
      <div className="central-line" />
      <div className="timeline">
        {steps.map((step, index) => (
          <TimelineNode key={step.number} step={step} index={index} />
        ))}
      </div>
    </section>
  );
}
