// GET  /api/garden    — 获取花园数据
// POST /api/garden    — 浇水/互动

import { NextRequest } from "next/server";
import { ok, serverError } from "@/lib/api-utils";
import { store } from "@/lib/data/store";

export async function GET() {
  try {
    return ok(store.getGarden());
  } catch {
    return serverError("获取花园数据失败");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "water") {
      const garden = store.waterPlant();
      return ok(garden, "浇灌成功，小植物收到一滴雨露 🌧️");
    }

    return ok(store.getGarden());
  } catch {
    return serverError("操作失败");
  }
}
