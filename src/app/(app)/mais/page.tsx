import { SignOutButton } from "@/components/campo/sign-out-button";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { OrgSwitcher } from "@/components/shell/org-switcher";
import { Badge } from "@/components/ui/badge";
import { List, ListRow } from "@/components/ui/list";
import { signOutAction } from "@/server/actions/auth";
import { isStepDone, pendingSteps, stepExamples } from "@/domain/cadastros/checklist";
import { getMemberships, requireMember } from "@/server/auth/organization";
import { loadChecklist } from "@/server/cadastros/checklist";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.more");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("pages.more");
  const { user, membership } = await requireMember();
  const orgs = (await getMemberships(user.id)).map((m) => ({ id: m.orgId, name: m.orgName }));
  const items = ["parameters", "equipment", "quote", "account", "team", "plans"] as const;
  // Em que pé está cada cadastro (mesma regra do checklist do Início).
  const steps = await loadChecklist(membership.orgId);
  const settings = steps.find((s) => s.id === "settings");
  const equipmentSteps = steps.filter((s) => s.id !== "settings");
  const settingsBadge =
    settings && isStepDone(settings) ? (
      <Badge role="ok">{t("reviewed")}</Badge>
    ) : (
      <Badge role="confirm">
        {t("examples", { count: settings ? stepExamples(settings) : 0 })}
      </Badge>
    );
  const equipmentPending = pendingSteps(equipmentSteps);
  const equipmentBadge =
    equipmentPending === 0 ? (
      <Badge role="ok">{t("reviewed")}</Badge>
    ) : (
      <Badge role="confirm">{t("pending", { count: equipmentPending })}</Badge>
    );
  return (
    <>
      <PageHeader title={t("title")} />
      {/* No celular a troca de empresa fica aqui (no computador, na faixa lateral). */}
      {orgs.length > 1 ? (
        <section aria-labelledby="empresa-ativa" className="mb-6 flex flex-col gap-2 lg:hidden">
          <h2 id="empresa-ativa" className="text-lg">
            {t("activeOrganization")}
          </h2>
          <div className="rounded-app border-2 border-line-strong px-1 py-1">
            <OrgSwitcher orgs={orgs} currentId={membership.orgId} />
          </div>
        </section>
      ) : null}
      <List>
        {items.map((k) =>
          k === "team" ? (
            <ListRow key={k} title={t(k)} detail={t("teamDetail")} href="/mais/equipe" />
          ) : k === "parameters" ? (
            <ListRow
              key={k}
              title={t(k)}
              detail={t("parametersDetail")}
              href="/mais/parametros"
              trailing={settingsBadge}
            />
          ) : k === "equipment" ? (
            <ListRow
              key={k}
              title={t(k)}
              detail={t("equipmentDetail")}
              href="/mais/equipamentos"
              trailing={equipmentBadge}
            />
          ) : k === "quote" ? (
            <ListRow key={k} title={t(k)} detail={t("quoteDetail")} href="/mais/proposta" />
          ) : k === "account" ? (
            <ListRow key={k} title={t(k)} detail={t("accountDetail")} href="/mais/conta" />
          ) : (
            <ListRow key={k} title={t(k)} detail={t("soon")} />
          ),
        )}
      </List>
      <form action={signOutAction} className="mt-8">
        <SignOutButton variant="secondary" className="w-full md:w-auto">
          {t("signOut")}
        </SignOutButton>
      </form>
    </>
  );
}
