"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { SearchBar } from "@/components/search/SearchBar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Navegación única: las páginas del diario. */
const NAV_LINKS: Array<{ href: string; label: string }> = [
  { href: "/", label: "Portada" },
  { href: "/redaccion", label: "Mesa de redacción" },
  { href: "/noticias", label: "Noticias" },
  { href: "/buscar", label: "Buscar" },
];

/**
 * Masthead de prensa: cabecera con marca display expandida y una fila de
 * secciones estilo pestañas de periódico (activo = subrayado de 2px).
 */
export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        {/* Menú móvil */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Abrir menú"
              className="touch-target"
            >
              <Menu aria-hidden className="size-5" />
            </Button>
          </SheetTrigger>
          {/* Curva de drawer (iOS) en lugar del ease-in-out genérico. */}
          <SheetContent side="left" className="w-80 duration-300 ease-drawer">
            <SheetHeader>
              <SheetTitle className="font-display text-xl font-extrabold uppercase tracking-tight">
                {SITE_NAME}
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4 pb-6">
              <SearchBar onNavigate={() => setMobileMenuOpen(false)} />
              <nav aria-label="Secciones" className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <MobileNavLink
                    key={link.href}
                    href={link.href}
                    active={pathname === link.href}
                    onNavigate={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </MobileNavLink>
                ))}
              </nav>
            </div>
          </SheetContent>
        </Sheet>

        <Link
          href="/"
          className="flex min-w-0 items-baseline gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="font-display text-2xl font-extrabold uppercase tracking-tight md:font-stretch-expanded">
            {SITE_NAME}
          </span>
          <span className="hidden truncate font-mono text-2xs text-muted-foreground xl:inline">
            ideología medida en noticias políticas colombianas
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <SearchBar className="hidden w-64 md:block" />
          <ThemeToggle />
        </div>
      </div>

      {/* Secciones (escritorio): pestañas de periódico. */}
      <nav aria-label="Secciones" className="hidden border-t lg:block">
        <div className="mx-auto flex h-10 w-full max-w-7xl items-stretch gap-5 px-4 sm:px-6">
          {NAV_LINKS.map((link) => (
            <DesktopNavLink
              key={link.href}
              href={link.href}
              active={pathname === link.href}
            >
              {link.label}
            </DesktopNavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}

function DesktopNavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center border-b-2 text-sm outline-none transition-colors duration-150 ease-out-expo focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-foreground font-medium text-foreground"
          : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
      )}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "touch-target flex items-center border-l-2 px-3 py-2 text-sm outline-none transition-colors duration-150 ease-out-expo focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-foreground font-medium text-foreground"
          : "border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </Link>
  );
}
