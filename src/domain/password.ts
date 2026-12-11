/**
 * Política de senha (ADR-0016 §11): mínimo 10 caracteres, sem regra de "maiúscula + símbolo" (orientação atual do NIST),
 * e recusa de senhas óbvias. Roda no cliente (aviso na hora) e no servidor (decide).
 */
export const PASSWORD_MIN = 10;
/** Limite do bcrypt usado pelo Supabase: além disso, o resto da senha é ignorado. */
export const PASSWORD_MAX = 72;

/** Senhas de 10+ caracteres que aparecem nas listas de vazamentos (inclui variações em português). */
const COMMON = new Set([
  "1234567890",
  "0987654321",
  "1122334455",
  "1234512345",
  "1111111111",
  "0000000000",
  "1231231231",
  "qwertyuiop",
  "1q2w3e4r5t",
  "1qaz2wsx3edc",
  "q1w2e3r4t5",
  "zaq12wsxcde",
  "asdfghjkl1",
  "qwerty1234",
  "qwerty12345",
  "password12",
  "password123",
  "password1234",
  "passw0rd123",
  "iloveyou12",
  "iloveyou123",
  "princess12",
  "sunshine12",
  "football12",
  "baseball12",
  "welcome123",
  "abc1234567",
  "abcd123456",
  "senha12345",
  "senha123456",
  "minhasenha",
  "minhasenha1",
  "minhasenha123",
  "mudar12345",
  "trocar1234",
  "brasil1234",
  "brasil12345",
  "flamengo123",
  "corinthians",
  "palmeiras1",
  "saopaulo123",
  "gremio1234",
  "vasco12345",
  "cruzeiro123",
  "deusefiel1",
  "jesuscristo",
  "jesus12345",
  "euteamo123",
  "123mudar123",
  "admin12345",
  "administrador",
  "teste12345",
  "teste123456",
  "agrocusto1",
  "agrocusto123",
]);

/** Palavras que, com números/símbolos em volta, viram senha fraca ("senha2026!", "agrocusto10"). */
const OBVIOUS_WORDS = [
  "senha",
  "password",
  "passw0rd",
  "agrocusto",
  "drone",
  "agras",
  "brasil",
  "admin",
  "qwerty",
  "mudar",
  "trocar",
  "teste",
  "iloveyou",
  "welcome",
  "fazenda",
  "soja",
  "milho",
  "abc",
];

const KEYBOARD_ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

function isSequential(s: string): boolean {
  if (s.length < 6) return false;
  const codes = [...s].map((c) => c.charCodeAt(0));
  const step = codes[1] - codes[0];
  if (Math.abs(step) !== 1) return false;
  return codes.every((c, i) => i === 0 || c - codes[i - 1] === step);
}

export type PasswordIssue = "too-short" | "too-long" | "common";

/** Problemas da senha (lista vazia = aceita). `email` ajuda a recusar senhas feitas com o próprio e-mail. */
export function passwordIssues(password: string, email?: string): PasswordIssue[] {
  const issues: PasswordIssue[] = [];
  if ([...password].length < PASSWORD_MIN) issues.push("too-short");
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) issues.push("too-long");
  if (isCommonPassword(password, email)) issues.push("common");
  return issues;
}

export function isCommonPassword(password: string, email?: string): boolean {
  const p = password.toLowerCase().replace(/\s+/g, "");
  if (p.length === 0) return false;
  if (COMMON.has(p)) return true;
  if (new Set(p).size <= 2) return true; // "aaaaaaaaaa", "ababababab"
  if (isSequential(p) || isSequential([...p].reverse().join(""))) return true;
  if (
    KEYBOARD_ROWS.some((row) => p.length >= 8 && (row.includes(p) || p.includes(row.slice(0, 8))))
  ) {
    return true;
  }
  if (/^[^a-z]+$/.test(p)) return true; // só números/símbolos (telefone, data, CPF)
  const letters = p.replace(/[^a-z]/g, "");
  if (OBVIOUS_WORDS.includes(letters)) return true; // palavra óbvia + números/símbolos
  const local = email
    ?.split("@")[0]
    ?.toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (local && local.length >= 4 && p.includes(local)) return true;
  return false;
}
