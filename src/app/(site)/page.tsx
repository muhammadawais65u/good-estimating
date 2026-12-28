import type { Metadata } from "next";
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
import { JsonLd } from "@/lib/seo";
import "./homepage.css";

export const metadata: Metadata = {
  title: "Construction Estimating & Takeoff Services | Good Estimating",
  description:
    "Construction estimating and quantity takeoff services for U.S. contractors. CSI-organized estimates in 24–48 hours. Upload plans for a free, fixed-price quote.",
  keywords: [
    "construction estimating services",
    "construction estimating",
    "quantity takeoff services",
    "construction cost estimating",
    "outsource construction estimating",
    "construction bid estimating",
    "MEP estimating services",
    "electrical estimates",
    "plumbing estimates",
    "HVAC estimates",
    "concrete takeoffs",
    "drywall takeoffs",
    "framing takeoffs",
    "residential and commercial construction estimating",
    "construction estimating pricing",
    "construction estimating FAQs",
    "United States",
  ],
  alternates: {
    canonical: `${business.url}/`,
  },
  openGraph: {
    title: "Construction Estimating & Takeoff Services | Good Estimating",
    description:
      "Outsource construction estimating and quantity takeoffs. Upload your plans and get a free, fixed-price quote.",
    url: `${business.url}/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Construction Estimating & Takeoff Services | Good Estimating",
    description:
      "Outsource construction estimating and quantity takeoffs. Upload your plans and get a free, fixed-price quote.",
  },
};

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
          "@type": "ProfessionalService",
          "@id": `${business.url}/#service`,
          name: business.name,
          url: `${business.url}/`,
          email: business.email,
          telephone: "+17278702818",
          description:
            "Construction estimating and quantity takeoff services for U.S. contractors. CSI-organized estimates in 24–48 hours.",
          serviceType: [
            "Construction Estimating Services",
            "Quantity Takeoff Services",
            "Material & Labor Cost Estimating",
            "MEP Estimating Services",
          ],
          areaServed: {
            "@type": "Country",
            name: "United States",
          },
          address: {
            "@type": "PostalAddress",
            streetAddress: business.street,
            addressLocality: "Harrisonville",
            addressRegion: "MO",
            postalCode: "64701",
            addressCountry: "US",
          },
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
