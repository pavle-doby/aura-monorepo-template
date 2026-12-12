"use client";

import { SidebarProvider } from "@repo/ui-web/components/sidebar";
import { SideNavMenu } from "@/components/side-nav-menu";
import { MobileHeader } from "@/components/mobile-header";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { OnboardingGuard } from "@/components/onboarding-guard";
import { TermsGate } from "@/components/terms-gate";
import { useSidebarOpen } from "@/hooks/use-sidebar-open";
import { useIdentifyUser } from "@/hooks/use-identify-user";

export function NavigationLayoutProvider({ children }: { children: React.ReactNode }) {
  const { open, onOpenChange } = useSidebarOpen();
  useIdentifyUser();

  return (
    <SidebarProvider open={open} onOpenChange={onOpenChange}>
      {/* Desktop and tablet sidebar — hidden on mobile */}
      <div className="hidden md:contents">
        <SideNavMenu />
      </div>
      <div className="flex flex-1 flex-col">
        <MobileHeader />
        <main className="flex flex-1 flex-col pb-32 md:pb-0">
          <OnboardingGuard>{children}</OnboardingGuard>
        </main>
      </div>
      <MobileBottomNav />
      <TermsGate />
    </SidebarProvider>
  );
}
