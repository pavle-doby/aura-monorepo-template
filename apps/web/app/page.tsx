import type { Metadata } from "next";
import { getT } from "@repo/i18n/server";
import { NavigationLayoutProvider } from "@/components/navigation-layout-provider";
import { WelcomeCard } from "./components/welcome-card";

// Written out: the root layout's title template skips a page in its own segment
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: { absolute: `${t("nav.home")} | Aura` } };
}

export default function HomePage() {
  return (
    <NavigationLayoutProvider>
      <div className="flex flex-1 flex-col items-center p-4 md:p-6">
        <WelcomeCard />
      </div>
    </NavigationLayoutProvider>
  );
}
