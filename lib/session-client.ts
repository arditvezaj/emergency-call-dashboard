import type { Role } from "@/lib/types";

export const homeFor = (role: Role) =>
  role === "admin" ? "/admin" : "/center";
