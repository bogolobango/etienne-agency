/**
 * Home page. Outcome first, then the three-step offer, then the
 * optional exit section further down.
 */

import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SundayProblemSection from "@/components/SundayProblemSection";
import ProblemSection from "@/components/ProblemSection";
import InteractiveSolutions from "@/components/InteractiveSolutions";
import EarlyAdopterSection from "@/components/EarlyAdopterSection";
import TwoToFourSection from "@/components/TwoToFourSection";
import AdjacentSection from "@/components/AdjacentSection";
import FitSection from "@/components/FitSection";
import FaqSection from "@/components/FaqSection";
import SocialProofSection from "@/components/SocialProofSection";
import FounderSection from "@/components/FounderSection";
import ValuationSection from "@/components/ValuationSection";
import TwoStepClose from "@/components/TwoStepClose";
import Footer from "@/components/Footer";
import ScrollCTA from "@/components/ScrollCTA";
import { usePageView } from "@/hooks/usePageView";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { useSEO } from "@/hooks/useSEO";
import { CalculatorProvider } from "@/context/CalculatorContext";
import { homeJsonLd } from "@shared/homepageCopy";

export default function Home() {
  usePageView("Homepage");
  useScrollTracking("Homepage");
  useSEO("/");

  return (
    <CalculatorProvider>
      <div id="main-content" className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homeJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Header />
        <Hero />
        <SundayProblemSection />
        <ProblemSection />
        <EarlyAdopterSection />
        <TwoToFourSection />
        <AdjacentSection />
        <ValuationSection />
        <FitSection />
        <InteractiveSolutions />
        <SocialProofSection />
        <FounderSection />
        <FaqSection />
        <TwoStepClose />
        <Footer />
        <ScrollCTA />
      </div>
    </CalculatorProvider>
  );
}
