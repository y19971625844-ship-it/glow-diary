// GET /api/report  — 获取月度报告数据

import { ok, serverError } from "@/lib/api-utils";
import { store } from "@/lib/data/store";

export async function GET() {
  try {
    return ok(store.getReportData());
  } catch {
    return serverError("生成报告失败");
  }
}
