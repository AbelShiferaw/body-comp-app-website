import "server-only";

import { WAITLIST_CONSENT_VERSION } from "./site";
import type { WaitlistEntry } from "./waitlist-form";

export type SaveResult = "saved" | "not_configured" | "captcha_failed" | "rate_limited" | "failed";

/**
 * Posts the entry to the `join-waitlist` Supabase edge function (see
 * body-comp-app `supabase/functions/join-waitlist`) with the publishable key.
 * The function checks the Turnstile token, rate-limits per visitor and adds
 * the email through `join_waitlist()`; it answers the same way for an email
 * that is already listed, so the response never reveals who signed up.
 */
export async function saveWaitlistEntry(
  entry: WaitlistEntry,
  captchaToken: string | null,
  visitorIp: string | null,
): Promise<SaveResult> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "not_configured";

  try {
    const res = await fetch(`${url}/functions/v1/join-waitlist`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...(visitorIp ? { "x-visitor-ip": visitorIp } : {}),
      },
      body: JSON.stringify({
        email: entry.email,
        platform: entry.platform,
        dexa: entry.dexa,
        consent_version: WAITLIST_CONSENT_VERSION,
        captcha_token: captchaToken,
      }),
      cache: "no-store",
    });
    if (res.ok) return "saved";
    if (res.status === 403) return "captcha_failed";
    if (res.status === 429) return "rate_limited";
    // Status only: never log the email.
    console.error(`[waitlist] join-waitlist failed with HTTP ${res.status}`);
    return "failed";
  } catch (error) {
    console.error(
      "[waitlist] join-waitlist threw",
      error instanceof Error ? error.name : "unknown",
    );
    return "failed";
  }
}
