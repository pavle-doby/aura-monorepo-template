import type { LucideIcon } from "lucide-react";
import type { TranslationResources } from "@repo/i18n";
import { HomeIcon, SettingsIcon } from "lucide-react";

// Single source for every navigation surface (sidebar, mobile bottom nav, mobile header).
// An item is either a link or a group; a group has no route of its own and lists sub pages
// (a dropdown in the collapsed sidebar, a drawer in the mobile bottom nav).
type NavLabelKey = `nav.${keyof TranslationResources["nav"]}`;
export type NavSubItem = { labelKey: NavLabelKey; href: string; icon: LucideIcon };
export type NavItem =
  | { labelKey: NavLabelKey; icon: LucideIcon; href: string; items?: never; defaultOpen?: never }
  | {
      labelKey: NavLabelKey;
      icon: LucideIcon;
      href?: never;
      items: readonly NavSubItem[];
      // Primary groups start expanded in the sidebar
      defaultOpen?: boolean;
    };
export type NavGroup = Extract<NavItem, { items: readonly NavSubItem[] }>;

// Typed as NavItem (not `as const`) so `"items" in item` narrows before any group exists
export const NAV_ITEMS: readonly NavItem[] = [{ labelKey: "nav.home", icon: HomeIcon, href: "/" }];

// Secondary items: sidebar footer on desktop, header menu sheet on mobile
export const FOOTER_ITEMS: readonly NavSubItem[] = [
  { labelKey: "nav.settings", icon: SettingsIcon, href: "/settings" },
];

export function isNavGroup(item: NavItem): item is NavGroup {
  return item.items !== undefined;
}
