import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openFieldDb } from "@/lib/campo/db";
import { saveRecord } from "@/lib/campo/outbox";
import { FIELD_USER_KEY } from "@/lib/campo/device";
import { renderWithIntl } from "@/test/render";
import { SignOutButton } from "./sign-out-button";

let n = 0;
let userId = "";
const submitted = vi.fn();
beforeEach(() => {
  userId = `sair-${(n += 1)}`;
  localStorage.setItem(FIELD_USER_KEY, userId);
  submitted.mockClear();
});
const show = () =>
  renderWithIntl(
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitted();
      }}
    >
      <SignOutButton variant="secondary">Sair da conta</SignOutButton>
    </form>,
  );
const pendingEntry = () =>
  saveRecord(openFieldDb(userId), {
    kind: "field_log",
    id: "e1",
    jobId: "j1",
    data: { day: "2026-12-12", hectares: 86 },
  });

describe("sair com o campo no aparelho", () => {
  it("sem pendência: sai e apaga os dados do aparelho", async () => {
    show();
    await userEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    await waitFor(() => expect(submitted).toHaveBeenCalledOnce());
    expect(localStorage.getItem(FIELD_USER_KEY)).toBeNull();
  });

  it("com pendência: avisa e, se a pessoa desiste, nada se apaga", async () => {
    await pendingEntry();
    show();
    await userEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent(
      "Há 1 lançamento que ainda não foi enviado. Se sair, ele some deste aparelho.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Continuar aqui" }));
    expect(submitted).not.toHaveBeenCalled();
    expect(await openFieldDb(userId).ops.count()).toBe(1);
  });

  it("com pendência: se confirma, apaga e sai", async () => {
    await pendingEntry();
    show();
    await userEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    await userEvent.click(await screen.findByRole("button", { name: "Sair e apagar" }));
    await waitFor(() => expect(submitted).toHaveBeenCalledOnce());
    expect(await openFieldDb(userId).ops.count()).toBe(0);
  });
});
