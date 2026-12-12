import { FOOTER_ITEMS, NAV_ITEMS, isNavGroup, type NavSubItem } from "./nav-items";
import { isActivePath } from "./is-active-path";

// Every routable nav entry, so new pages get a mobile header title for free
const NAV_LINKS: NavSubItem[] = [
  ...NAV_ITEMS.flatMap<NavSubItem>((item) => (isNavGroup(item) ? item.items : [item])),
  ...FOOTER_ITEMS,
];

export function getNavTitleKey(pathname: string): NavSubItem["labelKey"] {
  return NAV_LINKS.find(({ href }) => isActivePath(pathname, href))?.labelKey ?? "nav.home";
}
