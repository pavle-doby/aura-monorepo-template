"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  SidebarMenuButton,
} from "@repo/ui-web";
import { useT } from "@repo/i18n/client";
import type { NavGroup } from "@/utils/nav-items";
import { isActivePath } from "@/utils/is-active-path";

// Sidebar collapsed to icons: the group icon opens a menu of its sub pages
export function SidebarNavGroupDropdown({ group }: { group: NavGroup }) {
  const { t } = useT();
  const pathname = usePathname();
  const label = t(group.labelKey);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton tooltip={label} aria-label={label}>
          <group.icon />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {group.items.map((sub) => (
          <DropdownMenuItem
            key={sub.href}
            asChild
            className="data-active:bg-accent data-active:font-medium data-active:text-accent-foreground"
          >
            <Link
              href={sub.href}
              data-active={isActivePath(pathname, sub.href) || undefined}
              aria-current={isActivePath(pathname, sub.href) ? "page" : undefined}
            >
              <sub.icon />
              {t(sub.labelKey)}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
