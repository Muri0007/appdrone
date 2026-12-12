import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithIntl } from "@/test/render";
import { SyncChipView, type SyncView } from "./sync-chip";

const base: SyncView = { state: "idle", pending: 0, needsYou: 0, sent: 0, total: 0, online: true };
const show = (patch: Partial<SyncView>, onSend = vi.fn()) =>
  renderWithIntl(<SyncChipView view={{ ...base, ...patch }} onSend={onSend} />);

describe("indicador de envio do campo", () => {
  it.each([
    [{}, "Tudo enviado"],
    [{ pending: 1 }, "1 lançamento para enviar"],
    [{ pending: 3 }, "3 lançamentos para enviar"],
    [{ state: "sending" as const, pending: 4, sent: 1, total: 5 }, "Enviando 2 de 5…"],
    [{ online: false, pending: 2 }, "Sem internet. 2 lançamentos guardados neste aparelho."],
    [{ online: false }, "Sem internet. Pode continuar lançando."],
    [{ needsYou: 1, pending: 1 }, "1 lançamento precisa de você"],
    [
      { state: "signed-out" as const, pending: 4 },
      "Entre de novo para enviar. 4 lançamentos guardados neste aparelho.",
    ],
    [{ state: "error" as const, pending: 1 }, "Não consegui enviar. Vou tentar de novo."],
  ])("%o diz %s", (patch, text) => {
    show(patch);
    expect(screen.getByRole("status")).toHaveTextContent(text);
  });

  it("com pendência e internet, oferece 'Enviar agora'", async () => {
    const onSend = vi.fn();
    show({ pending: 2 }, onSend);
    await userEvent.click(screen.getByRole("button", { name: "Enviar agora" }));
    expect(onSend).toHaveBeenCalledOnce();
  });

  it("sem pendência ou sem internet não oferece o botão", () => {
    show({ online: false, pending: 2 });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
