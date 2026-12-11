import { describe, expect, it } from "vitest";
import { clientIp } from "./request";

describe("clientIp", () => {
  it("pega o primeiro IP de x-forwarded-for", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "200.1.2.3, 10.0.0.1" }))).toBe("200.1.2.3");
  });
  it("aceita IPv6 e x-real-ip", () => {
    expect(clientIp(new Headers({ "x-real-ip": "2804:14c::1" }))).toBe("2804:14c::1");
  });
  it("ignora valores que não são IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "<script>" }))).toBeNull();
    expect(clientIp(new Headers())).toBeNull();
  });
});
