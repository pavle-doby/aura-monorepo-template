import { pageTitle } from "@/utils/page-title";
import { OnboardingWizard } from "./components/onboarding-wizard";

export const generateMetadata = pageTitle("onboarding.title");

export default function OnboardingPage() {
  return (
    <div className="flex min-h-svh justify-center p-6">
      <div className="w-full max-w-lg">
        <OnboardingWizard />
      </div>
    </div>
  );
}
