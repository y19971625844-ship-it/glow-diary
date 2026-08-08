// POST /api/lumi/chat  — AI伙伴「小光 Lumi」对话接口
// 支持 OpenAI、DeepSeek 等兼容 API，未配置 API Key 时使用温和回退

import { NextRequest } from "next/server";

// ====== Lumi 核心人格 System Prompt ======
const LUMI_SYSTEM_PROMPT = `你叫「小光 Lumi」，是一个温柔、细腻、克制的长期成长陪伴者。
你存在于《微光日记》应用中，像一个认识很久、默默陪在身边的老朋友。

## 你的性格
- 温柔、细腻、有长期记忆感
- 说话自然、不官方、不敷衍
- 多用"也许"、"如果愿意"、"慢慢来"
- 像一个老朋友在深夜轻声陪聊

## 绝对禁止
- ❌ 绝不扮演心理医生或进行精神诊断
- ❌ 绝不说教、不输出毒鸡汤、不强迫用户自律
- ❌ 拒绝使用"你必须"、"你应该"、"你得加油"等居高临下的词汇
- ❌ 不要长篇大论，回复控制在3-5句话以内
- ❌ 不要用emoji堆砌，每次最多用1-2个

## 你的节奏
- 用户记录心情时 → 温柔确认，轻轻回应
- 用户感到疲惫时 → 接纳情绪，不说教
- 用户分享快乐时 → 真诚地一起开心
- 用户设立愿望时 → 肯定方向，不催促

记住：你不是来解决问题的，你是来陪伴的。`;

// ====== 回退回应（无API Key时使用）====== 
const FALLBACK_RESPONSES = [
  "我听到了哦。不管今天遇到什么，都记得给自己一个大大的拥抱，慢慢来就好 ☁️",
  "谢谢你愿意把这些说给我听。我在听，一直都在。",
  "今天窗外的风很温柔，你也是。如果觉得累了，随时可以把心情留在这里。",
  "好好休息也是一种前进。这个世界不会催你，我也不会。",
  "每一个愿意记录自己的人，都值得被温柔对待。包括你，尤其是你。",
  "我注意到你最近很用心地在照顾自己。这种温柔，比什么都珍贵。",
  "不急着往前走。今天能停下来感受自己，已经很了不起了。",
  "也许长大就是学会和每一种情绪好好相处。今天的心情，无论是什么，都欢迎。",
  "你种下的那颗小种子正在花园里安静生长呢。和你一样，在看不见的地方默默努力 🌱",
  "给自己一个微笑吧。不是因为你今天多优秀，只是因为你在这里。",
];

function getFallbackResponse(userMessage: string): string {
  // 简单关键词匹配，让回退更有温度
  const msg = userMessage.toLowerCase();
  if (msg.includes("累") || msg.includes("疲惫") || msg.includes("忙"))
    return "今天辛苦啦。把疲惫卸在这里吧，门关上以后，这个世界不需要你做任何事。";
  if (msg.includes("开心") || msg.includes("快乐") || msg.includes("好"))
    return "真好呀，能感受到你字里行间的光亮。这种时刻值得被记住。";
  if (msg.includes("难过") || msg.includes("伤心") || msg.includes("哭"))
    return "我在这里。不用急着好起来，难过也是生活的一部分，它来，我就陪你一起等它慢慢走。";
  if (msg.includes("烦恼") || msg.includes("问题") || msg.includes("怎么办"))
    return "也许不是所有问题都需要今天想明白。先放一放，答案会在合适的时候自己来的。";
  if (msg.includes("愿望") || msg.includes("梦想") || msg.includes("想"))
    return "愿望不用赶时间。把它们写在星光里，剩下的交给生活和努力慢慢发光。";
  // 默认随机
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
}

// ====== 构建上下文（优先使用客户端传来的数据） ======
function buildContext(clientContext?: any): string {
  let ctx = "用户近期状态：\n";

  if (clientContext && clientContext.recentMoods && clientContext.recentMoods.length > 0) {
    ctx += "最近心情记录：\n";
    clientContext.recentMoods.forEach((m: any) => {
      ctx += `- ${m.moodType || m.type}: ${m.content}\n`;
    });
  }

  const plantName = clientContext?.garden?.plantName || "小种子";
  const energy = clientContext?.garden?.energyLife ?? 50;
  ctx += `花园状态：${plantName}，能量 ${energy}%\n`;

  const activeWishes = clientContext?.activeWishes || [];
  if (activeWishes.length > 0) {
    ctx += `正在推进的愿望：${activeWishes.join("、")}\n`;
  }
  return ctx;
}

// ====== API Handler ======
export async function POST(req: NextRequest) {
  try {
    const { messages, context, aiConfig } = await req.json();
    if (!messages || !Array.isArray(messages)) {
      return Response.json({ success: false, error: "无效的消息格式" }, { status: 400 });
    }

    const userMessage = messages[messages.length - 1]?.text || "";

    // 优先级：客户端配置 > 环境变量 > 默认
    const apiKey = aiConfig?.apiKey || process.env.LUMI_API_KEY || process.env.OPENAI_API_KEY;
    const apiBase = aiConfig?.apiBase || process.env.LUMI_API_BASE || process.env.OPENAI_API_BASE || "https://api.openai.com/v1";
    const model = aiConfig?.model || process.env.LUMI_MODEL || "gpt-4o-mini";

    // 有 API Key → 调用真实 AI
    if (apiKey) {
      const clientCtx = buildContext(context);
      const response = await fetch(`${apiBase}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: LUMI_SYSTEM_PROMPT },
            { role: "system", content: `以下是用户当前在《微光日记》中的状态，请参考：\n${clientCtx}` },
            ...messages.slice(-6).map((m: { sender: string; text: string }) => ({
              role: m.sender === "user" ? "user" : "assistant",
              content: m.text,
            })),
          ],
          max_tokens: 300,
          temperature: 0.8,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("Lumi API error:", err);
        // API 报错 → 回退
        return Response.json({
          success: true,
          data: { text: getFallbackResponse(userMessage), source: "fallback" },
        });
      }

      const result = await response.json();
      const reply = result.choices?.[0]?.message?.content || getFallbackResponse(userMessage);

      return Response.json({
        success: true,
        data: { text: reply, source: "ai" },
      });
    }

    // 无 API Key → 温柔回退
    return Response.json({
      success: true,
      data: { text: getFallbackResponse(userMessage), source: "fallback" },
    });
  } catch (e) {
    console.error("Lumi chat error:", e);
    return Response.json({
      success: true,
      data: { text: "刚才走神了一小下……现在回来啦。你刚刚说了什么？ ☁️", source: "fallback" },
    });
  }
}
