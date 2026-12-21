import { business } from "@/content/business";
import { Header, Footer } from "@/components/shared";
import { CustomCursor, SmoothScroll } from "@/components/animation";
import { JsonLd } from "@/lib/seo";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SmoothScroll enabled />
      <CustomCursor />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": business.url + "/#organization",
          name: business.name,
          url: business.url,
          email: business.email,
          telephone: "+17278702818",
          address: {
            "@type": "PostalAddress",
            name: "Mailing Address",
            streetAddress: business.street,
            addressLocality: "Harrisonville",
            addressRegion: "MO",
            postalCode: "64701",
            addressCountry: "US",
          },
        }}
      />
    </>
  );
}
