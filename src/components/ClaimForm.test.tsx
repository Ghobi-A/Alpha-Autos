import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ClaimForm from "./ClaimForm";

/*
 * The form's promises to the customer:
 *  - it says "sent" only when the provider confirms it;
 *  - on any failure it says plainly that delivery is unconfirmed, keeps what they typed and offers other routes;
 *  - it never sends twice from a double click.
 * No request leaves the test: fetch is mocked.
 */

const ok = () => new Response(JSON.stringify({ success: "true" }), { status: 200 });
const notActivated = () => new Response(JSON.stringify({ success: "false", message: "This form needs Activation." }), { status: 200 });

let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup(props: Parameters<typeof ClaimForm>[0] = {}) {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(<ClaimForm {...props} />);
  return user;
}

async function fillMot(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText("What do you need?"), "mot");
  await user.type(screen.getByLabelText("Full name"), "Sam Taylor");
  await user.type(screen.getByLabelText("Contact number"), "07700 900123");
  await user.type(screen.getByLabelText("Your vehicle registration"), "ab12cde");
}

const submit = () => screen.getByRole("button", { name: /send my details|try again/i });

describe("ClaimForm", () => {
  it("lists every problem, marks the fields and sends nothing when details are missing", async () => {
    const user = setup();
    await user.click(submit());
    const summary = await screen.findByRole("alert");
    expect(within(summary).getByText(/check these 5 details/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Full name")).toHaveAccessibleDescription(/enter your full name/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides accident questions for other enquiries", async () => {
    const user = setup();
    expect(screen.getByLabelText("Accident date")).toBeVisible();
    await user.selectOptions(screen.getByLabelText("What do you need?"), "mot");
    expect(screen.queryByLabelText("Accident date")).not.toBeVisible();
  });

  it("confirms with a reference only after the provider reports success", async () => {
    fetchMock.mockImplementation(async () => ok());
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    const heading = await screen.findByRole("heading", { name: /your details have been sent/i });
    expect(heading).toHaveFocus();
    expect(screen.getByText(/^AA-\d{6}-[A-Z0-9]{4}$/)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toMatchObject({ "Enquiry type": "MOT", "Full name": "Sam Taylor", "Vehicle registration": "AB12 CDE" });
    expect(body["Accident date"]).toBeUndefined();
  });

  it("says plainly that delivery is unconfirmed when the provider answers 200 but rejects it, and keeps the details", async () => {
    fetchMock.mockImplementation(async () => notActivated());
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/delivery has not been confirmed/i);
    expect(within(alert).getByRole("link", { name: /020 3051 7633/ })).toHaveAttribute("href", "tel:+442030517633");
    expect(within(alert).getByRole("link", { name: /email these details/i }).getAttribute("href")).toMatch(/^mailto:/);
    expect(screen.queryByText(/have been sent/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveValue("Sam Taylor");
    expect(submit()).toHaveTextContent(/try again/i);
  });

  it.each([
    ["a server error", () => Promise.resolve(new Response("error", { status: 500 }))],
    ["a network failure", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("reports %s as unconfirmed", async (_label, impl) => {
    fetchMock.mockImplementation(impl);
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    expect(await screen.findByRole("alert")).toHaveTextContent(/has not been confirmed/i);
  });

  it("reports a timeout as unconfirmed", async () => {
    fetchMock.mockImplementation((_url, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    }));
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    await act(() => vi.advanceTimersByTimeAsync(16000));
    expect(await screen.findByRole("alert")).toHaveTextContent(/took too long/i);
  });

  it("sends once however many times the button is pressed", async () => {
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise((r) => { resolve = r; }));
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    expect(await screen.findByText(/sending your details/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /sending/i }));
    await user.click(screen.getByRole("button", { name: /sending/i }));
    resolve(ok());
    await screen.findByRole("heading", { name: /have been sent/i });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("warns before sending the same details again", async () => {
    fetchMock.mockImplementation(async () => ok());
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    await user.click(await screen.findByRole("button", { name: /send another enquiry/i }));
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    expect(await screen.findByRole("alert")).toHaveTextContent(/already sent these details/i);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /send them again anyway/i }));
    await screen.findByRole("heading", { name: /have been sent/i });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("holds a very fast submission back instead of rejecting it", async () => {
    fetchMock.mockImplementation(async () => ok());
    const user = setup();
    await fillMot(user);
    await user.click(submit());
    expect(fetchMock).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await screen.findByRole("heading", { name: /have been sent/i });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("never claims success when the hidden spam field is filled", async () => {
    const user = setup();
    await fillMot(user);
    const honey = document.querySelector<HTMLInputElement>('input[name="_honey"]')!;
    honey.value = "autofilled";
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    expect(await screen.findByRole("alert")).toHaveTextContent(/has not been confirmed/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the native form to the same-origin claim handler", () => {
    setup();
    const form = document.querySelector("form")!;
    expect(form).toHaveAttribute("method", "POST");
    expect(form).toHaveAttribute("action", "/api/claim");
    expect(form.querySelector('input[name="_next"]')).toBeNull();
  });

  it("reuses the reference after a lost response", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(ok());
    const user = setup();
    await fillMot(user);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(submit());
    await screen.findByRole("alert");
    await user.click(submit());
    await screen.findByRole("heading", { name: /have been sent/i });
    const payloads = fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    expect(payloads).toHaveLength(2);
    expect(payloads[0].Reference).toMatch(/^AA-/);
    expect(payloads[1]).toEqual(payloads[0]);
  });

  it("preselects the enquiry type it was given", () => {
    setup({ defaultType: "engineers-report" });
    expect(screen.getByLabelText("What do you need?")).toHaveValue("engineers-report");
  });
});
