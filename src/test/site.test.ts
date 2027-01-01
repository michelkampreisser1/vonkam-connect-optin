import { describe, expect, it } from "vitest";
import { pages } from "@/entry-server";
import { SMS_CONSENT } from "@/lib/leads";

describe("site pages", () => {
  const all = pages("https://www.vonkam.com");

  it("every internal link goes to a page that exists", () => {
    const known = new Set(all.map((p) => p.path));
    for (const p of all)
      for (const [, href] of p.html.matchAll(/href="(\/[^"#]*)[^"]*"/g)) expect(known, `${p.path} -> ${href}`).toContain(href);
  });
  it("titles are unique", () => {
    expect(new Set(all.map((p) => p.title)).size).toBe(all.length);
  });
  it("the FAQ answers are in the HTML", () => {
    expect(all[0].html).toContain("Probate is the legal process");
  });
  it("the text-message wording is the registered one", () => {
    expect(SMS_CONSENT).toBe(
      "I agree to receive SMS messages from Vonkam Technologies LLC regarding my property inquiry and updates. Message frequency may vary. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of service."
    );
  });
});
