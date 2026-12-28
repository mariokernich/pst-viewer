'use client'

import { usePathname } from 'next/navigation'
import { AppLink } from '@/components/ui/app-link'
import { cn } from '@/lib/cn'

/** Link of the main navigation; marked while its page or a page below it is open. */
export function NavLink({ href, children }: { href: string; children: string }) {
  const pathname = usePathname()
  const current = !href.includes('#') && pathname.startsWith(href)
  return (
    <AppLink
      href={href}
      aria-current={current ? (pathname === href ? 'page' : 'true') : undefined}
      className={cn(
        'inline-flex h-9 items-center whitespace-nowrap rounded-full px-2.5 text-sm font-medium transition-colors hover:bg-card-muted hover:text-foreground xl:px-3.5',
        current ? 'bg-card-muted text-foreground' : 'text-muted',
      )}
    >
      {children}
    </AppLink>
  )
}
