import { describe, expect, it } from "vitest";
import {
  INTERVALO_MINIMO_MS,
  INTERVALO_PADRAO_MS,
  intervaloMs,
  intervalosDoWorker,
} from "@/lib/opi/intervalos-worker";

describe("intervalos do worker (cota do Neon)", () => {
  it("sem variável, as duas rodadas usam o mesmo padrão de 15 min", () => {
    const r = intervalosDoWorker({});
    expect(r.comentariosMs).toBe(INTERVALO_PADRAO_MS);
    expect(r.publicadorMs).toBe(INTERVALO_PADRAO_MS);
    expect(INTERVALO_PADRAO_MS).toBe(15 * 60_000);
  });

  it("o padrão deixa o banco dormir (maior que os 5 min de suspensão do Neon)", () => {
    expect(INTERVALO_PADRAO_MS).toBeGreaterThan(5 * 60_000);
  });

  it("respeita a variável quando é válida", () => {
    const r = intervalosDoWorker({
      COMMENT_POLL_INTERVAL_MS: "600000",
      OPI_PUBLICADOR_INTERVAL_MS: "1200000",
    });
    expect(r.comentariosMs).toBe(600_000);
    expect(r.publicadorMs).toBe(1_200_000);
  });

  it("valor inválido, vazio, zero ou negativo cai no padrão", () => {
    for (const v of ["", "  ", "abc", "0", "-5", "NaN", "Infinity"]) {
      expect(intervaloMs(v)).toBe(INTERVALO_PADRAO_MS);
    }
  });

  it("nunca fica abaixo de 1 min", () => {
    expect(intervaloMs("1000")).toBe(INTERVALO_MINIMO_MS);
  });
});
