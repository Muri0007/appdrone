import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "./gallery";

export const metadata: Metadata = { title: "Componentes", robots: { index: false } };

/** Galeria de componentes (T1.9). Só em desenvolvimento: em produção responde 404. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
