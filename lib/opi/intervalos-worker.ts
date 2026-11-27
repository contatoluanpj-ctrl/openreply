// Intervalos das rodadas do worker que consultam o banco (Neon).
//
// Por que existe: o Neon do plano gratuito desliga a computação depois de 5 min sem consulta e cobra
// cada minuto ligado. Com o publicador a cada 1 min e a varredura de comentários a cada 5 min, o banco
// nunca dormia: em 26/11/2026 a cota do mês acabou (erro 53000, "exceeded the quota") e painel, webhook
// de comentário e worker pararam juntos até a virada da cota.
//
// Regra: as duas rodadas usam o MESMO intervalo padrão (15 min), para acordarem o banco na mesma janela,
// e o intervalo nunca fica abaixo de 1 min nem é lido de um valor inválido.

export const INTERVALO_PADRAO_MS = 15 * 60_000;
export const INTERVALO_MINIMO_MS = 60_000;

export function intervaloMs(
  valor: string | undefined,
  padrao: number = INTERVALO_PADRAO_MS
): number {
  if (valor === undefined || valor.trim() === "") return padrao;
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return padrao;
  return Math.max(INTERVALO_MINIMO_MS, Math.floor(n));
}

export function intervalosDoWorker(env: Record<string, string | undefined> = process.env) {
  return {
    comentariosMs: intervaloMs(env.COMMENT_POLL_INTERVAL_MS),
    publicadorMs: intervaloMs(env.OPI_PUBLICADOR_INTERVAL_MS),
  };
}
