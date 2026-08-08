// GET    /api/wallet   — 获取储蓄目标列表
// POST   /api/wallet   — 存入金额 { goalId, amount }

import { NextRequest } from "next/server";
import { ok, fail, serverError } from "@/lib/api-utils";
import { store } from "@/lib/data/store";

export async function GET() {
  try {
    return ok(store.getGoals());
  } catch {
    return serverError("获取钱包数据失败");
  }
}

export async function POST(req: NextRequest) {
  try {
    const { goalId, amount } = await req.json();
    if (!goalId || !amount || amount <= 0) return fail("请输入有效的金额");
    const goal = store.deposit("demo-user-001", goalId, Number(amount));
    if (!goal) return fail("未找到对应梦想罐");
    return ok(goal, `已存入 ¥${amount} 🪙`);
  } catch {
    return serverError("存入失败");
  }
}
