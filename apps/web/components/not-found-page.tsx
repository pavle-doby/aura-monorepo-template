import Link from "next/link";
import { HomeIcon } from "lucide-react";
import { getT } from "@repo/i18n/server";
import { Button } from "@repo/ui-web/components/button";
import { Card, CardContent } from "@repo/ui-web/components/card";

// The 404 page: a card with the code, what's missing, and a way home
export async function NotFoundPage() {
  const { t } = await getT();

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-6 py-6 text-center">
          <p className="text-7xl font-bold tracking-tight text-muted-foreground/50">404</p>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold">{t("notFound.title")}</h1>
            <p className="text-muted-foreground">{t("notFound.description")}</p>
          </div>
          <Button asChild size="lg" className="w-full">
            <Link href="/">
              <HomeIcon />
              {t("notFound.home")}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
