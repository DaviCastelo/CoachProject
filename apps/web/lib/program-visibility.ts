/*
 * O que entra nas listas públicas de programas (landing e /programs).
 *
 * `status = 'published'` sozinho deixava na vitrine programa que já acabou:
 * camp de agosto continuava no topo da lista em dezembro, empurrando o que
 * está com inscrição aberta para baixo. Programa encerrado sai da lista,
 * mas continua acessível pelo link direto (quem se inscreveu ainda abre).
 *
 * Programa sem data de fim fica: turma contínua não tem "acabou".
 */

/** Data de hoje (AAAA-MM-DD) no fuso informado, para comparar com colunas `date`. */
export function todayIso(now: Date = new Date(), timeZone = 'America/New_York'): string {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Filtro PostgREST para `.or(...)`: sem data de fim, ou que termina hoje ou depois. */
export function notEnded(now: Date = new Date()): string {
  return `ends_on.is.null,ends_on.gte.${todayIso(now)}`;
}
