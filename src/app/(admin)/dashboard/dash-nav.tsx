"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inbox, LayoutDashboard, Users } from "lucide-react";

const LINKS = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard, exact: true, admin: false },
  { href: "/dashboard/leads/", label: "Quote Requests", icon: Inbox, exact: false, admin: false },
  { href: "/dashboard/users/", label: "Users & Roles", icon: Users, exact: false, admin: true },
];

export function DashNav({ showUsers }: { showUsers: boolean }) {
  const path = usePathname().replace(/\/?$/, "/");
  return (
    <nav className="adm-nav" aria-label="Dashboard">
      <p className="adm-nav-label">{"// Menu"}</p>
      {LINKS.filter((l) => !l.admin || showUsers).map(
        ({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`adm-nav-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        },
      )}
    </nav>
  );
}
