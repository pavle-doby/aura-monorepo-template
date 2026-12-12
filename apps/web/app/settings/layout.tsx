import { NavigationLayoutProvider } from "@/components/navigation-layout-provider";
import { pageTitle } from "@/utils/page-title";

export const generateMetadata = pageTitle("nav.settings");

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <NavigationLayoutProvider>{children}</NavigationLayoutProvider>;
}
