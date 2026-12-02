import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { saveWaitlistEntry } from "../waitlist";

const entry = { email: "a@b.co", platform: "ios" as const, dexa: null };

describe("saveWaitlistEntry", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("SUPABASE_URL", "https://ref.supabase.co");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x");
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it("posts the entry, token and visitor IP to join-waitlist", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await saveWaitlistEntry(entry, "tok", "203.0.113.7")).toBe("saved");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://ref.supabase.co/functions/v1/join-waitlist");
    expect(init.headers["x-visitor-ip"]).toBe("203.0.113.7");
    expect(init.headers.apikey).toBe("sb_publishable_x");
    expect(JSON.parse(init.body)).toMatchObject({
      email: "a@b.co",
      platform: "ios",
      dexa: null,
      captcha_token: "tok",
    });
  });

  it.each([
    [403, "captcha_failed"],
    [429, "rate_limited"],
    [500, "failed"],
  ])("maps HTTP %i to %s", async (status, result) => {
    fetchMock.mockResolvedValue(new Response("{}", { status }));
    expect(await saveWaitlistEntry(entry, null, null)).toBe(result);
  });

  it("never logs the email", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
    await saveWaitlistEntry(entry, null, null);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("a@b.co");
  });

  it("is not configured without Supabase env", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    expect(await saveWaitlistEntry(entry, null, null)).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
