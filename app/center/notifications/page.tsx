import { api } from "@/lib/api";
import { CenterNotifications } from "@/components/center/center-notifications";
import type { Notification } from "@/lib/types";

export default async function CenterNotificationsPage() {
  let notifications: Notification[] = [];

  try {
    const data = await api.get<Notification[]>("/notifications");
    notifications = Array.isArray(data) ? data : [];
  } catch {
    // render empty
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Notifications
        </h1>
        <p className="text-muted-foreground">
          Incoming emergency alerts and updates
        </p>
      </div>

      <CenterNotifications initialNotifications={notifications} />
    </div>
  );
}
