/** Papéis na empresa (CLAUDE.md §6). A ordem vai do maior para o menor poder. */
export const ORG_ROLES = ["owner", "admin", "member"] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

/** `role` tem pelo menos o poder de `min`? (owner ≥ admin ≥ member) */
export function roleAtLeast(role: OrgRole, min: OrgRole): boolean {
  return ORG_ROLES.indexOf(role) <= ORG_ROLES.indexOf(min);
}
