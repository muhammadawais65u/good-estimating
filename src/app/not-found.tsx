import Link from "next/link";
<<<<<<< HEAD
import { MagneticButton } from "@/components/animation";
=======
>>>>>>> origin/main
export default function NotFound() {
  return (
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
<<<<<<< HEAD
          <MagneticButton fill="dark">
            <Link className="button" href="/">
              Back to Home ↗
            </Link>
          </MagneticButton>
=======
          <Link className="button" href="/">
            Back to Home ↗
          </Link>
>>>>>>> origin/main
          <Link className="text-link" href="/get-a-quote/">
            Request a Quote
          </Link>
        </div>
      </section>
    </div>
  );
}
