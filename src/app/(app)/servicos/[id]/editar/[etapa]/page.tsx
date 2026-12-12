import { notFound } from "next/navigation";
import { StepForm } from "@/components/servicos/step-form";
import { SLUG_STEPS } from "@/components/servicos/step-config";

export default async function StepPage({ params }: PageProps<"/servicos/[id]/editar/[etapa]">) {
  const { etapa } = await params;
  const stage = SLUG_STEPS[etapa as keyof typeof SLUG_STEPS];
  if (!stage) notFound();
  return <StepForm stage={stage} />;
}
