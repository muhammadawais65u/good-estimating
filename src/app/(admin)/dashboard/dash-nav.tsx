"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Inbox, LayoutDashboard, Users } from "lucide-react";

const LINKS = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard, exact: true, show: "all" },
  { href: "/dashboard/leads/", label: "Quote Requests", icon: Inbox, exact: false, show: "all" },
  { href: "/dashboard/pages/", label: "Services & Trades", icon: FileText, exact: false, show: "pages" },
  { href: "/dashboard/users/", label: "Users & Roles", icon: Users, exact: false, show: "users" },
];

export function DashNav({
  showUsers,
  showPages,
}: {
  showUsers: boolean;
  showPages: boolean;
}) {
  const path = usePathname().replace(/\/?$/, "/");
  return (
    <nav className="adm-nav" aria-label="Dashboard">
      <p className="adm-nav-label">{"// Menu"}</p>
      {LINKS.filter(
        (l) =>
          l.show === "all" || (l.show === "users" ? showUsers : showPages),
      ).map(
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
