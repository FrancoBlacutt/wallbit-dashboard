"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Bell, ArrowLeftRight, Bot } from "lucide-react"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bot", label: "Bot de Inversión", icon: Bot },
  { href: "/alerts", label: "Centro de Oportunidades", icon: Bell },
  { href: "/exchange", label: "Tipo de cambio", icon: ArrowLeftRight },
]

function WallbitMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-8 w-8 place-items-center rounded-md bg-teal/10 ring-1 ring-teal/30">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M3 6.5 6.8 17.5 10.2 8.3 13.6 17.5 17.4 6.5"
            stroke="var(--brand-teal)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="6.8" r="1.6" fill="var(--brand-teal)" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-text-primary">Wallbit</span>
        <span className="block text-[10px] uppercase tracking-[0.18em] text-text-tertiary">Finanzas</span>
      </div>
    </div>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-border bg-[var(--bg-secondary)] px-3 py-5">
      <div className="px-2 pb-7">
        <WallbitMark />
      </div>

      <nav className="flex flex-col gap-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-teal/10 text-teal"
                  : "text-text-secondary hover:bg-[var(--bg-tertiary)] hover:text-text-primary"
              )}
            >
              <Icon className={cn("h-[18px] w-[18px]", active ? "text-teal" : "text-text-tertiary group-hover:text-text-secondary")} />
              <span className="truncate">{label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-border bg-[var(--bg-tertiary)] p-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-positive animate-pulse-dot" />
          <span className="text-xs font-medium text-text-secondary">Cuenta conectada</span>
        </div>
        <p className="mt-1 text-[11px] text-text-tertiary">MCP Wallbit · API en vivo</p>
      </div>
    </aside>
  )
}
