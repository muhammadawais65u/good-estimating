import Link from "next/link";
import { MagneticButton } from "@/components/animation";
import { Header, Footer } from "@/components/shared";
// Rendered by the root layout (outside the (site) group), so it adds the site
// header and footer itself.
export default function NotFound() {
  return (
    <>
    <Header />
    <main id="main">
    <div className="page-hero-band">
      <section className="inner-hero container">
        <p className="eyebrow">404 / Page not found</p>
        <h1>
          This page isn’t
          <br />
          <em>in the plans.</em>
        </h1>
        <p className="lead">
          The address may have changed, or the page may not exist. Explore our
          services or tell us about your project.
        </p>
        <div className="actions">
          <MagneticButton fill="dark">
            <Link className="button" href="/">
              Back to Home ↗
            </Link>
          </MagneticButton>
          <Link className="text-link" href="/get-a-quote/">
            Request a Quote
          </Link>
        </div>
      </section>
    </div>
    </main>
    <Footer />
    </>
  );
}
