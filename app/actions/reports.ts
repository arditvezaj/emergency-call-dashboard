"use server"

import { createClient } from "@/lib/supabase/server"

const NESTJS_API_URL = (process.env.NESTJS_API_URL ?? "http://localhost:3000").replace(/\/+$/, "")

async function getBearerToken(): Promise<string | undefined> {
  try {
    const supabase = await createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()
    return session?.access_token ?? process.env.NESTJS_API_TOKEN
  } catch {
    return process.env.NESTJS_API_TOKEN
  }
}

export async function updateReportStatus(
  reportId: string,
  status: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const token = await getBearerToken()

  const res = await fetch(`${NESTJS_API_URL}/reports/${reportId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      status,
      ...(notes ? { notes } : {}),
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    return { success: false, error: text || `HTTP ${res.status}` }
  }

  return { success: true }
}
