import LeadForm from "@/components/LeadForm";

const promises = [
  { emoji: "🔒", text: "Your information stays private" },
  { emoji: "💬", text: "Real person contacts you" },
  { emoji: "⚡", text: "24-48 hour turnaround" },
  { emoji: "🚫", text: "No commitment, no legal fees" },
  { emoji: "📍", text: "Miami-Dade & Broward County only" },
];

const ContactFormSection = () => {
  return (
    <section id="get-help" className="py-20 bg-secondary">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left */}
          <div>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">
              Check Your Property Status — It's Free
            </h2>
            <p className="text-muted-foreground font-body leading-relaxed mb-8">
              Submit your property address and we'll scan public records to determine if there are any active foreclosure filings, lis pendens, or auction dates tied to your property. You'll hear back within 24–48 hours.
            </p>
            <ul className="space-y-4">
              {promises.map((p) => (
                <li key={p.text} className="flex items-center gap-3 text-foreground font-body">
                  <span className="text-xl">{p.emoji}</span>
                  {p.text}
                </li>
              ))}
            </ul>
            <div className="mt-8 text-sm text-foreground font-body leading-relaxed">
              <p className="font-semibold">Vonkam Technologies LLC</p>
              <p>90 Southwest 3rd Street, Suite 4103, Miami, FL 33130</p>
              <a href="tel:+13053072914" className="text-primary underline">(305) 307-2914</a><br />
              <a href="mailto:michel@vonkam.com" className="text-primary underline">michel@vonkam.com</a>
            </div>
          </div>

          {/* Right - Form */}
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="font-heading text-xl font-bold text-foreground mb-6">
              Check My Property Status
            </h3>
            <div id="lead-form" data-lang="en">
              <LeadForm lang="en" />
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-[11px] text-muted-foreground font-body leading-relaxed text-center">
                By submitting this form, you confirm that you are the property owner or authorized representative. By checking the SMS box above, you consent to receive text messages from Vonkam Technologies LLC at the number provided. Consent is not a condition of receiving services. No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. View our{" "}
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/80">Privacy Policy</a>{" "}and{" "}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/80">Terms &amp; Conditions</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactFormSection;
