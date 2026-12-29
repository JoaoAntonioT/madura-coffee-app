'use client';

import { useEffect, useState } from 'react';

// Tempo até a próxima quinta às 14h (a própria quinta, se ainda não passou das 14h)
function timeLeft(now = new Date()) {
  const target = new Date(now);
  target.setDate(now.getDate() + ((4 - now.getDay() + 7) % 7));
  target.setHours(14, 0, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 7);
  const diff = target - now;
  const parts = [diff / 3600000, (diff % 3600000) / 60000, (diff % 60000) / 1000];
  return parts.map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
}

export default function UrgencyTimer() {
  // O valor só é calculado no navegador, para não divergir do HTML gerado no servidor
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const update = () => setTime(timeLeft());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="sp-timer" aria-label="Tempo restante para envio">
      {time}
    </div>
  );
}
