import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { AcceptInvitationForm } from "@/components/team/accept-invitation-form";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { formatDate } from "@/lib/format";
import { maskEmail } from "@/lib/mask";
import { signOutAction } from "@/server/actions/auth";
import { getSessionUser } from "@/server/auth/session";
import { invitationPreview } from "@/server/invitations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("invite");
  return { title: t("title"), robots: { index: false } };
}

const LINK =
  "inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4";

/** Aceitar convite (docs/F2-PLANO.md §5.10). O link é o próprio segredo; sem ele, nenhum convite aparece. */
export default async function InvitationPage({ params }: PageProps<"/convite/[token]">) {
  const { token } = await params;
  const t = await getTranslations("invite");
  const tRoles = await getTranslations("team.roles");
  const [invite, user] = await Promise.all([invitationPreview(token), getSessionUser()]);
  const here = `/convite/${token}`;

  if (!invite || invite.status !== "pending") {
    const key = !invite
      ? "notFound"
      : ({ expired: "expired", revoked: "revoked", used: "used" } as const)[
          invite.status as "expired" | "revoked" | "used"
        ];
    return (
      <>
        <AuthHeading title={t("title")} />
        <Notice tone="confirm">{t(key)}</Notice>
        <Link href={user ? "/inicio" : "/entrar"} className={LINK}>
          {user ? t("goHome") : t("signIn")}
        </Link>
      </>
    );
  }

  const role = tRoles(invite.role).toLowerCase();
  const intro = invite.inviterName
    ? t("intro", { inviter: invite.inviterName, org: invite.orgName, role })
    : t("introNoInviter", { org: invite.orgName, role });
  const sameEmail = user && user.email.toLowerCase() === invite.email.toLowerCase();

  return (
    <>
      <AuthHeading title={t("title")}>
        <p>{intro}</p>
        <p>{t("validUntil", { date: formatDate(invite.expiresAt) })}</p>
      </AuthHeading>

      {sameEmail ? <AcceptInvitationForm token={token} /> : null}

      {user && !sameEmail ? (
        <>
          <Notice tone="confirm">{t("otherEmail", { email: maskEmail(invite.email) })}</Notice>
          <form action={signOutAction}>
            <input type="hidden" name="next" value={here} />
            <Button type="submit" variant="primary" className="w-full">
              {t("signOut")}
            </Button>
          </form>
        </>
      ) : null}

      {!user ? (
        <div className="flex flex-col gap-3">
          <p className="text-ink">{t("signUpHelp", { email: maskEmail(invite.email) })}</p>
          <Button asChild variant="primary" className="w-full">
            <Link href={`/criar-conta?next=${encodeURIComponent(here)}`}>{t("signUp")}</Link>
          </Button>
          <Button asChild variant="secondary" className="w-full">
            <Link href={`/entrar?next=${encodeURIComponent(here)}`}>{t("signIn")}</Link>
          </Button>
        </div>
      ) : null}
    </>
  );
}
