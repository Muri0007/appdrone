import { Plus, UserPlus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ClientFormDialog } from "@/components/cadastros/client-forms";
import { ClientSearch } from "@/components/cadastros/client-search";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { List, ListRow } from "@/components/ui/list";
import { EmptyState } from "@/components/ui/states";
import { requireMember } from "@/server/auth/organization";
import { searchClients } from "@/server/cadastros/clients";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.clients");
  return { title: t("title") };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const t = await getTranslations("pages.clients");
  const tc = await getTranslations("cadastros.clients");
  const { q: rawQuery } = await searchParams;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery)?.slice(0, 80).trim() ?? "";
  const { membership } = await requireMember();
  const list = await searchClients(membership.orgId, query);

  // Nenhum cliente na empresa: só o convite para cadastrar (um único botão principal na tela).
  if (!list.hasAny) {
    return (
      <>
        <PageHeader title={t("title")} />
        <EmptyState
          title={tc("emptyTitle")}
          description={tc("emptyBody")}
          icon={<UserPlus aria-hidden />}
          action={
            <ClientFormDialog>
              <Button variant="primary">
                <Plus aria-hidden />
                {tc("emptyAction")}
              </Button>
            </ClientFormDialog>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t("title")}>
        <ClientFormDialog>
          <Button variant="primary">
            <Plus aria-hidden />
            {tc("newClient")}
          </Button>
        </ClientFormDialog>
      </PageHeader>
      <div className="max-w-3xl">
        <ClientSearch initial={query} />
        <p className="mt-3 text-sm text-ink" role="status" aria-live="polite">
          {query ? tc("count", { count: list.total }) : null}
        </p>
        {list.items.length === 0 ? (
          <EmptyState
            className="mt-2"
            title={tc("noResultsTitle", { query })}
            description={tc("noResultsBody")}
            action={
              <ClientFormDialog initialName={query}>
                <Button>
                  <Plus aria-hidden />
                  {tc("noResultsAction", { query })}
                </Button>
              </ClientFormDialog>
            }
          />
        ) : (
          <>
            <List aria-label={tc("listLabel")} className="mt-1">
              {list.items.map((client) => {
                const place = [client.city, client.state].filter(Boolean).join("/");
                const properties = tc("rowProperties", { count: client.propertyCount });
                return (
                  <ListRow
                    key={client.id}
                    href={`/clientes/${client.id}`}
                    title={client.name}
                    detail={place ? tc("rowDetail", { place, properties }) : properties}
                  />
                );
              })}
            </List>
            {list.total > list.items.length ? (
              <p className="mt-3 text-ink">
                {tc("showing", { shown: list.items.length, total: list.total })}
              </p>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
