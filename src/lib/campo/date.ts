/** Hoje no fuso de São Paulo, como o banco guarda (aaaa-mm-dd). */
export const todayISO = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

/** "2026-12-12" → "12/12". */
export const shortDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
