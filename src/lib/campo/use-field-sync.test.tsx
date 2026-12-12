import { act, renderHook, waitFor } from "@testing-library/react";
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openFieldDb } from "./db";
import { FIELD_USER_KEY } from "./device";
import { saveRecord } from "./outbox";
import { useFieldSync } from "./use-field-sync";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("envio do que foi salvo durante outro envio", () => {
  it("sai logo em seguida, sem esperar os 30 segundos", async () => {
    const db = openFieldDb("corrida");
    localStorage.setItem(FIELD_USER_KEY, "corrida");
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const posts: unknown[] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/sync")) {
        posts.push(init?.body);
        return Response.json({ results: [] });
      }
      await held;
      return Response.json({ userId: "corrida", jobs: [], records: [] });
    });
    const { result } = renderHook(() => useFieldSync());
    await waitFor(() => expect(result.current.db).not.toBeNull());

    await saveRecord(db, {
      kind: "extra",
      id: "00000000-0000-4000-8000-000000000001",
      jobId: "00000000-0000-4000-8000-000000000002",
      data: { description: "Diesel", amount: 1 },
    });
    await act(async () => void result.current.sync());
    expect(posts).toHaveLength(0);
    await act(async () => release());

    await waitFor(() => expect(posts).toHaveLength(1));
  });
});
