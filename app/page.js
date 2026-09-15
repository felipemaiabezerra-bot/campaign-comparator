'use client';

import { useEffect, useRef } from 'react';
import { mountDashboard } from '../lib/dashboard';

export default function Home() {
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !ref.current) return;
    started.current = true;
    mountDashboard(ref.current);
  }, []);

  return <div ref={ref} />;
}
