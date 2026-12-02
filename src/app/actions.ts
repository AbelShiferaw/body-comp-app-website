"use server";

import { headers } from "next/headers";

import { saveWaitlistEntry } from "@/lib/waitlist";
import { parseWaitlistForm } from "@/lib/waitlist-form";

export type WaitlistState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

const MESSAGES = {
  invalid_email: "Enter a valid email address.",
  missing_consent: "Please tick the box so we can email you about the beta.",
  not_configured: "The waitlist isn't open yet. Please try again soon.",
  captcha_failed: "We couldn't confirm you're not a bot. Please try again.",
  rate_limited: "Too many signups from your network. Please try again in an hour.",
  failed: "Something went wrong on our side. Please try again.",
} as const;

export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  const parsed = parseWaitlistForm(form);
  if (!parsed.ok) {
    // Bots get the same success screen, so they learn nothing.
    if (parsed.error === "spam") return { status: "success" };
    return { status: "error", message: MESSAGES[parsed.error] };
  }

  const token = form.get("cf-turnstile-response");
  const result = await saveWaitlistEntry(
    parsed.entry,
    typeof token === "string" && token ? token : null,
    await visitorIp(),
  );
  if (result === "saved") return { status: "success" };
  return { status: "error", message: MESSAGES[result] };
}

/** The visitor's address as Vercel reports it, for the per-visitor limit. */
async function visitorIp(): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0];
  return ip?.trim() || null;
}
