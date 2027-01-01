import { useEffect, useRef, useState } from "react";
import { IS_PREVIEW, type LeadError, prepareForm, rememberVisit, sendLead, SMS_CONSENT } from "@/lib/leads";

/** value = what the CRM stores; it must not change with the language. */
const SITUATIONS = [
  { value: "Auction Date Set", en: "Auction date set", es: "Ya hay subasta" },
  { value: "Lawsuit Filed", en: "Lawsuit filed", es: "Ya hay demanda" },
  { value: "Got a Notice", en: "Got a notice", es: "Recibí un aviso" },
  { value: "Behind on Payments", en: "Behind on payments", es: "Atrasado en pagos" },
  { value: "Probate/Inherited", en: "Probate or inherited", es: "Casa heredada" },
  { value: "Not Sure", en: "Not sure", es: "No estoy seguro" },
];
const TIMES = [
  { value: "Morning", en: "Morning", es: "Mañana" },
  { value: "Afternoon", en: "Afternoon", es: "Tarde" },
  { value: "Evening", en: "Evening", es: "Noche" },
  { value: "Anytime", en: "Anytime", es: "A cualquier hora" },
];
const T = {
  en: {
    situation: "What best describes your situation?",
    name: "Full name", phone: "Phone number", address: "Property address", email: "Email address",
    optional: "optional", time: "Best time to reach you", pick: "Select a time",
    send: "Check My Property Status", sending: "Sending…",
    done: "Your request has been submitted.", doneMore: "We will review your property and follow up.",
    err: {
      name: "Please enter your name.",
      phone: "Please enter a valid US phone number, 10 digits.",
      rate: "Too many requests came from your connection. Please call us instead:",
      offline: "We could not send your request. Nothing was lost, your answers are still here. Try again, or call us:",
    },
  },
  es: {
    situation: "¿Qué describe mejor su situación?",
    name: "Nombre completo", phone: "Teléfono", address: "Dirección de la propiedad", email: "Correo electrónico",
    optional: "opcional", time: "Mejor hora para llamarle", pick: "Elija una hora",
    send: "Revisar mi propiedad", sending: "Enviando…",
    done: "Recibimos su solicitud.", doneMore: "Vamos a revisar su propiedad y le llamamos.",
    err: {
      name: "Escriba su nombre.",
      phone: "Escriba un teléfono de EE. UU. de 10 dígitos.",
      rate: "Llegaron demasiadas solicitudes desde su conexión. Mejor llámenos:",
      offline: "No pudimos enviar su solicitud. No perdió nada, sus respuestas siguen aquí. Intente otra vez o llámenos:",
    },
  },
} as const;

const field =
  "w-full rounded-xl border border-input bg-white px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary transition-all font-body";
const label = "block text-sm font-medium text-foreground mb-1.5 font-body";

const LeadForm = ({ lang }: { lang: "en" | "es" }) => {
  const t = T[lang];
  const [situation, setSituation] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<LeadError | null>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rememberVisit();
    void prepareForm();
  }, []);
  useEffect(() => {
    if (state === "done") done.current?.focus();
  }, [state]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setError(null);
    if (get("name").length < 2) return setError("name");
    if (get("phone").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) return setError("phone");
    setState("sending");
    const failed = await sendLead({
      name: get("name"), phone: get("phone"), address: get("address"), email: get("email"),
      bestTime: get("bestTime"), situation, smsConsent: f.get("smsConsent") === "on",
      website: get("website"), language: lang,
    });
    setError(failed);
    setState(failed ? "idle" : "done");
  };

  if (state === "done")
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-xl bg-green-50 border border-green-200 p-6 font-body outline-none">
        <p className="font-semibold text-lg text-foreground">{t.done}</p>
        <p className="text-foreground mt-1">{t.doneMore}</p>
        {IS_PREVIEW && (
          <p className="mt-3 text-sm text-muted-foreground">
            Vista previa: no se envió ni se guardó nada.
          </p>
        )}
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {/* Invisible to people; bots fill it. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      <fieldset>
        <legend className="block text-sm font-medium text-foreground mb-2 font-body">{t.situation}</legend>
        <div className="grid grid-cols-2 gap-2">
          {SITUATIONS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={situation === s.value}
              onClick={() => setSituation(s.value)}
              className={`min-h-11 text-sm font-body font-medium px-3 py-2 rounded-lg border transition-all text-left ${
                situation === s.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-white text-foreground hover:border-primary/50"
              }`}
            >
              {s[lang]}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="lead-name" className={label}>{t.name}</label>
        <input id="lead-name" name="name" autoComplete="name" required aria-invalid={error === "name"} className={field} />
      </div>
      <div>
        <label htmlFor="lead-phone" className={label}>{t.phone}</label>
        <input id="lead-phone" name="phone" type="tel" autoComplete="tel-national" required aria-invalid={error === "phone"} className={field} placeholder="(305) 555-0123" />
      </div>
      {lang === "en" && (
        <div className="flex items-start gap-3 bg-blue-50 rounded-xl p-4 border border-primary/20">
          <input id="lead-sms" name="smsConsent" type="checkbox" className="mt-1 h-5 w-5 rounded border-input shrink-0" />
          <label htmlFor="lead-sms" className="text-sm text-foreground font-body leading-relaxed">
            <span className="block font-bold mb-1">SMS Consent <span className="font-normal text-muted-foreground">(optional)</span></span>
            {SMS_CONSENT.split(/(Vonkam Technologies LLC|STOP|HELP)/).map((part, i) =>
              i % 2 ? <strong key={i}>{part}</strong> : part
            )}
          </label>
        </div>
      )}
      <div>
        <label htmlFor="lead-address" className={label}>{t.address}</label>
        <input id="lead-address" name="address" autoComplete="street-address" className={field} placeholder="123 Main St, Miami, FL 33101" />
      </div>
      <div>
        <label htmlFor="lead-email" className={label}>{t.email} <span className="font-normal text-muted-foreground">({t.optional})</span></label>
        <input id="lead-email" name="email" type="email" autoComplete="email" className={field} />
      </div>
      <div>
        <label htmlFor="lead-time" className={label}>{t.time}</label>
        <select id="lead-time" name="bestTime" defaultValue="" className={field}>
          <option value="">{t.pick}</option>
          {TIMES.map((x) => <option key={x.value} value={x.value}>{x[lang]}</option>)}
        </select>
      </div>
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-red-50 p-4 text-sm font-body text-foreground">
          {t.err[error]}{" "}
          {(error === "offline" || error === "rate") && (
            <a href="tel:+13053072914" className="font-semibold text-primary underline whitespace-nowrap">(305) 307-2914</a>
          )}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="w-full font-semibold py-4 px-6 rounded-xl text-base text-white bg-destructive hover:bg-destructive/90 disabled:opacity-60">
        {state === "sending" ? t.sending : t.send}
      </button>
    </form>
  );
};

export default LeadForm;
