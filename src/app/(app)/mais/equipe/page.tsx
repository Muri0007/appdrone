import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { InviteDialog } from "@/components/team/invite-dialog";
import { PendingInviteActions } from "@/components/team/pending-invite-actions";
import { List, ListRow } from "@/components/ui/list";
import { Notice } from "@/components/ui/notice";
import { invitationStatus } from "@/domain/invitation";
import { roleAtLeast } from "@/domain/roles";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/server/auth/organization";
import { mailDriver } from "@/server/mail";
import { createClient } from "@/server/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("team");
  return { title: t("title") };
}

/** Equipe e convites (docs/F2-PLANO.md §5.11). Todos veem a equipe; titular e admin convidam e cancelam. */
export default async function TeamPage() {
  const { user, membership } = await requireMember();
  const t = await getTranslations("team");
  const canInvite = roleAtLeast(membership.role, "admin");
  const supabase = await createClient();

  const { data: members, error } = await supabase.rpc("organization_members", {
    p_org: membership.orgId,
  });
  if (error) throw new Error(`Falha ao ler a equipe: ${error.message}`);

  const invitations = canInvite
    ? ((
        await supabase
          .from("invitations")
          .select("id, email, role, expires_at, accepted_at, revoked_at")
          .eq("organization_id", membership.orgId)
          .is("accepted_at", null)
          .is("revoked_at", null)
          .order("created_at", { ascending: false })
      ).data ?? [])
    : [];

  return (
    <>
      <PageHeader title={t("title")} />
      <div className="flex flex-col gap-8">
        {canInvite ? (
          <div className="flex flex-col gap-4">
            <Notice tone="confirm">
              {mailDriver() === "local" ? t("mailLocal") : t("mailOff")}
            </Notice>
            <div>
              <InviteDialog />
            </div>
          </div>
        ) : (
          <p className="text-ink">{t("membersOnlyNote")}</p>
        )}

        <section aria-labelledby="pessoas" className="flex flex-col gap-3">
          <h2 id="pessoas" className="text-lg">
            {t("people")}
          </h2>
          <List>
            {(members ?? []).map((m) => (
              <ListRow
                key={m.user_id}
                title={
                  <>
                    {m.full_name ?? m.email}
                    {m.user_id === user.id ? (
                      <span className="font-normal"> ({t("you")})</span>
                    ) : null}
                  </>
                }
                detail={m.full_name ? m.email : undefined}
                trailing={<span className="text-ink">{t(`roles.${m.role}`)}</span>}
              />
            ))}
          </List>
          {(members ?? []).length <= 1 ? <p className="text-ink">{t("onlyYou")}</p> : null}
        </section>

        {canInvite && invitations.length > 0 ? (
          <section aria-labelledby="convites" className="flex flex-col gap-3">
            <h2 id="convites" className="text-lg">
              {t("pending")}
            </h2>
            <ul className="divide-y divide-line border-y border-line">
              {invitations.map((inv) => {
                const expired = invitationStatus(inv) === "expired";
                return (
                  // Chave pelo e-mail (só existe um convite pendente por e-mail): ao gerar link novo, o convite
                  // ganha outro id, e a linha precisa continuar a mesma para mostrar o link novo.
                  <li key={inv.email} className="flex flex-col gap-3 px-1 py-3">
                    <div className="flex items-start gap-4">
                      <span className="flex min-w-0 flex-col">
                        <span className="font-bold break-words text-ink">{inv.email}</span>
                        <span
                          className={expired ? "text-sm font-bold text-alert" : "text-sm text-ink"}
                        >
                          {t(expired ? "expiredOn" : "expiresOn", {
                            date: formatDate(inv.expires_at),
                          })}
                        </span>
                      </span>
                      <span className="ml-auto shrink-0 text-ink">{t(`roles.${inv.role}`)}</span>
                    </div>
                    <PendingInviteActions id={inv.id} email={inv.email} />
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
