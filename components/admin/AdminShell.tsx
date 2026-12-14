"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { logoutAction } from "@/lib/admin/actions";

const NAV = [
  { href: "/admin", label: "Dashboard", group: "Overview" },
  { href: "/admin/home", label: "Home page", group: "Content" },
  { href: "/admin/services", label: "Services", group: "Content" },
  { href: "/admin/testimonials", label: "Testimonials", group: "Content" },
  { href: "/admin/videos", label: "Videos", group: "Content" },
  { href: "/admin/gallery", label: "Gallery", group: "Content" },
  { href: "/admin/blogs", label: "Blogs", group: "Content" },
  { href: "/admin/settings", label: "Site settings", group: "Settings" },
  { href: "/admin/account", label: "Account", group: "Settings" },
];

function crumbsFor(pathname: string): { label: string; href?: string }[] {
  const base: { label: string; href?: string }[] = [{ label: "Admin", href: "/admin" }];
  if (pathname === "/admin") return [{ label: "Dashboard" }];

  const parts = pathname.split("/").filter(Boolean).slice(1);
  const first = parts[0];

  if (first === "blogs") {
    const crumbs = [...base, { label: "Blogs", href: "/admin/blogs" }];
    if (parts[1] === "new") crumbs.push({ label: "New post" });
    else if (parts[1] && parts[2] === "preview") crumbs.push({ label: "Preview" });
    else if (parts[1]) crumbs.push({ label: "Edit post" });
    return crumbs;
  }

  const known: Record<string, string> = {
    home: "Home page",
    services: "Services",
    testimonials: "Testimonials",
    videos: "Videos",
    gallery: "Gallery",
    settings: "Site settings",
    account: "Account",
  };

  return [...base, { label: known[first] ?? first }];
}

export default function AdminShell({
  accountName,
  accountEmail,
  children,
}: {
  accountName: string;
  accountEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const crumbs = crumbsFor(pathname);

  // Any navigation closes the drawer, so a tap never leaves it hanging open.
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  const groups = Array.from(new Set(NAV.map((item) => item.group)));

  return (
    <div className="admin-shell" data-nav={navOpen ? "open" : "closed"}>
      <aside className="admin-side" id="admin-nav" aria-label="Admin sections">
        <Link className="admin-brand" href="/admin">
          <span>
            <strong>Clinic admin</strong>
            <span>Dr. Amit Aggrawal</span>
          </span>
        </Link>

        <nav className="admin-nav">
          {groups.map((group) => (
            <div key={group}>
              <p className="admin-nav-group">{group}</p>
              {NAV.filter((item) => item.group === group).map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-side-foot">
          <strong>{accountName}</strong>
          <span>{accountEmail}</span>
          <form action={logoutAction} style={{ marginTop: 10 }}>
            <button type="submit" className="admin-btn admin-btn--ghost admin-btn--sm">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {navOpen ? (
        <button
          type="button"
          className="admin-scrim"
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-btn"
            aria-expanded={navOpen}
            aria-controls="admin-nav"
            onClick={() => setNavOpen((open) => !open)}
          >
            ☰ Menu
          </button>

          <nav className="admin-crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} style={{ display: "contents" }}>
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>

          <div className="admin-topbar-actions">
            <a className="admin-view-site" href="/" target="_blank" rel="noreferrer">
              View site ↗
            </a>
          </div>
        </header>

        <div className="admin-body">{children}</div>
      </div>
    </div>
  );
}
