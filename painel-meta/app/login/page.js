'use client';

import { useEffect, useState } from 'react';
import { LANGS, detectLang, setLang, makeI18n } from '../../lib/i18n';

const TXT = {
  pt: {
    title: 'Painel de campanhas',
    sub: 'Área restrita — Tower Home Loans · Meta Ads.',
    pass: 'Senha',
    enter: 'Entrar',
    busy: 'Entrando…',
    fail: 'Não foi possível entrar.',
    many: 'Muitas tentativas. Espere alguns minutos.',
    conn: 'Falha de conexão. Tente de novo.',
  },
  es: {
    title: 'Panel de campañas',
    sub: 'Área restringida — Tower Home Loans · Meta Ads.',
    pass: 'Contraseña',
    enter: 'Entrar',
    busy: 'Entrando…',
    fail: 'No fue posible entrar.',
    many: 'Demasiados intentos. Espera unos minutos.',
    conn: 'Error de conexión. Inténtalo de nuevo.',
  },
  en: {
    title: 'Campaign dashboard',
    sub: 'Restricted area — Tower Home Loans · Meta Ads.',
    pass: 'Password',
    enter: 'Sign in',
    busy: 'Signing in…',
    fail: 'Could not sign in.',
    many: 'Too many attempts. Wait a few minutes.',
    conn: 'Connection failed. Try again.',
  },
};

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lang, setLangState] = useState('pt');

  useEffect(() => { setLangState(detectLang()); }, []);
  const t = TXT[lang] || TXT.pt;

  function pick(code) {
    setLang(code);
    setLangState(code);
    setError('');
  }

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
      setError(res.status === 429 ? t.many : t.fail);
    } catch (err) {
      setError(t.conn);
    }
    setBusy(false);
  }

  return (
    <div className="loginwrap">
      <form className="loginbox" onSubmit={submit}>
        <h1>{t.title}</h1>
        <p>{t.sub}</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.pass}
          autoFocus
          autoComplete="current-password"
          aria-label={t.pass}
        />
        <p className="err">{error}</p>
        <button type="submit" disabled={busy || !password}>
          {busy ? t.busy : t.enter}
        </button>
        <div className="langrow">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={l.code === lang}
              onClick={() => pick(l.code)}
            >
              {l.short}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
