import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { faqs } from "./components/FAQSection";

export interface Page {
  path: string;
  lang: "en" | "es";
  title: string;
  description: string;
  html: string;
  jsonLd: object[];
  noindex?: boolean;
}

const abs = (site: string, p: string) => site + (p === "/" ? "/" : p);

export function pages(site: string): Page[] {
  const app = (path: string) =>
    renderToString(
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    );
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Vonkam",
    url: abs(site, "/"),
    telephone: "+1-305-307-2914",
    email: "michel@vonkam.com",
    address: { "@type": "PostalAddress", streetAddress: "90 SW 3rd Street, Suite 4103", addressLocality: "Miami", addressRegion: "FL", postalCode: "33130", addressCountry: "US" },
    areaServed: ["Miami-Dade County, Florida", "Broward County, Florida"],
  };
  return [
    {
      path: "/", lang: "en",
      title: "Vonkam Technologies LLC | Foreclosure Options & Property Solutions",
      description: "Vonkam monitors public property records and foreclosure filings across South Florida. Free property status checks for Miami-Dade and Broward County homeowners.",
      html: app("/"),
      jsonLd: [org, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
    },
    { path: "/privacy-policy", lang: "en", title: "Privacy Policy | Vonkam", description: "How Vonkam handles the information you share with us.", html: app("/privacy-policy"), jsonLd: [] },
    { path: "/terms", lang: "en", title: "Terms & Conditions | Vonkam", description: "Terms and conditions for using vonkam.com.", html: app("/terms"), jsonLd: [] },
    { path: "/404", lang: "en", noindex: true, title: "Page not found | Vonkam", description: "", html: app("/404"), jsonLd: [] },
  ];
}
