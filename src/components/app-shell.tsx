"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth";

const NAV: { href: string; label: string }[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/premium", label: "Premium" },
  { href: "/attendance", label: "Attendance" },
  { href: "/marks", label: "Marks" },
  { href: "/timetable", label: "Timetable" },
  { href: "/calendar", label: "Calendar" },
  { href: "/attendance-tools", label: "Attendance Tools" },
  { href: "/academic-tools", label: "Academic Tools" },
  { href: "/resources", label: "Resources" },
  { href: "/career", label: "Career" },
  { href: "/analytics", label: "Analytics" },
  { href: "/notifications", label: "Notifications" },
  { href: "/settings", label: "Settings" },
  { href: "/profile", label: "Profile" },
  { href: "/helper", label: "Helper" },
  { href: "/admin", label: "Admin" },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1 p-2">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={cn(
            "rounded-md px-3 py-2 text-sm font-medium hover:bg-muted",
            path === item.href && "bg-muted text-primary",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="hidden w-56 shrink-0 border-r border-border bg-card md:block">
        <div className="border-b border-border p-4 text-lg font-bold">AcademiX</div>
        <NavLinks />
        <div className="p-2">
          <form action={logoutAction}>
            <Button type="submit" variant="outline" className="w-full">
              Log out
            </Button>
          </form>
        </div>
      </aside>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-3 py-2 md:hidden">
          <span className="font-semibold">AcademiX</span>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
              <div className="border-b border-border p-4 text-lg font-bold">Menu</div>
              <NavLinks onNavigate={() => setOpen(false)} />
              <div className="p-2">
                <form action={logoutAction}>
                  <Button type="submit" variant="outline" className="w-full">
                    Log out
                  </Button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </header>
        <main className="flex-1 p-4">{children}</main>
      </div>
    </div>
  );
}
