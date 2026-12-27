import { HeroSection } from "@/components/hero-section";
import { StatsBanner } from "@/components/stats-banner";
import { AboutSection } from "@/components/about-section";
import { ServicesShowcase } from "@/components/services-showcase";
import { TradesShowcase } from "@/components/trades-showcase";
import { WhoWeServe } from "@/components/who-we-serve";
import { DeliverablesSection } from "@/components/deliverables-section";
import { ProcessWorkflow } from "@/components/process-workflow";
import { WhyChooseSection } from "@/components/why-choose-section";
import { QualityControlSection } from "@/components/quality-control-section";
import { PricingSection } from "@/components/pricing-section";
import { ApproachSection } from "@/components/approach-section";
import { FaqSection } from "@/components/faq-section";
import { FinalCtaBanner } from "@/components/final-cta-banner";
import { business } from "@/content/business";
import { homepageFaqs } from "@/content/homepage";
import { JsonLd, pageMetadata } from "@/lib/seo";
import "./homepage.css";

export const metadata = pageMetadata(
  "Construction Estimating & Takeoff Services | Good Estimating LLC",
  "Construction quantity takeoffs and material and labor estimates for US contractors. Share your plans and scope for a project quote from Good Estimating LLC.",
  "/",
);

export default function Home() {
  return (
    <div className="homepage">
      <HeroSection />
      <StatsBanner />
      <AboutSection />
      <ServicesShowcase />
      <TradesShowcase />
      <WhoWeServe />
      <DeliverablesSection />
      <ProcessWorkflow />
      <WhyChooseSection />
      <QualityControlSection />
      <PricingSection />
      <ApproachSection />
      <FaqSection />
      <FinalCtaBanner />

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${business.url}/#website`,
          url: `${business.url}/`,
          name: business.name,
          inLanguage: "en-US",
          publisher: { "@id": `${business.url}/#organization` },
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: homepageFaqs.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: {
              "@type": "Answer",
              text: answer,
            },
          })),
        }}
      />
    </div>
  );
}
