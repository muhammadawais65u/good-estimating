"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu } from "lucide-react";
import {
  navigation,
  serviceDropdownItems,
  tradeDropdownItems,
} from "@/content/navigation";
import { business, sampleHref } from "@/content/business";

export function MobileNav() {
  const details = useRef<HTMLDetailsElement>(null);
  return (
    <details
      className="mobile-nav"
      ref={details}
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          details.current.open = false;
          details.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Toggle menu">
        <Menu size={18} strokeWidth={2.2} aria-hidden="true" />
        <span>Menu</span>
      </summary>
      <nav
        aria-label="Mobile navigation"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a") && details.current)
            details.current.open = false;
        }}
      >
        {navigation.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
        <div className="mobile-nav-sub">
          <span className="mobile-nav-sub-title">Estimating Services</span>
          {serviceDropdownItems.map((svc) => (
            <Link key={svc.href} href={svc.href}>
              {svc.label}
            </Link>
          ))}
        </div>
        <div className="mobile-nav-sub">
          <span className="mobile-nav-sub-title">12 CSI Trades</span>
          {tradeDropdownItems.map((trade) => (
            <Link key={trade.label} href={trade.href}>
              {trade.division} · {trade.label}
            </Link>
          ))}
        </div>
        <Link href="/mechanical-estimating-services/">
          Mechanical estimating
        </Link>
        <a href={sampleHref}>View Sample ↗</a>
        <a href={business.tel}>Call {business.phone}</a>
        <Link href="/get-a-quote/" className="mobile-nav-cta">
          Get a Quote ↗
        </Link>
      </nav>
    </details>
  );
}
