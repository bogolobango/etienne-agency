import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Redirect, Route, Switch } from "wouter";
import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { captureUTMParams } from "@/lib/utm";
import { ScrollToTop } from "./components/ScrollToTop";

// Lazy-loaded page components (code-split per route)
const Home = lazy(() => import("./pages/Home"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Industries = lazy(() => import("./pages/Industries"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Calculator = lazy(() => import("./pages/Calculator"));
const NoShowCalculator = lazy(() => import("./pages/NoShowCalculator"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const SampleAudit = lazy(() => import("./pages/SampleAudit"));
const InsightsIndex = lazy(() => import("./pages/InsightsIndex"));
const InsightArticle = lazy(() => import("./pages/InsightArticle"));
const BlogRedirect = lazy(() => import("./pages/BlogRedirect"));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollToTop />
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/how-it-works"} component={HowItWorks} />
        <Route path="/med-spas" component={Industries} />
        <Route path="/industries">
          <Redirect to="/med-spas" />
        </Route>
        <Route path="/about" component={About} />
        <Route path="/calculator" component={Calculator} />
        <Route path="/tools/no-show-calculator" component={NoShowCalculator} />
        <Route path="/contact" component={Contact} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/sample-audit" component={SampleAudit} />
        <Route path="/insights/:slug" component={InsightArticle} />
        <Route path="/insights" component={InsightsIndex} />
        <Route path="/blog" component={BlogRedirect} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

// Capture UTM params on initial page load (cold-email attribution)
captureUTMParams();

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
          <Analytics />
          <SpeedInsights />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
