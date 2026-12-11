import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ChangeEmailForm } from "@/components/account/change-email-form";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { RevokeDeviceButton, SignOutOthersButton } from "@/components/account/device-actions";
import { NameForm } from "@/components/account/name-form";
import { SensitiveDialog } from "@/components/account/sensitive-dialog";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { List, ListRow } from "@/components/ui/list";
import { Notice } from "@/components/ui/notice";
import { formatDateTime } from "@/lib/format";
import { maskEmail } from "@/lib/mask";
import { describeUserAgent } from "@/lib/user-agent";
import { hasRecentLogin, requireUser } from "@/server/auth/session";
import { signOutAction } from "@/server/actions/auth";
import { authPageContext } from "@/server/page-context";
import { createClient } from "@/server/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: t("title") };
}

/**
 * Minha conta (T2.7, docs/F2-PLANO.md §5.12): seções em lista com divisores; excluir conta por último,
 * separada pelo contorno `alert`. Ações sensíveis pedem confirmação se o último login passou de 10 minutos.
 */
export default async function AccountPage({ searchParams }: PageProps<"/mais/conta">) {
  const sp = await searchParams;
  const user = await requireUser();
  const t = await getTranslations("account");
  const { nonce, siteKey } = await authPageContext();
  const supabase = await createClient();

  const [{ data: profile }, { data: sessions }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.rpc("my_sessions"),
  ]);

  const locked = !hasRecentLogin(user);
  const captcha = { siteKey, nonce };
  const masked = maskEmail(user.email);
  const currentSession = user.claims.session_id;
  const devices = (sessions ?? []).map((s) => {
    const { browser, os } = describeUserAgent(s.user_agent);
    const name =
      browser && os ? t("devices.on", { browser, os }) : (browser ?? os ?? t("devices.unknown"));
    return { ...s, name, current: s.id === currentSession };
  });
  const others = devices.filter((d) => !d.current);
  const motivo = typeof sp.motivo === "string" ? sp.motivo : undefined;

  return (
    <>
      <PageHeader title={t("title")} />
      {motivo === "confirmar" ? (
        <Notice tone="confirm" className="mb-6">
          {t("notices.reauth")}
        </Notice>
      ) : null}
      {motivo === "limite" ? (
        <Notice tone="confirm" className="mb-6">
          {t("notices.exportLimit")}
        </Notice>
      ) : null}

      <div className="flex flex-col divide-y divide-line border-y border-line">
        <section aria-labelledby="seus-dados" className="flex flex-col gap-5 py-6">
          <h2 id="seus-dados" className="text-lg">
            {t("profile.title")}
          </h2>
          <NameForm fullName={profile?.full_name ?? ""} />
          <div className="flex flex-col gap-3">
            <h3 className="font-bold text-ink">{t("profile.email")}</h3>
            <p className="break-words text-ink">{user.email}</p>
            <div>
              <SensitiveDialog
                locked={locked}
                label={t("email.change")}
                title={t("email.change")}
                description={t("email.text")}
                captcha={captcha}
                maskedEmail={masked}
              >
                <ChangeEmailForm />
              </SensitiveDialog>
            </div>
          </div>
        </section>

        <section aria-labelledby="senha" className="flex flex-col gap-3 py-6">
          <h2 id="senha" className="text-lg">
            {t("password.title")}
          </h2>
          <p className="max-w-prose text-ink">{t("password.text")}</p>
          <div>
            <SensitiveDialog
              locked={locked}
              label={t("password.change")}
              title={t("password.dialogTitle")}
              captcha={captcha}
              maskedEmail={masked}
              go={{ href: "/nova-senha", label: t("password.change") }}
            />
          </div>
        </section>

        <section aria-labelledby="aparelhos" className="flex flex-col gap-3 py-6">
          <h2 id="aparelhos" className="text-lg">
            {t("devices.title")}
          </h2>
          <List>
            {devices.map((d) => (
              <ListRow
                key={d.id}
                title={
                  <>
                    {d.name}
                    {d.current ? (
                      <span className="font-normal"> ({t("devices.thisDevice")})</span>
                    ) : null}
                  </>
                }
                detail={t("devices.lastActive", {
                  date: formatDateTime(d.updated_at ?? d.created_at),
                })}
                trailing={
                  d.current ? (
                    <form action={signOutAction}>
                      <Button type="submit" variant="secondary">
                        {t("devices.signOutThis")}
                      </Button>
                    </form>
                  ) : (
                    <RevokeDeviceButton id={d.id} name={d.name} />
                  )
                }
              />
            ))}
          </List>
          {others.length === 0 ? (
            <p className="text-ink">{t("devices.empty")}</p>
          ) : (
            <div className="flex flex-col gap-2">
              <div>
                <SignOutOthersButton />
              </div>
              <p className="text-sm text-ink">{t("devices.note")}</p>
            </div>
          )}
        </section>

        <section aria-labelledby="baixar-dados" className="flex flex-col gap-3 py-6">
          <h2 id="baixar-dados" className="text-lg">
            {t("data.title")}
          </h2>
          <p className="max-w-prose text-ink">{t("data.text")}</p>
          <div>
            <SensitiveDialog
              locked={locked}
              label={t("data.download")}
              title={t("data.dialogTitle")}
              captcha={captcha}
              maskedEmail={masked}
              go={{ href: "/mais/conta/exportar", label: t("data.ready"), download: true }}
            />
          </div>
        </section>
      </div>

      <section
        aria-labelledby="excluir-conta"
        className="mt-8 flex flex-col gap-3 rounded-app border-2 border-alert p-4"
      >
        <h2 id="excluir-conta" className="text-lg">
          {t("delete.title")}
        </h2>
        <p className="max-w-prose text-ink">{t("delete.text")}</p>
        <div>
          <SensitiveDialog
            locked={locked}
            variant="danger"
            label={t("delete.title")}
            title={t("delete.dialogTitle")}
            description={t("delete.text")}
            captcha={captcha}
            maskedEmail={masked}
          >
            <DeleteAccountForm email={user.email} />
          </SensitiveDialog>
        </div>
      </section>
    </>
  );
}
