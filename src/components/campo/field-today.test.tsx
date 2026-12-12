import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { todayISO } from "@/lib/campo/date";
import { type FieldDb, openFieldDb } from "@/lib/campo/db";
import { applyPackage } from "@/lib/campo/outbox";
import { renderWithIntl } from "@/test/render";
import { FieldContext } from "./field-sync";
import { FieldToday } from "./field-today";

let n = 0;
let db: FieldDb;
const sync = vi.fn();
const JOB = "00000000-0000-4000-8000-000000000001";
beforeEach(async () => {
  db = openFieldDb(`tela-${(n += 1)}`);
  await applyPackage(db, {
    jobs: [
      {
        id: JOB,
        title: "Soja 2026",
        status: "approved",
        areaHa: 200,
        clientName: "João",
        propertyName: "Boa Vista",
      },
    ],
    records: [],
  });
});
const show = (value: { db: FieldDb | null; ready?: boolean }) =>
  renderWithIntl(
    <FieldContext.Provider value={{ ready: true, sync, ...value }}>
      <FieldToday />
    </FieldContext.Provider>,
  );

describe("Hoje no campo", () => {
  it("sem nada baixado no aparelho, diz o que fazer", () => {
    show({ db: null });
    expect(screen.getByText("Abra esta tela com internet uma vez")).toBeInTheDocument();
  });

  it("lançar o dia: digita os hectares, salva, e o botão principal vira '+ Aplicação'", async () => {
    show({ db });
    await userEvent.click(await screen.findByRole("button", { name: "Lançar o dia" }));
    await userEvent.type(screen.getByLabelText(/Hectares de hoje/), "86");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(async () => expect(await db.ops.count()).toBe(1));
    const [saved] = await db.records.toArray();
    expect(saved.data).toMatchObject({ day: todayISO(), hectares: 86, is_field_day: true });
    expect(sync).toHaveBeenCalled();
    expect(
      await screen.findByText("86 ha", { selector: "[data-testid=day-number]" }),
    ).toBeVisible();
    expect(screen.getByText("86 de 200 ha")).toBeInTheDocument();
    expect(screen.getByText("Pendente")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Lançar o dia" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aplicação" })).toBeInTheDocument();
  });

  it("sem hectares não grava e explica", async () => {
    show({ db });
    await userEvent.click(await screen.findByRole("button", { name: "Lançar o dia" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Informe os hectares do dia.")).toBeInTheDocument();
    expect(await db.ops.count()).toBe(0);
  });

  it("lança um imprevisto", async () => {
    show({ db });
    await userEvent.click(await screen.findByRole("button", { name: "Imprevisto" }));
    await userEvent.type(screen.getByLabelText("O que foi"), "Diesel a mais");
    await userEvent.type(screen.getByLabelText("Valor"), "120");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(async () => expect(await db.ops.count()).toBe(1));
    expect((await db.records.toArray())[0].data).toMatchObject({
      description: "Diesel a mais",
      amount: 120,
      stage: "during",
      occurred_on: todayISO(),
    });
  });
});
