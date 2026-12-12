// @vitest-environment node
import { describe, expect, it } from "vitest";
import { toRecords } from "./package-rows";

describe("linhas do banco para o pacote do aparelho", () => {
  it("separa identificação e versão dos campos que a pessoa edita", () => {
    const [record] = toRecords("field_log", [
      { id: "e1", job_id: "j1", version: 3, day: "2026-12-12", hectares: 86, weather: null },
    ]);
    expect(record).toMatchObject({ kind: "field_log", id: "e1", jobId: "j1", version: 3 });
    expect(record.data).toMatchObject({ day: "2026-12-12", hectares: 86, weather: null });
    expect(record.data).not.toHaveProperty("id");
    expect(record.data).not.toHaveProperty("job_id");
  });
});
