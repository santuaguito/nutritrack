"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, ShieldCheck } from "lucide-react";
import { brand } from "@/lib/brand";
import { mobileNavigation, primaryNavigation } from "@/lib/navigation";

function Brand() {
  return (
    <Link className="brand" href="/" aria-label={`${brand.name}, inicio`}>
      <span className="brand-mark" aria-hidden="true">
        <Leaf size={21} strokeWidth={1.8} />
      </span>
      <span className="brand-copy">
        <span className="brand-name">{brand.name}</span>
        <span className="brand-tagline">{brand.tagline}</span>
      </span>
    </Link>
  );
}

function NavigationLinks({
  items,
  className,
}: {
  items: typeof primaryNavigation;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación principal" className={className}>
      {items.map(({ href, title, icon: Icon }) => {
        const isCurrent =
          href === "/"
            ? pathname === "/"
            : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            aria-current={isCurrent ? "page" : undefined}
            className={
              className === "mobile-navigation"
                ? "mobile-nav-link"
                : "nav-link"
            }
            href={href}
            key={href}
          >
            <Icon
              aria-hidden="true"
              className={
                className === "mobile-navigation" ? undefined : "nav-icon"
              }
              size={19}
              strokeWidth={1.8}
            />
            <span>{title}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <div className="app-shell">
        <aside aria-label="Navegación lateral" className="sidebar">
          <Brand />
          <p className="sidebar-label">Tu seguimiento</p>
          <NavigationLinks
            className="primary-navigation"
            items={primaryNavigation}
          />
          <div className="sidebar-note">
            <ShieldCheck aria-hidden="true" size={18} />
            <span>
              Un espacio personal, pensado para cuidar tus datos y acompañar tu
              propio recorrido.
            </span>
          </div>
        </aside>

        <div className="app-frame">
          <header className="mobile-topbar">
            <Brand />
            <span className="mobile-topbar-note">A tu ritmo</span>
          </header>
          <main className="main-content" id="main-content" tabIndex={-1}>
            {children}
          </main>
          <NavigationLinks
            className="mobile-navigation"
            items={mobileNavigation}
          />
        </div>
      </div>
    </>
  );
}
