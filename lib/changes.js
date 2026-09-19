// Registro das alterações feitas pelo painel.
//
// Vive na memória da instância: some quando a Vercel recicla a função e não é
// compartilhado entre instâncias. Serve para a tela mostrar "o que foi mudado
// hoje" e para o histórico da própria sessão — não é auditoria permanente.
// A auditoria permanente é o console.log abaixo, que fica nos logs da Vercel,
// e o próprio histórico de atividade do Gerenciador de Anúncios da Meta.

const MAX = 100;
const log = [];

export function recordChange(entry) {
  const row = { at: new Date().toISOString(), ...entry };
  log.unshift(row);
  if (log.length > MAX) log.length = MAX;
  // eslint-disable-next-line no-console
  console.log('[painel-meta] alteração', JSON.stringify(row));
  return row;
}

export function recentChanges(limit = 30) {
  return log.slice(0, limit);
}
