import type {
  AdminCenter,
  AdminUser,
  AuthUser,
  Notification,
  Paginated,
  Report,
  ReportDetails,
  ReportEvent,
  ReportStats,
  ReportStatus,
  Role,
  Severity,
} from "@/lib/types";

/**
 * Sample-data mode (DEMO_MODE=1): the dashboard runs without an API. Every
 * visitor gets a private copy of invented data that lives in memory only.
 */
export const isDemo = process.env.DEMO_MODE === "1";

/** When the emergency comes in that rings while somebody is watching. */
const LIVE_AFTER_MS = 20_000;
const MAX_VISITORS = 60;
const MAX_IMAGE = 300_000;

const DAY = 86_400_000;
const MINUTE = 60_000;

export class DemoError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

interface Center extends AdminCenter {
  operatingHours: string;
  coverageArea: string;
  description: string;
}
type StoredReport = Report & { events: ReportEvent[] };
interface Visitor {
  centers: Center[];
  users: AdminUser[];
  reports: StoredReport[];
  /** True once the new emergency came in. */
  rang: boolean;
  notifications: (Omit<Notification, "report"> & { role: Role })[];
  admin: Pick<AuthUser, "fullName" | "email" | "phoneNumber" | "photoUri">;
}

const iso = (time: number) => new Date(time).toISOString();
const now = () => iso(Date.now());

// --- invented data

const CENTERS: [id: string, name: string, type: string, address: string, lat: number, lng: number, number: string][] = [
  ["center-fire", "Sample Fire Station Prishtina", "fire", "Prishtina", 42.6549, 21.1683, "112"],
  ["center-ambulance", "Sample Ambulance Prishtina", "ambulance", "Prishtina", 42.6468, 21.1612, "112"],
  ["center-police", "Sample Police Station Prishtina", "police", "Prishtina", 42.6605, 21.1577, "112"],
  ["center-prizren", "Sample Fire Station Prizren", "fire", "Prizren", 42.2139, 20.7397, "112"],
  ["center-peja", "Sample Mountain Rescue Peja", "rescue", "Peja", 42.6593, 20.2887, "112"],
];

const PEOPLE = ["Sample Person A", "Sample Person B", "Sample Person C", "Sample Person D", "Sample Person E", "Sample Person F"];

const REPORTS: {
  type: string;
  severity: Severity;
  status: ReportStatus;
  ago: number;
  place: string;
  at: [number, number];
  center: string | null;
  details: string;
  note?: string;
}[] = [
  { type: "Fire", severity: "high", status: "In Progress", ago: 34 * MINUTE, place: "Ulpiana, Prishtina", at: [42.6477, 21.1629], center: "center-fire", details: "Smoke from a kitchen on the second floor. Everybody is outside.", note: "Crew on site, fire is out." },
  { type: "Car Crash", severity: "critical", status: "Active", ago: 52 * MINUTE, place: "Veternik, Prishtina", at: [42.6262, 21.1538], center: null, details: "Two cars, one person is stuck in the seat and awake." },
  { type: "Fire", severity: "medium", status: "Active", ago: 75 * MINUTE, place: "Dragodan, Prishtina", at: [42.6691, 21.1502], center: "center-fire", details: "Dry grass is burning next to the road. No houses close by." },
  { type: "Medical", severity: "high", status: "In Progress", ago: 2.2 * 60 * MINUTE, place: "Bregu i Diellit, Prishtina", at: [42.6529, 21.1805], center: "center-ambulance", details: "Strong chest pain for twenty minutes. Takes medicine for the heart." },
  { type: "Rescue", severity: "medium", status: "Active", ago: 3.5 * 60 * MINUTE, place: "Rugova, Peja", at: [42.6899, 20.1712], center: "center-peja", details: "Two hikers lost the trail. They have light and warm clothes." },
  { type: "Violence", severity: "high", status: "Resolved", ago: 9 * 60 * MINUTE, place: "Qendra, Prishtina", at: [42.6629, 21.1655], center: "center-police", details: "A fight in front of a shop. Nobody is badly hurt.", note: "Statements taken." },
  { type: "Fire", severity: "high", status: "Resolved", ago: 1.1 * DAY, place: "Mati 1, Prishtina", at: [42.6378, 21.1789], center: "center-fire", details: "A car is on fire in a parking lot.", note: "Put out with foam, no injuries." },
  { type: "Medical", severity: "medium", status: "Resolved", ago: 1.6 * DAY, place: "Lakrishte, Prishtina", at: [42.6573, 21.1521], center: "center-ambulance", details: "An older person fell on the stairs and can't stand up." },
  { type: "Other", severity: "low", status: "Cancelled", ago: 2.1 * DAY, place: "Arbëria, Prishtina", at: [42.6664, 21.1489], center: "center-police", details: "Loud noise from a building site. Cancelled by the reporter." },
  { type: "Rescue", severity: "high", status: "Resolved", ago: 2.4 * DAY, place: "Germia, Prishtina", at: [42.6731, 21.2022], center: "center-fire", details: "A child climbed a tree and can't get down.", note: "Brought down with the ladder." },
  { type: "Car Crash", severity: "medium", status: "Resolved", ago: 3.3 * DAY, place: "Ortakoll, Prizren", at: [42.2211, 20.7278], center: "center-prizren", details: "A car hit a road sign. Oil on the road." },
  { type: "Fire", severity: "low", status: "Resolved", ago: 3.9 * DAY, place: "Kalabria, Prishtina", at: [42.6391, 21.1598], center: "center-fire", details: "A trash container is burning next to a school." },
  { type: "Fire", severity: "critical", status: "Resolved", ago: 4.5 * DAY, place: "Industrial zone, Prishtina", at: [42.6205, 21.1321], center: "center-fire", details: "Fire in a storage hall with wood.", note: "Three crews, under control after two hours." },
  { type: "Medical", severity: "low", status: "Resolved", ago: 5.2 * DAY, place: "Dardania, Prishtina", at: [42.6512, 21.1562], center: "center-ambulance", details: "Cut hand, the bleeding has stopped." },
  { type: "Rescue", severity: "medium", status: "Resolved", ago: 5.8 * DAY, place: "Dodona, Prishtina", at: [42.6643, 21.1712], center: "center-fire", details: "Three people are stuck in an elevator." },
  { type: "Fire", severity: "medium", status: "Resolved", ago: 6.3 * DAY, place: "Fushë Kosovë", at: [42.6359, 21.0936], center: "center-fire", details: "Chimney fire in a family house." },
];

function timeline(start: number, status: ReportStatus, ago: number, note?: string): ReportEvent[] {
  const event = (
    type: ReportEvent["type"],
    after: number,
    toStatus: ReportStatus,
    fromStatus: ReportStatus | null = null,
    text: string | null = null,
  ): ReportEvent => ({ type, fromStatus, toStatus, note: text, createdAt: iso(start - ago + after) });
  const events = [event("created", 0, "Active")];
  if (status === "Cancelled") events.push(event("cancelled", 4 * MINUTE, "Cancelled", "Active"));
  if (status === "In Progress" || status === "Resolved") {
    events.push(event("status_changed", (3 + (ago % 5)) * MINUTE, "In Progress", "Active", status === "In Progress" ? (note ?? null) : null));
  }
  if (status === "Resolved") events.push(event("status_changed", 58 * MINUTE, "Resolved", "In Progress", note ?? null));
  return events;
}

/** Everything follows from the time the demo was opened, so a restarted server shows the same data. */
function newVisitor(start: number): Visitor {
  const before = (ago: number) => iso(start - ago);
  const reports = REPORTS.map((item, index): StoredReport => {
    const events = timeline(start, item.status, item.ago, item.note);
    return {
      id: `report-${index + 1}`,
      emergencyType: item.type,
      latitude: item.at[0],
      longitude: item.at[1],
      locationAccuracy: 12,
      locationAddress: item.place,
      details: item.details,
      status: item.status,
      severity: item.severity,
      userId: `user-${(index % PEOPLE.length) + 1}`,
      centerId: item.center,
      note: item.note ?? null,
      createdAt: before(item.ago),
      updatedAt: events.at(-1)!.createdAt,
      events,
    };
  });
  const note = (report: StoredReport, role: Role, read: boolean) => ({
    id: `${role}-${report.id}`,
    report_id: report.id,
    title: `New report: ${report.emergencyType}`,
    message: `${report.locationAddress}: ${report.details}`,
    is_read: read,
    createdAt: report.createdAt,
    role,
  });
  return {
    reports,
    rang: false,
    centers: CENTERS.map(([id, centerName, centerType, locationAddress, latitude, longitude, emergencyPhoneNumber], index) => ({
      id,
      email: `${id}@example.com`,
      centerName,
      centerType,
      locationAddress,
      latitude,
      longitude,
      phoneNumber: `+383 38 000 00${index + 1}`,
      emergencyPhoneNumber,
      logoUri: null,
      isActive: true,
      createdAt: before((120 - index * 9) * DAY),
      operatingHours: "Day and night",
      coverageArea: locationAddress,
      description: "Invented center for this demo.",
    })),
    users: PEOPLE.map((fullName, index) => ({
      id: `user-${index + 1}`,
      email: `person${index + 1}@example.com`,
      fullName,
      phoneNumber: `+383 44 000 00${index + 1}`,
      photoUri: null,
      createdAt: before((90 - index * 11) * DAY),
    })),
    notifications: [
      ...reports.filter((item) => item.centerId === "center-fire").slice(0, 6).map((item) => note(item, "center", true)),
      ...reports.filter((item) => item.centerId === null).map((item) => note(item, "admin", true)),
    ],
    admin: { fullName: "Demo Admin", email: "admin@example.com", phoneNumber: null, photoUri: null },
  };
}

// --- sessions

const visitors = new Map<string, Visitor>();

/** An unsigned token: it only says which sample role and which copy of the data. */
export function demoTokens(role: Role) {
  const start = Math.floor(Date.now() / 1000);
  const payload = { sub: crypto.randomUUID(), role, iat: start, exp: start + 7 * 24 * 60 * 60 };
  const token = `demo.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.demo`;
  return { access_token: token, refresh_token: "" };
}

function open(token: string | undefined) {
  let claims: { sub?: unknown; role?: unknown; iat?: unknown } = {};
  try {
    claims = JSON.parse(Buffer.from(token?.split(".")[1] ?? "", "base64url").toString("utf8"));
  } catch {
    // Handled below: no role means no session.
  }
  if (typeof claims.sub !== "string" || claims.sub.length > 40 || typeof claims.iat !== "number" || claims.iat * 1000 > Date.now() || (claims.role !== "admin" && claims.role !== "center")) {
    throw new DemoError(401, "Not signed in");
  }
  const role: Role = claims.role;
  const start = claims.iat * 1000;
  let visitor = visitors.get(claims.sub);
  if (!visitor) {
    visitor = newVisitor(start);
    if (visitors.size >= MAX_VISITORS) visitors.delete(visitors.keys().next().value!);
    visitors.set(claims.sub, visitor);
  }
  const liveAt = start + LIVE_AFTER_MS;
  if (!visitor.rang && Date.now() >= liveAt) bringInReport(visitor, role, liveAt);
  return { visitor, role, liveAt };
}

// --- answers

const OWN_CENTER = "center-fire";

const personOf = (visitor: Visitor, id: string | null) => {
  const user = visitor.users.find((item) => item.id === id);
  return user ? { id: user.id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber } : null;
};
const isOpen = (report: Report) => report.status === "Active" || report.status === "In Progress";

function present(visitor: Visitor, stored: StoredReport): Report {
  const { events, ...report } = stored;
  return { ...report, updatedAt: events.at(-1)?.createdAt ?? null, reporter: personOf(visitor, report.userId) };
}

function details(visitor: Visitor, stored: StoredReport): ReportDetails {
  const report = present(visitor, stored);
  const center = visitor.centers.find((item) => item.id === report.centerId);
  return {
    ...report,
    reporter: report.reporter && {
      ...report.reporter,
      ...(isOpen(report) && { dateOfBirth: "1990-01-01", height: 175, weight: 72, bloodType: "O+", allergies: ["Penicillin"], conditions: [], medications: null }),
    },
    center: center
      ? { id: center.id, centerName: center.centerName, phoneNumber: center.phoneNumber, emergencyPhoneNumber: center.emergencyPhoneNumber }
      : null,
    timeline: stored.events,
    emergencyContacts: isOpen(report) ? [{ name: "Sample Contact", phoneNumber: "+383 44 000 099", relationship: "Family" }] : [],
  };
}

function account({ visitor, role }: ReturnType<typeof open>): AuthUser {
  if (role === "admin") return { id: "admin", role, ...visitor.admin };
  const center = visitor.centers.find((item) => item.id === OWN_CENTER);
  if (!center) throw new DemoError(401, "This account was deleted");
  return { ...center, role, fullName: null };
}

function paginate<T>(list: T[], query: URLSearchParams): Paginated<T> {
  const page = Math.max(1, Number(query.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.get("limit")) || 20));
  return { data: list.slice((page - 1) * limit, page * limit), total: list.length, page, limit };
}

const count = (reports: Report[], status: ReportStatus) => reports.filter((item) => item.status === status).length;
const byStatus = (reports: Report[]) => ({
  Active: count(reports, "Active"),
  "In Progress": count(reports, "In Progress"),
  Resolved: count(reports, "Resolved"),
  Cancelled: count(reports, "Cancelled"),
});

function statistics(reports: StoredReport[], days: number): ReportStats {
  const byType: Record<string, number> = {};
  for (const { emergencyType } of reports) byType[emergencyType] = (byType[emergencyType] ?? 0) + 1;
  const waits = reports.flatMap(({ createdAt, events }) => {
    const answer = events.find((event) => event.toStatus === "In Progress");
    return answer ? [(Date.parse(answer.createdAt) - Date.parse(createdAt)) / MINUTE] : [];
  });
  return {
    total: reports.length,
    byStatus: byStatus(reports),
    openCritical: reports.filter((item) => isOpen(item) && item.severity === "critical").length,
    days,
    byType,
    byDay: Array.from({ length: days }, (_, index) => {
      const date = iso(Date.now() - (days - 1 - index) * DAY).slice(0, 10);
      return { date, count: reports.filter((item) => item.createdAt.startsWith(date)).length };
    }),
    avgResponseMinutes: waits.length ? Math.round((waits.reduce((a, b) => a + b, 0) / waits.length) * 10) / 10 : null,
  };
}

/** Keeps only expected, short values: visitors type them. */
function clean(body: unknown, keys: string[]) {
  const input = (body ?? {}) as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const key of keys) {
    const value = input[key];
    if (value === undefined) continue;
    const isImage = key === "photoUri" || key === "logoUri";
    if (typeof value === "string" && value.length > (isImage ? MAX_IMAGE : 1000)) {
      throw new DemoError(400, isImage ? "Use a picture under 200 KB in this demo." : "This text is too long.");
    }
    if (value === null || ["string", "number", "boolean"].includes(typeof value)) result[key] = value;
  }
  return result;
}

const CENTER_KEYS = ["email", "centerName", "centerType", "locationAddress", "latitude", "longitude", "phoneNumber", "emergencyPhoneNumber", "logoUri", "operatingHours", "coverageArea", "description"];

/** Answers the same paths as the real API. */
export function demoRequest<T>(method: string, url: string, { body, token }: { body?: unknown; token?: string } = {}): T {
  return structuredClone(answer(method, url, body, token)) as T;
}

function answer(method: string, url: string, body: unknown, token?: string): unknown {
  const [path, search = ""] = url.split("?");
  const query = new URLSearchParams(search);
  if (path === "/auth/login") throw new DemoError(401, "Accounts are not part of this demo. Use one of the two buttons.");

  const session = open(token);
  const { visitor, role } = session;
  const isAdmin = role === "admin";
  const own = visitor.reports.filter((item) => isAdmin || item.centerId === OWN_CENTER);
  const [, area, id, action] = path.split("/").map(decodeURIComponent);
  const route = `${method} /${area}`;

  if (path === "/auth/me") return account(session);
  if (path === "/auth/logout") return {};

  if (path === "/reports/stats") return { data: statistics(own, 7) };
  if (route === "GET /reports" && !id) {
    const filters = ["status", "severity", "emergencyType"] as const;
    const list = own.filter(
      (item) =>
        filters.every((key) => !query.get(key) || item[key] === query.get(key)) &&
        (query.get("unassigned") !== "true" || item.centerId === null),
    );
    return paginate(list.map((item) => present(visitor, item)), query);
  }
  if (area === "reports") {
    const report = own.find((item) => item.id === id);
    if (!report) throw new DemoError(404, "Report not found");
    if (method === "GET") return { data: details(visitor, report) };
    if (method === "DELETE") {
      visitor.reports = visitor.reports.filter((item) => item !== report);
      return {};
    }
    const change = (type: ReportEvent["type"], from: ReportStatus, note: string | null) => {
      report.events.push({ type, fromStatus: from, toStatus: report.status, note, createdAt: now() });
    };
    if (action === "assign") {
      const center = visitor.centers.find((item) => item.id === (body as { centerId?: string }).centerId);
      if (!isAdmin || !center) throw new DemoError(400, "Choose a center");
      report.centerId = center.id;
      change("assigned", report.status, center.centerName);
    } else {
      const before = report.status;
      Object.assign(report, clean(body, ["status", "severity", "note"]));
      if (report.status !== before) change("status_changed", before, report.note);
    }
    return { data: present(visitor, report) };
  }

  if (area === "notifications") {
    const mine = visitor.notifications.filter((item) => item.role === role).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (id === "unread-count") return { data: { count: mine.filter((item) => !item.is_read).length } };
    if (method === "PATCH") {
      for (const item of mine) if (id === "read-all" || item.id === id) item.is_read = true;
      return {};
    }
    return {
      data: mine.map((item) => {
        const report = visitor.reports.find((entry) => entry.id === item.report_id);
        return { ...item, report: report ? present(visitor, report) : null };
      }),
    };
  }

  if (path === "/profile/center" && !isAdmin) {
    Object.assign(visitor.centers.find((item) => item.id === OWN_CENTER)!, clean(body, CENTER_KEYS));
    return account(session);
  }
  if (path === "/profile/admin" && isAdmin) {
    Object.assign(visitor.admin, clean(body, ["fullName", "email", "phoneNumber", "photoUri"]));
    return account(session);
  }
  if (area === "profile") throw new DemoError(403, "This is switched off in the demo.");

  if (!isAdmin) throw new DemoError(403, "Only administrators can do this");
  if (path === "/admin/stats") {
    return { totalUsers: visitor.users.length, totalCenters: visitor.centers.length, totalReports: visitor.reports.length, reportsByStatus: byStatus(visitor.reports) };
  }
  if (path === "/users/center") {
    const center = { logoUri: null, locationAddress: null, latitude: null, longitude: null, phoneNumber: null, emergencyPhoneNumber: null, ...clean(body, CENTER_KEYS) };
    visitor.centers.unshift({ ...center, id: crypto.randomUUID(), isActive: true, createdAt: now() } as unknown as Center);
    return {};
  }
  if (area === "admin" && (id === "users" || id === "centers")) {
    const list: (AdminUser | Center)[] = visitor[id];
    const [, , , itemId, state] = path.split("/").map(decodeURIComponent);
    if (!itemId) return paginate(list, query);
    const item = list.find((entry) => entry.id === itemId);
    if (!item) throw new DemoError(404, "Not found");
    if (method === "DELETE") {
      list.splice(list.indexOf(item), 1);
      return {};
    }
    if (state) (item as Center).isActive = state === "activate";
    else Object.assign(item, clean(body, id === "users" ? ["email", "fullName", "phoneNumber", "photoUri"] : CENTER_KEYS));
    return item;
  }
  throw new DemoError(404, "Not found");
}

// --- live updates

function bringInReport(visitor: Visitor, role: Role, time: number) {
  const createdAt = iso(time);
  visitor.rang = true;
  visitor.reports.unshift({
    id: "report-live",
    emergencyType: "Fire",
    latitude: 42.6586,
    longitude: 21.1609,
    locationAccuracy: 9,
    locationAddress: "Qendra, Prishtina",
    details: "Smoke is coming out of a window on the third floor.",
    status: "Active",
    severity: "critical",
    userId: "user-2",
    centerId: role === "admin" ? null : OWN_CENTER,
    note: null,
    createdAt,
    updatedAt: createdAt,
    events: [{ type: "created", fromStatus: null, toStatus: "Active", note: null, createdAt }],
  });
  visitor.notifications.unshift({
    id: "notification-live",
    report_id: "report-live",
    title: "New report: Fire",
    message: "Qendra, Prishtina: Smoke is coming out of a window on the third floor.",
    is_read: false,
    createdAt,
    role,
  });
}

export function demoStream(token: string | undefined, signal: AbortSignal) {
  const { liveAt } = open(token);
  const encoder = new TextEncoder();
  let timers: NodeJS.Timeout[] = [];
  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  return new ReadableStream<Uint8Array>({
    start(controller) {
      const ping = () => controller.enqueue(encoder.encode(": ping\n\n"));
      ping();
      timers.push(setInterval(ping, 25_000));
      // After this moment the list already has it, so a later connection doesn't ring again.
      const wait = liveAt - Date.now();
      if (wait > 0) {
        timers.push(
          setTimeout(() => {
            const { data } = demoRequest<{ data: Notification[] }>("GET", "/notifications", { token });
            const event = data.find((item) => item.id === "notification-live");
            if (event) controller.enqueue(encoder.encode(`event: notification\ndata: ${JSON.stringify(event)}\n\n`));
          }, wait + 50),
        );
      }
      signal.addEventListener("abort", stop);
    },
    cancel: stop,
  });
}
