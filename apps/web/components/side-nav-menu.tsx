"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOutIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@repo/ui-web";
import { useT } from "@repo/i18n/client";
import { SignOutDialog } from "@/components/sign-out-dialog";
import { FOOTER_ITEMS, NAV_ITEMS, isNavGroup } from "@/utils/nav-items";
import { isActivePath } from "@/utils/is-active-path";
import { SidebarNavGroup } from "@/components/sidebar-nav-group";
import { BrandMark } from "@/components/brand-mark";

// Hide text and chevrons when the sidebar is collapsed to icons
const LABEL_CLASSES = "group-data-[collapsible=icon]:hidden";

export function SideNavMenu() {
  const { t } = useT();
  const pathname = usePathname();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const ToggleIcon = isCollapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon;
  const toggleLabel = t(isCollapsed ? "nav.expandSidebar" : "nav.collapseSidebar");

  function handleToggle() {
    toggleSidebar();
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          {/* Brand links home; the icon beside it toggles the sidebar. When collapsed, the
              name hides and the logo stacks above the toggle. */}
          <SidebarMenuItem className="flex items-center gap-1 group-data-[collapsible=icon]:flex-col">
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="Aura"
              className="gap-2.5 text-xl font-semibold"
            >
              {/* Brand name, not translated */}
              <Link href="/" aria-label="Aura">
                {/* Override the menu button's [&_svg]:size-4 so the mark isn't shrunk */}
                <BrandMark className="size-8!" />
                <span className={LABEL_CLASSES}>Aura</span>
              </Link>
            </SidebarMenuButton>
            <SidebarMenuButton
              onClick={handleToggle}
              aria-label={toggleLabel}
              tooltip={toggleLabel}
              className="size-8 shrink-0 justify-center"
            >
              <ToggleIcon />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAV_ITEMS.map((item) =>
              isNavGroup(item) ? (
                <SidebarNavGroup key={item.labelKey} group={item} />
              ) : (
                <SidebarMenuItem key={item.labelKey}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActivePath(pathname, item.href)}
                    tooltip={t(item.labelKey)}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span className={LABEL_CLASSES}>{t(item.labelKey)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {FOOTER_ITEMS.map((item) => (
            <SidebarMenuItem key={item.labelKey}>
              <SidebarMenuButton
                asChild
                isActive={isActivePath(pathname, item.href)}
                tooltip={t(item.labelKey)}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span className={LABEL_CLASSES}>{t(item.labelKey)}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          <SidebarMenuItem>
            <SignOutDialog>
              <SidebarMenuButton tooltip={t("nav.logOut")}>
                <LogOutIcon />
                <span className={LABEL_CLASSES}>{t("nav.logOut")}</span>
              </SidebarMenuButton>
            </SignOutDialog>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
