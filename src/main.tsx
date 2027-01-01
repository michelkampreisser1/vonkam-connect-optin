import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import LeadForm from "@/components/LeadForm";
import { IS_PREVIEW, rememberVisit } from "@/lib/leads";
import "./index.css";

// Every page is already HTML (scripts/prerender.mjs). Only the form needs React.
let form: Root | undefined;
let watch: IntersectionObserver | undefined;
function start() {
  form?.unmount();
  watch?.disconnect();
  const el = document.getElementById("lead-form");
  if (!el) return;
  form = hydrateRoot(el, <LeadForm lang={el.dataset.lang === "es" ? "es" : "en"} />);
  // The fixed button on phones must not cover the form it leads to.
  const jump = document.querySelector<HTMLElement>(".jump");
  if (!jump) return;
  watch = new IntersectionObserver(([e]) => {
    jump.hidden = e.isIntersecting;
  });
  watch.observe(el);
}

rememberVisit();
const root = document.getElementById("root")!;
if (root.firstElementChild) start();
else if (import.meta.env.DEV)
  // `vite dev` (and the Lovable editor) serve the page empty.
  void Promise.all([import("react-router-dom"), import("./App")]).then(([{ BrowserRouter }, { default: App }]) =>
    createRoot(root).render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )
  );
if (IS_PREVIEW) Object.assign(window, { startPage: start });
