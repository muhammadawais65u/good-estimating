import type { Metadata } from "next";
import "./admin.css";

// The admin area is private: never index it, whatever SITE_INDEXABLE says.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Good Estimating Dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="adm">{children}</div>;
}
