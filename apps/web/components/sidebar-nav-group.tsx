"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useSidebar,
} from "@repo/ui-web";
import { useT } from "@repo/i18n/client";
import type { NavGroup } from "@/utils/nav-items";
import { isActivePath } from "@/utils/is-active-path";
import { SidebarNavGroupDropdown } from "@/components/sidebar-nav-group-dropdown";

// Collapsed to icons: keep sub page icons visible and centred instead of hiding them
const ICON_MODE_SUB_CLASSES =
  "group-data-[collapsible=icon]:mx-0! group-data-[collapsible=icon]:flex! group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:px-0";
const ICON_MODE_SUB_BUTTON_CLASSES =
  "group-data-[collapsible=icon]:flex! group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0";
const LABEL_CLASSES = "group-data-[collapsible=icon]:hidden";

// A sidebar group: no route of its own, it only reveals its sub pages
export function SidebarNavGroup({ group }: { group: NavGroup }) {
  const { t } = useT();
  const pathname = usePathname();
  const { state, isMobile } = useSidebar();
  const isIconMode = state === "collapsed" && !isMobile;
  const hasActiveChild = group.items.some(({ href }) => isActivePath(pathname, href));
  const [isOpen, setIsOpen] = useState(Boolean(group.defaultOpen) || hasActiveChild);

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
  }

  return (
    // Collapsed to icons, the group is always open so its sub page icons stay visible,
    // and the group icon opens a dropdown of the sub pages instead of toggling
    <Collapsible
      asChild
      open={isIconMode || isOpen}
      onOpenChange={handleOpenChange}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        {isIconMode ? (
          <SidebarNavGroupDropdown group={group} />
        ) : (
          <CollapsibleTrigger asChild>
            <SidebarMenuButton>
              <group.icon />
              <span>{t(group.labelKey)}</span>
              <ChevronRightIcon className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
        )}
        <CollapsibleContent>
          <SidebarMenuSub className={ICON_MODE_SUB_CLASSES}>
            {group.items.map((sub) => (
              <SidebarMenuSubItem key={sub.href}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuSubButton
                      asChild
                      isActive={isActivePath(pathname, sub.href)}
                      className={ICON_MODE_SUB_BUTTON_CLASSES}
                    >
                      <Link href={sub.href}>
                        <sub.icon />
                        <span className={LABEL_CLASSES}>{t(sub.labelKey)}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </TooltipTrigger>
                  <TooltipContent side="right" hidden={!isIconMode}>
                    {t(sub.labelKey)}
                  </TooltipContent>
                </Tooltip>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}
