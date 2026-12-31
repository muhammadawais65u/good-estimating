"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BrickWall,
  Calculator,
  ChevronDown,
  ClipboardCheck,
  Compass,
  DoorOpen,
  Droplets,
  FileSpreadsheet,
  Flame,
  Hammer,
  Layers,
  Mountain,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import {
  navigation,
  serviceDropdownItems,
  tradeDropdownItems,
  type ServiceIconKey,
  type TradeIconKey,
} from "@/content/navigation";

function ServiceNavIcon({ name }: { name: ServiceIconKey }) {
  const props = { size: 16, strokeWidth: 2.1, "aria-hidden": true as const };
  switch (name) {
    case "bid":
      return <FileSpreadsheet {...props} />;
    case "takeoff":
      return <Ruler {...props} />;
    case "cost":
      return <Calculator {...props} />;
    case "preliminary":
      return <Compass {...props} />;
    case "management":
      return <ClipboardCheck {...props} />;
    case "mep":
      return <Wrench {...props} />;
  }
}

function TradeNavIcon({ name }: { name: TradeIconKey }) {
  const props = { size: 15, strokeWidth: 2.1, "aria-hidden": true as const };
  switch (name) {
    case "sitework":
      return <Mountain {...props} />;
    case "concrete":
      return <Layers {...props} />;
    case "masonry":
      return <BrickWall {...props} />;
    case "metals":
      return <Wrench {...props} />;
    case "wood":
      return <Hammer {...props} />;
    case "roofing":
      return <ShieldCheck {...props} />;
    case "glazing":
      return <DoorOpen {...props} />;
    case "drywall":
      return <Paintbrush {...props} />;
    case "fire":
      return <Flame {...props} />;
    case "plumbing":
      return <Droplets {...props} />;
    case "hvac":
      return <Wind {...props} />;
    case "electrical":
      return <Zap {...props} />;
  }
}

export function DesktopNav() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<"services" | "trades" | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/services/") return pathname.startsWith("/services");
    if (href === "/trades/") {
      return (
        pathname.startsWith("/trades") ||
        pathname.startsWith("/mechanical-estimating-services")
      );
    }
    if (href === "/about/") return pathname.startsWith("/about");
    if (href === "/contact/") return pathname.startsWith("/contact");
    return false;
  }

  return (
    <nav ref={navRef} className="desktop-nav" aria-label="Main navigation">
      {navigation.map((item) => {
        const active = isActive(item.href);

        if (item.label === "Services") {
          const isOpen = openMenu === "services";
          return (
            <div
              key={item.href}
              className={`nav-dropdown${isOpen ? " is-open" : ""}`}
              onMouseEnter={() => setOpenMenu("services")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href={item.href}
                className={`nav-dropdown-trigger${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                aria-expanded={isOpen}
                onClick={() => setOpenMenu(null)}
              >
                <span>{item.label}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={2.4}
                  className="nav-chevron"
                  aria-hidden="true"
                />
              </Link>

              <div className="nav-dropdown-menu" role="menu">
                <div className="nav-dd-header">
                  <span>ESTIMATING SERVICES</span>
                  <Link href="/services/" onClick={() => setOpenMenu(null)}>
                    View All Services <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                <div className="nav-dd-grid">
                  {serviceDropdownItems.map((svc) => (
                    <Link
                      key={svc.href}
                      href={svc.href}
                      className="nav-dd-item"
                      role="menuitem"
                      onClick={() => setOpenMenu(null)}
                    >
                      <span className="nav-dd-svc-icon">
                        <ServiceNavIcon name={svc.icon} />
                      </span>
                      <span className="nav-dd-svc-copy">
                        <strong>{svc.label}</strong>
                        <span>{svc.description}</span>
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="nav-dd-footer">
                  <Link href="/trades/" onClick={() => setOpenMenu(null)}>
                    12 CSI Trades by Division →
                  </Link>
                  <Link
                    href="/mechanical-estimating-services/"
                    onClick={() => setOpenMenu(null)}
                  >
                    Mechanical Estimating →
                  </Link>
                </div>
              </div>
            </div>
          );
        }

        if (item.label === "Trades") {
          const isOpen = openMenu === "trades";
          return (
            <div
              key={item.href}
              className={`nav-dropdown${isOpen ? " is-open" : ""}`}
              onMouseEnter={() => setOpenMenu("trades")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href={item.href}
                className={`nav-dropdown-trigger${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                aria-expanded={isOpen}
                onClick={() => setOpenMenu(null)}
              >
                <span>{item.label}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={2.4}
                  className="nav-chevron"
                  aria-hidden="true"
                />
              </Link>

              <div className="nav-dropdown-menu is-trades" role="menu">
                <div className="nav-dd-header">
                  <span>12 CSI TRADES</span>
                  <Link href="/trades/" onClick={() => setOpenMenu(null)}>
                    All 12 Trades <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                <div className="nav-dd-trades-grid">
                  {tradeDropdownItems.map((trade) => (
                    <Link
                      key={trade.label}
                      href={trade.href}
                      className="nav-dd-trade-item"
                      role="menuitem"
                      onClick={() => setOpenMenu(null)}
                    >
                      <span className="nav-dd-trade-icon">
                        <TradeNavIcon name={trade.icon} />
                      </span>
                      <span className="nav-dd-trade-copy">
                        <span className="nav-dd-trade-div">
                          {trade.division}
                        </span>
                        <strong>{trade.label}</strong>
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="nav-dd-footer">
                  <Link
                    href="/services/#mep-estimating"
                    onClick={() => setOpenMenu(null)}
                  >
                    Combined MEP Estimating →
                  </Link>
                  <Link href="/get-a-quote/" onClick={() => setOpenMenu(null)}>
                    Get a Trade Quote →
                  </Link>
                </div>
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "is-active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
