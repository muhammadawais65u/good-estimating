"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { navigation, serviceDropdownItems } from "@/content/navigation";

export function DesktopNav() {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setServicesOpen(false);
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
    if (href === "/about/") return pathname.startsWith("/about");
    if (href === "/contact/") return pathname.startsWith("/contact");
    if (href === "/#trades") {
      return pathname.startsWith("/mechanical-estimating-services");
    }
    return false;
  }

  return (
    <nav className="desktop-nav" aria-label="Main navigation">
      {navigation.map((item) => {
        const active = isActive(item.href);

        if (item.label === "Services") {
          return (
            <div
              key={item.href}
              ref={dropdownRef}
              className={`nav-dropdown${servicesOpen ? " is-open" : ""}`}
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href={item.href}
                className={`nav-dropdown-trigger${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen(false)}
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
                  <Link
                    href="/services/"
                    onClick={() => setServicesOpen(false)}
                  >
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
                      onClick={() => setServicesOpen(false)}
                    >
                      <strong>{svc.label}</strong>
                      <span>{svc.description}</span>
                    </Link>
                  ))}
                </div>

                <div className="nav-dd-footer">
                  <Link
                    href="/services/#trades-by-csi"
                    onClick={() => setServicesOpen(false)}
                  >
                    12 CSI Trades by Division →
                  </Link>
                  <Link
                    href="/mechanical-estimating-services/"
                    onClick={() => setServicesOpen(false)}
                  >
                    Mechanical Estimating →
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
