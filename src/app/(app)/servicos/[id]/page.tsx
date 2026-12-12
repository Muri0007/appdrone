import { redirect } from "next/navigation";

export default async function JobPage({ params }: PageProps<"/servicos/[id]">) {
  const { id } = await params;
  redirect(`/servicos/${id}/editar/antes`);
}
