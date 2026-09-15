'use client';

import { useState } from 'react';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        window.location.href = '/';
        return;
      }
      setError(body.message || 'Não foi possível entrar.');
    } catch (err) {
      setError('Falha de conexão. Tente de novo.');
    }
    setBusy(false);
  }

  return (
    <div className="loginwrap">
      <form className="loginbox" onSubmit={submit}>
        <h1>Painel de campanhas</h1>
        <p>Área restrita — Tower Home Loans · Meta Ads.</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          autoFocus
          autoComplete="current-password"
          aria-label="Senha"
        />
        <p className="err">{error}</p>
        <button type="submit" disabled={busy || !password}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
