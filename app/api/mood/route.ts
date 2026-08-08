// GET    /api/mood        — 获取心情记录列表
// POST   /api/mood        — 创建新心情记录

import { NextRequest } from "next/server";
import { ok, fail, serverError } from "@/lib/api-utils";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  try {
    const moods = store.getMoods();
    return ok(moods);
  } catch (e) {
    return serverError("获取心情记录失败");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { moodType, content, image } = body;

    if (!moodType || !content) {
      return fail("请选择心情并写下内容");
    }

    const record = store.createMood("demo-user-001", { moodType, content, image });
    const garden = store.getGarden();

    return ok({ record, garden }, "记录已收进云朵，花园获得雨露 💧");
  } catch (e) {
    return serverError("保存失败");
  }
}
