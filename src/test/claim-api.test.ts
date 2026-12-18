import { afterEach, beforeEach, expect, it, vi } from "vitest";
// The deployed Vercel entry point is plain JavaScript.
// @ts-expect-error This project does not emit declarations for server JS.
import handler from "../../api/claim.js";

const deliver = vi.fn<typeof fetch>();
const form = { full_name: "Example QA", phone: "07700900000", car_reg: "AB12 ABC" };
beforeEach(() => {
  deliver.mockReset();
  vi.stubGlobal("fetch", deliver);
  vi.stubEnv("RESEND_API_KEY", "mock-only");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function send(body: object | string) {
  const res = {
    setHeader: vi.fn(), status: vi.fn().mockReturnThis(),
    json: vi.fn(), send: vi.fn(), redirect: vi.fn(),
  };
  const type = typeof body === "string" ? "application/x-www-form-urlencoded" : "application/json";
  await handler({ method: "POST", body, headers: { "content-type": type } }, res);
  return res;
}

it("only redirects native submissions after provider acceptance", async () => {
  deliver.mockResolvedValueOnce(Response.json({ id: "accepted" }));
  const res = await send(new URLSearchParams(form).toString());
  expect(res.redirect).toHaveBeenCalledWith(303, "/thanks/");
});

it("keeps retries stable and separates new references and changes", async () => {
  deliver.mockRejectedValueOnce(new Error("timeout")).mockImplementation(async () => Response.json({ id: "ok" }));
  const first = { ...form, reference: "AA-QA-1" };
  expect((await send(first)).status).toHaveBeenCalledWith(502);
  expect((await send(first)).json).toHaveBeenCalledWith({ success: true });
  await send({ ...first, notes: "Updated" });
  await send({ ...first, reference: "AA-QA-2" });
  const keys = deliver.mock.calls.map(([, init]) => new Headers(init?.headers).get("Idempotency-Key"));
  expect(keys[0]).toMatch(/^claim\/[0-9a-f]{64}$/);
  expect(keys[1]).toBe(keys[0]);
  expect(new Set(keys).size).toBe(3);
});

it("rejects missing configuration, missing IDs and provider errors", async () => {
  vi.stubEnv("RESEND_API_KEY", "");
  expect((await send(form)).status).toHaveBeenCalledWith(503);
  expect(deliver).not.toHaveBeenCalled();
  vi.stubEnv("RESEND_API_KEY", "mock-only");
  for (const status of [200, 422]) {
    deliver.mockResolvedValueOnce(Response.json({}, { status }));
    expect((await send(form)).status).toHaveBeenCalledWith(502);
  }
});
