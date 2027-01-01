import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

const SiteNavbar = () => {
  const hashLinks = [
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Services", href: "/#services" },
    { label: "FAQ", href: "/#faq" },
  ];

  const legalLinks = [
    { label: "Privacy Policy", to: "/privacy-policy" },
    { label: "Terms", to: "/terms" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-border">
      <div className="section-container flex items-center justify-between h-16">
        <a href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="2 12 6 8 10 14 14 6 18 16 22 12" />
            </svg>
          </div>
          <span className="font-heading text-xl font-bold text-foreground tracking-tight">
            Vonkam Technologies LLC
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6">
          {hashLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-body font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </a>
          ))}
          {legalLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm font-body font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </Link>
          ))}
          <a
            href="/#get-help"
            className="text-sm font-semibold bg-destructive text-destructive-foreground px-5 py-2.5 rounded-lg hover:bg-destructive/90 transition-all animate-pulse-red"
          >
            Get Immediate Help
          </a>
        </nav>

        {/* Native <details>, so the menu works before (and without) any script. */}
        <details className="group md:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden" aria-label="Menu">
            <Menu className="h-5 w-5 group-open:hidden" />
            <X className="hidden h-5 w-5 group-open:block" />
          </summary>
          <nav className="absolute left-0 right-0 top-16 flex flex-col gap-1 border-b border-border bg-white px-4 py-4 shadow-lg">
            {[...hashLinks, ...legalLinks.map((l) => ({ label: l.label, href: l.to }))].map((l) => (
              <a key={l.href} href={l.href} className="py-2.5 text-base text-foreground">
                {l.label}
              </a>
            ))}
            <a href="/#get-help" className="mt-2 rounded-lg bg-destructive px-5 py-3 text-center font-semibold text-destructive-foreground">
              Get Immediate Help
            </a>
          </nav>
        </details>
      </div>

    </header>
  );
};

export default SiteNavbar;
