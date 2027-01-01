import { Route, Routes } from "react-router-dom";
import Index from "./pages/Index";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

/** Rendered to HTML at build time (entry-server) and hydrated in main.tsx. */
const App = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
    <Route path="/terms" element={<Terms />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
