/** Sends the form to the website-lead Supabase function (CRM repo). */
export const LEADS_API =
  import.meta.env.VITE_LEADS_API ??
  "https://yupktcbwimoxltamtsnj.supabase.co/functions/v1/website-lead";

/** Preview builds never send anything. */
export const IS_PREVIEW = import.meta.env.VITE_SITE_PREVIEW === "1";

/**
 * Registered with the SMS campaign. The server stores its own copy of this
 * text, so a change here needs the same change there, and approval first.
 */
export const SMS_CONSENT =
  "I agree to receive SMS messages from Vonkam Technologies LLC regarding my property inquiry and updates. Message frequency may vary. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of service.";

export interface LeadInput {
  name: string;
  phone: string;
  address: string;
  email: string;
  situation: string;
  bestTime: string;
  smsConsent: boolean;
  website: string;
  language: "en" | "es";
}
export type LeadError = "name" | "phone" | "rate" | "offline";

const VISIT = "vonkam_visit";
type Visit = Record<string, string | boolean | null>;

/** Remember how this visit began: the form is often sent from a later page. */
export function rememberVisit(): Visit {
  const q = new URLSearchParams(location.search);
  const fresh: Visit = {
    landing_path: location.pathname,
    referrer: document.referrer || null,
    utm_source: q.get("utm_source"),
    utm_medium: q.get("utm_medium"),
    utm_campaign: q.get("utm_campaign"),
    ad_click: q.has("gclid") || q.has("gbraid") || q.has("wbraid") || q.has("msclkid"),
  };
  try {
    const saved = sessionStorage.getItem(VISIT);
    if (saved) return JSON.parse(saved) as Visit;
    sessionStorage.setItem(VISIT, JSON.stringify(fresh));
  } catch {
    /* storage blocked: this page's own values are still right */
  }
  return fresh;
}

async function call(init?: RequestInit) {
  const res = await fetch(LEADS_API, { ...init, signal: AbortSignal.timeout(15_000) });
  return (await res.json()) as { ok?: boolean; token?: string; error?: string };
}

let token: string | null = null;
export async function prepareForm() {
  if (IS_PREVIEW || token) return;
  token = (await call().catch(() => null))?.token ?? null;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Returns null when the lead arrived, or what went wrong. */
export async function sendLead(input: LeadInput): Promise<LeadError | null> {
  if (IS_PREVIEW) return null;
  const visit = rememberVisit();
  // A second try covers a token that expired in an open tab, one that was
  // issued a moment ago, and one dropped connection.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      if (!token) {
        await prepareForm();
        await wait(3_200);
      }
      const r = await call({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          website: input.website,
          name: input.name,
          phone: input.phone,
          address: input.address,
          email: input.email,
          situation: input.situation,
          best_time: input.bestTime,
          sms_consent: input.smsConsent,
          language: input.language,
          referrer: visit.referrer,
          attribution: { ...visit, form_path: location.pathname },
        }),
      });
      if (r.ok) return null;
      if (r.error === "name" || r.error === "phone" || r.error === "rate") return r.error;
      if (r.error === "too_fast") await wait(3_200);
      else token = null;
    } catch {
      await wait(800);
    }
  }
  return "offline";
}
