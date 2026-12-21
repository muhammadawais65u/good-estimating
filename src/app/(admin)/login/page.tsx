import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="adm-login">
      <section className="adm-login-panel" aria-hidden="true">
        <div className="adm-grid-bg" />
        <div className="adm-glow" />
        <div className="adm-login-panel-inner">
          <p className="adm-eyebrow adm-in" style={{ "--i": 0 } as React.CSSProperties}>
            {"// Good Estimating · Dashboard"}
          </p>
          <h1 className="adm-login-title adm-in" style={{ "--i": 1 } as React.CSSProperties}>
            Every quote request,
            <br />
            <em>in one place.</em>
          </h1>
          <p className="adm-login-lead adm-in" style={{ "--i": 2 } as React.CSSProperties}>
            Review new enquiries, track each lead from first contact to won
            bid, and keep notes for your estimating team.
          </p>
          <ul className="adm-login-points adm-in" style={{ "--i": 3 } as React.CSSProperties}>
            <li><span>01</span> Leads saved from every quote form</li>
            <li><span>02</span> Instant email alerts to the team</li>
            <li><span>03</span> Status pipeline and private notes</li>
          </ul>
        </div>
        <div className="adm-blueprint" />
      </section>

      <section className="adm-login-form-side">
        <div className="adm-login-card adm-in" style={{ "--i": 1 } as React.CSSProperties}>
          <Image
            src="/brand/good-estimating-logo.png"
            alt="Good Estimating LLC"
            width={2400}
            height={1878}
            sizes="96px"
            className="adm-login-logo"
            priority
          />
          <p className="adm-eyebrow adm-eyebrow-dark">
            <ShieldCheck size={14} strokeWidth={2.4} aria-hidden="true" /> Secure sign in
          </p>
          <h2 className="adm-login-card-title">Welcome back</h2>
          <p className="adm-login-card-sub">
            Sign in with your admin account to open the dashboard.
          </p>
          <LoginForm />
          <Link className="adm-back-link" href="/">
            <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" /> Back to website
          </Link>
        </div>
      </section>
    </div>
  );
}
