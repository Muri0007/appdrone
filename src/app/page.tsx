import { redirect } from "next/navigation";

/** A página de venda chega na F13; até lá, "/" leva ao app. */
export default function Home() {
  redirect("/inicio");
}
