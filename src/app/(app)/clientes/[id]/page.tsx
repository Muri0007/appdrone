import { MapPin, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  ClientFormDialog,
  PropertyFormDialog,
  RemoveClientButton,
} from "@/components/cadastros/client-forms";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { geoLink } from "@/domain/cadastros/client-rows";
import { formatNumber } from "@/lib/format";
import { requireMember } from "@/server/auth/organization";
import { loadClient } from "@/server/cadastros/clients";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.clients");
  return { title: t("title") };
}

const linkClass =
  "inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations("cadastros.clients");
  const { membership } = await requireMember();
  const client = await loadClient(membership.orgId, id);
  if (!client) notFound();
  const v = client.values;
  const place = [v.city, v.state].filter(Boolean).join("/");

  const data: { key: string; label: string; value: React.ReactNode }[] = [
    {
      key: "phone",
      label: t("phone"),
      value: v.phone ? (
        <a className={linkClass} href={`tel:${v.phone.replace(/[^\d+]/g, "")}`}>
          {v.phone}
        </a>
      ) : null,
    },
    {
      key: "email",
      label: t("email"),
      value: v.email ? (
        <a className={`${linkClass} break-all`} href={`mailto:${v.email}`}>
          {v.email}
        </a>
      ) : null,
    },
    { key: "taxId", label: t("taxId"), value: v.taxId || null },
    { key: "place", label: t("city"), value: place || null },
    {
      key: "notes",
      label: t("notes"),
      value: v.notes ? <span className="whitespace-pre-line">{v.notes}</span> : null,
    },
  ].filter((row) => row.value !== null);

  return (
    <>
      <Link href="/clientes" className={linkClass}>
        {t("back")}
      </Link>
      <PageHeader title={v.name}>
        <ClientFormDialog client={client}>
          <Button>
            <Pencil aria-hidden />
            {t("edit")}
          </Button>
        </ClientFormDialog>
      </PageHeader>

      <div className="lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-10">
        <section aria-labelledby="client-data" className="max-lg:mb-8">
          <h2 id="client-data" className="text-xl">
            {t("dataTitle")}
          </h2>
          {data.length > 0 ? (
            <dl className="mt-3 divide-y divide-line border-y border-line">
              {data.map((row) => (
                <div key={row.key} className="py-2">
                  <dt className="text-sm text-ink">{row.label}</dt>
                  <dd className="font-bold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </section>

        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="client-properties">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="client-properties" className="text-xl">
                {t("properties.title")}
              </h2>
              {client.properties.length > 0 ? (
                <div className="ml-auto">
                  <PropertyFormDialog
                    clientId={client.id}
                    defaultPlace={{ city: v.city, state: v.state }}
                  >
                    <Button>
                      <Plus aria-hidden />
                      {t("properties.add")}
                    </Button>
                  </PropertyFormDialog>
                </div>
              ) : null}
            </div>
            {client.properties.length === 0 ? (
              <div className="mt-3 flex flex-col items-start gap-2 border-y border-line py-5">
                <p className="font-bold text-ink">{t("properties.emptyTitle")}</p>
                <p className="max-w-prose text-ink">{t("properties.emptyBody")}</p>
                <PropertyFormDialog
                  clientId={client.id}
                  defaultPlace={{ city: v.city, state: v.state }}
                >
                  <Button variant="primary">
                    <Plus aria-hidden />
                    {t("properties.add")}
                  </Button>
                </PropertyFormDialog>
              </div>
            ) : (
              <ul
                aria-label={t("properties.title")}
                className="mt-3 divide-y divide-line border-y border-line"
              >
                {client.properties.map((p) => {
                  const where = [p.values.city, p.values.state].filter(Boolean).join("/");
                  const area =
                    p.values.areaHa === null ? null : formatNumber(p.values.areaHa, { max: 2 });
                  const detail =
                    where && area
                      ? t("properties.detailArea", { place: where, area })
                      : area
                        ? t("properties.detailAreaOnly", { area })
                        : where;
                  return (
                    <li key={p.id} className="flex items-center gap-2">
                      <PropertyFormDialog clientId={client.id} property={p}>
                        <button
                          type="button"
                          className="flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center px-1 py-2 text-left hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700"
                        >
                          <span className="font-bold text-pretty text-ink">{p.values.name}</span>
                          {detail ? <span className="text-sm text-ink">{detail}</span> : null}
                        </button>
                      </PropertyFormDialog>
                      {p.latitude !== null && p.longitude !== null ? (
                        <a
                          href={geoLink(p.latitude, p.longitude, p.values.name)}
                          aria-label={t("properties.viewOnMapFor", { name: p.values.name })}
                          className={`${linkClass} shrink-0 gap-1 px-2`}
                        >
                          <MapPin className="size-4" aria-hidden />
                          {t("properties.viewOnMap")}
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="client-services">
            <h2 id="client-services" className="text-xl">
              {t("services.title")}
            </h2>
            <div className="mt-3 border-y border-line py-5">
              <p className="font-bold text-ink">{t("services.emptyTitle")}</p>
              <p className="max-w-prose text-ink">{t("services.emptyBody")}</p>
            </div>
          </section>
        </div>
      </div>

      <div className="mt-12 border-t border-line pt-4">
        <RemoveClientButton id={client.id} />
      </div>
    </>
  );
}
