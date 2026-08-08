"use client";

/* ====== 客户端数据持久化存储 ======
   所有数据存localStorage，解决Vercel冷启动清零问题
   API路由保留但页面优先从localStorage读写 */

export interface MoodRecord {
  id: string;
  userId: string;
  moodType: "happy" | "calm" | "tired" | "inspired";
  content: string;
  image?: string[];
  createdTime: string;
}

export interface WishRecord {
  id: string;
  userId: string;
  title: string;
  image?: string;
  category: string;
  targetDate?: string;
  progress: number;
  status: "progress" | "completed";
  createdTime: string;
}

export interface GardenData {
  id: string;
  userId: string;
  energyCloud: number;
  energyLife: number;
  plants: { stage: number; plantedAt: string }[];
  animals: { type: string; name: string; foundAt: string }[];
  updatedTime: string;
  lastWateredDate?: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  title: string;
  target: number;
  saved: number;
  icon: string;
  linkedWishId?: string;
}

export interface CheckInRecord {
  date: string; // YYYY-MM-DD
  timestamp: string;
}

export interface QuoteFavorite {
  text: string;
  savedAt: string;
}

// 默认空日期的花园 —— 用于重置每日浇水
function emptyGarden(userId: string): GardenData {
  return {
    id: "garden-" + userId,
    userId,
    energyCloud: 5,
    energyLife: 10,
    plants: [{ stage: 0, plantedAt: new Date().toISOString() }],
    animals: [],
    updatedTime: new Date().toISOString(),
    lastWateredDate: "",
  };
}

class ClientStore {
  private userId: string = "";

  setUserId(id: string) { this.userId = id; }

  /* ====== 初始化demo数据（首次访问）====== */
  initDemoData() {
    if (!localStorage.getItem("glow_demo_initialized")) {
      localStorage.setItem("glow_demo_initialized", "true");

      // 3条demo心情
      const demoMoods: MoodRecord[] = [
        { id: "demo-mood-1", userId: "demo-user", moodType: "happy", content: "今天阳光超好！窗台上的小多肉又冒新芽了 🌱 工作也很顺利，完成了一个小目标。感觉很充实。", createdTime: new Date(Date.now() - 2 * 86400000).toISOString() },
        { id: "demo-mood-2", userId: "demo-user", moodType: "calm", content: "下午泡了一杯薰衣草茶，窗外的云很慢，心里也很安静。这样的午后真好啊。", createdTime: new Date(Date.now() - 1 * 86400000).toISOString() },
        { id: "demo-mood-3", userId: "demo-user", moodType: "inspired", content: "看到一个女生画的插画，突然也想试试。买了水彩和本子，从明天开始画。生活里有热爱的事真好 ✨", createdTime: new Date().toISOString() },
      ];
      localStorage.setItem("glow_moods", JSON.stringify(demoMoods));

      // 2个demo愿望
      const demoWishes: WishRecord[] = [
        { id: "demo-wish-1", userId: "demo-user", title: "读完那本放在床头很久的书", category: "成长", progress: 60, status: "progress", createdTime: new Date(Date.now() - 7 * 86400000).toISOString() },
        { id: "demo-wish-2", userId: "demo-user", title: "学会做三道新菜", category: "生活", progress: 30, status: "progress", createdTime: new Date(Date.now() - 5 * 86400000).toISOString() },
      ];
      localStorage.setItem("glow_wishes", JSON.stringify(demoWishes));

      // Demo花园
      const demoGarden: GardenData = {
        id: "garden-demo-user",
        userId: "demo-user",
        energyCloud: 8,
        energyLife: 35,
        plants: [{ stage: 1, plantedAt: new Date(Date.now() - 10 * 86400000).toISOString() }],
        animals: [],
        updatedTime: new Date().toISOString(),
        lastWateredDate: "",
      };
      localStorage.setItem("glow_garden", JSON.stringify(demoGarden));

      // 3个demo储蓄目标
      const demoGoals: SavingsGoal[] = [
        { id: "demo-goal-1", userId: "demo-user", title: "旅行基金", target: 2000, saved: 800, icon: "✈️", linkedWishId: "" },
        { id: "demo-goal-2", userId: "demo-user", title: "学画画", target: 500, saved: 150, icon: "🎨", linkedWishId: "" },
        { id: "demo-goal-3", userId: "demo-user", title: "给自己买束花", target: 100, saved: 70, icon: "💐", linkedWishId: "demo-wish-1" },
      ];
      localStorage.setItem("glow_goals", JSON.stringify(demoGoals));
    }
  }

  /* ====== 心情记录 ====== */
  getMoods(): MoodRecord[] {
    const raw = localStorage.getItem("glow_moods");
    return raw ? JSON.parse(raw) : [];
  }

  addMood(mood: Omit<MoodRecord, "id">): MoodRecord {
    const moods = this.getMoods();
    const record: MoodRecord = {
      ...mood,
      id: "mood-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    };
    moods.unshift(record);
    localStorage.setItem("glow_moods", JSON.stringify(moods));

    // 花园联动：+能量
    const garden = this.getGarden();
    garden.energyCloud = Math.min(100, garden.energyCloud + 1);
    garden.energyLife = Math.min(100, garden.energyLife + 2);
    garden.updatedTime = new Date().toISOString();
    this.saveGarden(garden);

    // 成就检测
    this.checkAchievements();

    return record;
  }

  /* ====== 愿望 ====== */
  getWishes(): WishRecord[] {
    const raw = localStorage.getItem("glow_wishes");
    return raw ? JSON.parse(raw) : [];
  }

  addWish(wish: Omit<WishRecord, "id" | "progress" | "status">): WishRecord {
    const wishes = this.getWishes();
    const record: WishRecord = {
      ...wish,
      id: "wish-" + Date.now(),
      progress: 0,
      status: "progress",
      createdTime: new Date().toISOString(),
    };
    wishes.push(record);
    localStorage.setItem("glow_wishes", JSON.stringify(wishes));
    return record;
  }

  /* ====== 花园 ====== */
  getGarden(): GardenData {
    const raw = localStorage.getItem("glow_garden");
    if (!raw) {
      const g = emptyGarden(this.userId);
      this.saveGarden(g);
      return g;
    }
    // 跨天重置浇水状态
    const g: GardenData = JSON.parse(raw);
    const today = new Date().toISOString().slice(0, 10);
    if (g.lastWateredDate && g.lastWateredDate !== today) {
      // 新的一天，可以浇水
    }
    return g;
  }

  saveGarden(g: GardenData) {
    localStorage.setItem("glow_garden", JSON.stringify(g));
  }

  waterPlant(): GardenData {
    const garden = this.getGarden();
    const today = new Date().toISOString().slice(0, 10);

    // 今天已浇过
    if (garden.lastWateredDate === today) {
      return garden;
    }

    garden.energyLife = Math.min(100, garden.energyLife + 15);
    garden.energyCloud = Math.min(100, garden.energyCloud + 3);
    garden.lastWateredDate = today;
    garden.updatedTime = new Date().toISOString();

    // 检查植物进化
    if (garden.energyLife >= 30 && garden.plants[0]?.stage === 0) {
      garden.plants[0].stage = 1;
    }
    if (garden.energyLife >= 70 && garden.plants[0]?.stage === 1) {
      garden.plants[0].stage = 2;
    }

    this.saveGarden(garden);
    this.checkAchievements();
    return garden;
  }

  /* ====== 储蓄目标 ====== */
  getGoals(): SavingsGoal[] {
    const raw = localStorage.getItem("glow_goals");
    return raw ? JSON.parse(raw) : [];
  }

  saveGoal(g: SavingsGoal) {
    const goals = this.getGoals().filter((x) => x.id !== g.id);
    goals.push(g);
    localStorage.setItem("glow_goals", JSON.stringify(goals));
  }

  deposit(goalId: string, amount: number): SavingsGoal | null {
    const goals = this.getGoals();
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return null;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    this.saveGoal(goal);

    // 同步愿望进度
    if (goal.linkedWishId) {
      const wishes = this.getWishes();
      const wish = wishes.find((w) => w.id === goal.linkedWishId);
      if (wish) {
        wish.progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));
        if (wish.progress >= 100) wish.status = "completed";
        localStorage.setItem("glow_wishes", JSON.stringify(wishes));
      }
    }

    this.checkAchievements();
    return goal;
  }

  /* ====== 签到 ====== */
  getCheckIns(): CheckInRecord[] {
    const raw = localStorage.getItem("glow_checkins");
    return raw ? JSON.parse(raw) : [];
  }

  checkIn(): { record: CheckInRecord; streak: number } {
    const today = new Date().toISOString().slice(0, 10);
    const checkins = this.getCheckIns();

    // 今天已签到
    if (checkins.some((c) => c.date === today)) {
      return { record: { date: today, timestamp: new Date().toISOString() }, streak: this.getStreak() };
    }

    checkins.push({ date: today, timestamp: new Date().toISOString() });
    localStorage.setItem("glow_checkins", JSON.stringify(checkins));

    // 签到奖励：花园能量+5
    const garden = this.getGarden();
    garden.energyLife = Math.min(100, garden.energyLife + 5);
    garden.energyCloud = Math.min(100, garden.energyCloud + 2);
    this.saveGarden(garden);

    this.checkAchievements();
    return { record: { date: today, timestamp: new Date().toISOString() }, streak: this.getStreak() };
  }

  getStreak(): number {
    const checkins = this.getCheckIns();
    if (checkins.length === 0) return 0;

    const dates = checkins
      .map((c) => c.date)
      .sort()
      .reverse();

    const today = new Date();
    let streak = 0;

    for (let i = 0; i < dates.length; i++) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - i);
      const expectedStr = expected.toISOString().slice(0, 10);

      if (dates[i] === expectedStr || dates.includes(expectedStr)) {
        streak++;
      } else if (i === 0 && dates[0] === new Date(today.setDate(today.getDate() - 1)).toISOString().slice(0, 10)) {
        streak++; // 昨天签了今天没签也算
      } else {
        break;
      }
    }

    // 简化：直接数连续天数
    const sortedUnique = [...new Set(dates)].sort().reverse();
    streak = 0;
    let checkDate = new Date();
    const todayStr = checkDate.toISOString().slice(0, 10);

    // 从今天开始倒推
    if (sortedUnique[0] === todayStr || sortedUnique[0] === new Date(checkDate.setDate(checkDate.getDate() - 1)).toISOString().slice(0, 10)) {
      for (const d of sortedUnique) {
        const expected = new Date();
        expected.setDate(expected.getDate() - streak);
        if (d === expected.toISOString().slice(0, 10)) {
          streak++;
        } else {
          break;
        }
      }
    }

    return streak;
  }

  checkInTodayDone(): boolean {
    const today = new Date().toISOString().slice(0, 10);
    return this.getCheckIns().some((c) => c.date === today);
  }

  /* ====== 每日语录收藏 ====== */
  getFavoriteQuotes(): QuoteFavorite[] {
    const raw = localStorage.getItem("glow_quotes_fav");
    return raw ? JSON.parse(raw) : [];
  }

  addFavoriteQuote(text: string) {
    const favs = this.getFavoriteQuotes();
    if (!favs.some((f) => f.text === text)) {
      favs.unshift({ text, savedAt: new Date().toISOString() });
      localStorage.setItem("glow_quotes_fav", JSON.stringify(favs.slice(0, 50)));
    }
  }

  removeFavoriteQuote(text: string) {
    const favs = this.getFavoriteQuotes().filter((f) => f.text !== text);
    localStorage.setItem("glow_quotes_fav", JSON.stringify(favs));
  }

  /* ====== 成就系统 ====== */
  getAchievements(): string[] {
    const raw = localStorage.getItem("glow_achievements");
    return raw ? JSON.parse(raw) : [];
  }

  private checkAchievements() {
    const unlocked: string[] = [];
    const moods = this.getMoods();
    const wishes = this.getWishes();
    const goals = this.getGoals();
    const garden = this.getGarden();
    const streak = this.getStreak();

    if (moods.length >= 1) unlocked.push("first_diary");
    if (moods.length >= 30) unlocked.push("diary_master");
    if (streak >= 7) unlocked.push("streak_7");
    if (wishes.some((w) => w.status === "completed")) unlocked.push("wish_fulfilled");
    if (goals.some((g) => g.saved >= g.target)) unlocked.push("savings_master");
    if (garden.energyLife >= 100) unlocked.push("garden_bloom");
    if (streak >= 3) unlocked.push("streak_3");
    if (moods.length >= 7) unlocked.push("week_diaries");

    const existing = this.getAchievements();
    const toAdd = unlocked.filter((a) => !existing.includes(a));
    if (toAdd.length > 0) {
      localStorage.setItem("glow_achievements", JSON.stringify([...existing, ...toAdd]));
    }
  }

  /* ====== 报告数据 ====== */
  getReportData() {
    const moods = this.getMoods();
    const garden = this.getGarden();
    const wishes = this.getWishes();

    const now = new Date();
    const thisMonth = now.toISOString().slice(0, 7); // YYYY-MM
    const monthMoods = moods.filter((m) => m.createdTime.startsWith(thisMonth));

    const moodCount: Record<string, number> = { happy: 0, calm: 0, tired: 0, inspired: 0 };
    monthMoods.forEach((m) => { moodCount[m.moodType] = (moodCount[m.moodType] || 0) + 1; });

    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    return {
      month: `${now.getFullYear()}年${now.getMonth() + 1}月`,
      totalDays: daysInMonth,
      recordDays: new Set(monthMoods.map((m) => m.createdTime.slice(0, 10))).size,
      moodStats: moodCount,
      diaryHighlights: monthMoods.slice(0, 3).map((m) => ({ moodType: m.moodType, content: m.content, date: m.createdTime.slice(0, 10) })),
      garden: { stage: garden.plants[0]?.stage || 0, energyLife: garden.energyLife },
      activeWishes: wishes.filter((w) => w.status === "progress").length,
      streak: this.getStreak(),
    };
  }
}

// 单例
export const clientStore = new ClientStore();

/* ====== 每日治愈语录库 ====== */
export const QUOTES: string[] = [
  "你不需要完美，你只需要做自己 🌷",
  "今天也是闪闪发光的一天呀 ✨",
  "慢慢来，比较快 🌙",
  "温柔地对待自己，世界也会温柔待你 💖",
  "你所担心的事，90%都不会发生 🎈",
  "深呼吸，一切都会好起来的 🌿",
  "你的存在本身就是一束光 🌟",
  "允许自己偶尔停下来歇一歇 🌸",
  "万物皆有裂痕，那是光照进来的地方 ☀️",
  "你比自己想象的更勇敢 🌙",
  "每天都是一个新的开始 🌅",
  "好好爱自己，是终身浪漫的开始 💝",
  "生活没那么复杂，种豆得豆，种瓜得瓜 🌱",
  "有些路要一个人走，但你不是孤单的 🌌",
  "你笑起来真好看，像春天的花一样 🌻",
  "月亮不会奔你而来，星星也不会，但你会 🌠",
  "今日份的好运正在派送中 📦",
  "做自己的太阳，无需凭借谁的光 ☀️",
  "心之所向，素履以往 🌿",
  "保持热爱，奔赴山海 🏔️",
  "愿你眼里有光，心中有爱 💫",
  "好事总会发生在下个转弯 🎀",
  "你只管努力，剩下的交给时间 ⏰",
  "世界很大，开心第一 🎉",
  "今天的云很好看，你也是 ☁️",
  "请保持那一份热爱，奔赴下一场山海 🌊",
  "愿你成为自己的月亮，无需凭借谁的光 🌙",
  "把烦恼丢进夕阳里，随晚风远去 🌇",
  "你是独一无二的星星 ⭐",
  "生活明朗，万物可爱 🐾",
  "做个温柔而坚定的人 💪",
  "别急，花会开的 🌸",
  "今天很好，明天会更好 🌈",
  "你值得世间所有美好 🎁",
  "保持可爱，万事胜意 🍀",
  "愿你被这个世界温柔以待 💕",
  "每个女孩都是银河遗落人间的星星 🌌",
  "不必借光而行，你亦是星辰 ✨",
  "把每一天都过成诗 📖",
  "别怕，天会亮的 🌄",
  "属于你的花期终会到来 🌺",
  "光终究会洒在你身上，你也会灿烂一场 🌞",
];

/* ====== 成就定义 ====== */
export const ACHIEVEMENTS: Record<
  string,
  { title: string; desc: string; icon: string; condition: string }
> = {
  first_diary: { title: "初声", desc: "写下第一篇日记", icon: "📝", condition: "记录1条心情" },
  diary_master: { title: "心灵画师", desc: "累计记录30条心情", icon: "🎨", condition: "记录30条心情" },
  week_diaries: { title: "七日录", desc: "每周坚持记录7条心情", icon: "📆", condition: "累计7条心情" },
  streak_3: { title: "三日暖阳", desc: "连续签到3天", icon: "🌤️", condition: "连续签到3天" },
  streak_7: { title: "七日星光", desc: "连续签到7天", icon: "🌟", condition: "连续签到7天" },
  wish_fulfilled: { title: "梦想成真", desc: "达成第一个愿望", icon: "🌠", condition: "愿望进度100%" },
  savings_master: { title: "月光族克星", desc: "存满第一个梦想罐", icon: "💰", condition: "储蓄目标达成" },
  garden_bloom: { title: "花开满园", desc: "植物生命能量满格", icon: "🌸", condition: "花园能量100点" },
};
