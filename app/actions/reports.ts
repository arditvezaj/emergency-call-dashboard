"use server";

import { createClient } from "@/lib/supabase/server";

export async function updateReportStatus(
  reportId: string,
  status: string,
  note?: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const updateData: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  };
  if (note) updateData.note = note;

  const { error } = await supabase
    .from("reports")
    .update(updateData)
    .eq("id", reportId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
