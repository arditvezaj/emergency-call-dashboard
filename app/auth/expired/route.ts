import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, LEGACY_COOKIES, REFRESH_COOKIE } from "@/lib/session";

// Reached when the API rejects a token that looked valid (deleted account,
// changed secret). Clearing the cookies avoids a redirect loop.
export async function GET() {
  const store = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ...LEGACY_COOKIES]) {
    store.delete(name);
  }
  redirect("/login");
}
