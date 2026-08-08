// GET    /api/wishes   — 获取愿望列表
// POST   /api/wishes   — 创建新愿望

import { NextRequest } from "next/server";
import { ok, fail, serverError } from "@/lib/api-utils";
import { store } from "@/lib/data/store";

export async function GET() {
  try {
    return ok(store.getWishes());
  } catch {
    return serverError("获取愿望失败");
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, category } = await req.json();
    if (!title?.trim()) return fail("愿望不能为空");
    const wish = store.createWish("demo-user-001", { title, category });
    return ok(wish, "愿望星星已点亮 ✨");
  } catch {
    return serverError("创建愿望失败");
  }
}
