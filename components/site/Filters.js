'use client';

import { useState } from 'react';

const filters = ['todos', 'grão inteiro', 'moído fino', 'kits presente'];

export default function Filters() {
  const [active, setActive] = useState(filters[0]);

  return (
    <div className="sp-filters" role="navigation" aria-label="Filtrar cafés por tipo">
      {filters.map((filter) => (
        <button
          key={filter}
          className={filter === active ? 'sp-fbtn sp-fbtn--on' : 'sp-fbtn'}
          aria-pressed={filter === active}
          onClick={() => setActive(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
