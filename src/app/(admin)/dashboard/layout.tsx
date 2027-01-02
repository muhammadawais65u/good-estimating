import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { can, ROLE_INFO } from "@/lib/permissions";
import { DashNav } from "./dash-nav";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  const initials = user.name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <div className="adm-grid-bg" />
        <div className="adm-side-glow" />
        <Link href="/dashboard/" className="adm-side-brand">
          <span className="adm-side-logo">
            <Image
              src="/brand/good-estimating-logo.png"
              alt="Good Estimating LLC"
              width={2400}
              height={1878}
              sizes="56px"
              priority
            />
          </span>
          <span>
            <strong>Good Estimating</strong>
            <small>Dashboard</small>
          </span>
        </Link>
        <DashNav
          showUsers={can(user.role, "users.manage")}
          showPages={can(user.role, "pages.edit")}
        />
        <div className="adm-side-foot">
          <Link href="/" className="adm-side-link" target="_blank">
            <ExternalLink size={16} aria-hidden="true" /> View website
          </Link>
          <div className="adm-user">
            <span className="adm-avatar" aria-hidden="true">
              {initials || "A"}
            </span>
            <span className="adm-user-meta">
              <strong>{user.name}</strong>
              <small>{ROLE_INFO[user.role].label} · {user.email}</small>
            </span>
            <form action={logout}>
              <button type="submit" className="adm-icon-btn" aria-label="Sign out" title="Sign out">
                <LogOut size={17} />
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
