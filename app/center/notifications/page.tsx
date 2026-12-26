import { CenterNotifications } from "@/components/center/center-notifications";

export default function CenterNotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Notifications
        </h1>
        <p className="text-muted-foreground">
          The latest emergency alerts and updates
        </p>
      </div>

      <CenterNotifications />
    </div>
  );
}
