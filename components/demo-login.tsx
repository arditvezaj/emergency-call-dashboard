import Image from "next/image";
import { openDemoAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const ROLES = [
  {
    role: "center",
    title: "Open as an emergency center",
    text: "Own reports, map and alerts. A new emergency comes in after 20 seconds, with an alarm sound.",
  },
  {
    role: "admin",
    title: "Open as an administrator",
    text: "All reports, assigning them to centers, and managing centers and users.",
  },
] as const;

/** Start page of the sample-data mode: no accounts, just the two roles. */
export function DemoLogin() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <Image src="/icon.png" alt="" width={96} height={96} className="rounded-xl" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            EmergencyHub demo
          </h1>
          <p className="text-sm text-muted-foreground">
            The dashboard that emergency centers use to answer reports from the
            Emergency Call app. All people, centers and reports are invented.
          </p>
        </div>
        {ROLES.map(({ role, title, text }) => (
          <Card key={role}>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{text}</p>
              <form action={openDemoAction.bind(null, role)}>
                <Button type="submit" className="h-11 w-full">
                  {title}
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
