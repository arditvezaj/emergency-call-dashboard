import { cookies } from "next/headers";
import { api } from "@/lib/api";
import { CenterNotifications } from "@/components/center/center-notifications";
import {
  appendReportTypesToPath,
  filterNotificationsForCenter,
} from "@/lib/center-scope";
import type { Notification } from "@/lib/types";

export default async function CenterNotificationsPage() {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get("user_data")?.value ?? "{}");
  const centerType = user.centerType ?? null;

  let notifications: Notification[] = [];

  try {
    const data = await api.get<Notification[]>(
      appendReportTypesToPath("/notifications", centerType),
    );
    notifications = Array.isArray(data)
      ? filterNotificationsForCenter(data, centerType)
      : [];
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

      <CenterNotifications
        initialNotifications={notifications}
        centerType={centerType}
      />
    </div>
  );
}
