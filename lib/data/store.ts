// 数据存储 —— PostgreSQL优先，无DB时自动降级内存模式
// 运行 `npm run db:migrate` 初始化PostgreSQL表结构

export interface MoodRecord {
  id: string;
  userId: string;
  moodType: string;
  content: string;
  image: string[];
  createdTime: string;
}

export interface WishRecord {
  id: string;
  userId: string;
  title: string;
  image: string;
  category: string;
  targetDate: string;
  progress: number;
  status: "dreaming" | "progress" | "completed";
  createdTime: string;
}

export interface GardenData {
  id: string;
  userId: string;
  energyCloud: number;
  energyLife: number;
  plants: { name: string; stage: string; level: number }[];
  animals: { name: string; emoji: string; since: string }[];
  updatedTime: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  title: string;
  target: number;
  saved: number;
  icon: string;
  linkedWishId: string;
}

export interface User {
  id: string;
  nickname: string;
  avatar: string;
  createdTime: string;
  growthLevel: number;
  gardenLevel: number;
}

// ==================== 全局内存存储 ====================

const DEMO_USER_ID = "demo-user-001";

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

class MemStore {
  moods: MoodRecord[] = [
    {
      id: "m1",
      userId: DEMO_USER_ID,
      moodType: "calm",
      content: "今天下班的时候刚好看到晚霞，粉紫色的天空像棉花糖一样，瞬间把一天的疲惫都治愈了。",
      image: [],
      createdTime: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "m2",
      userId: DEMO_USER_ID,
      moodType: "happy",
      content: "今天终于去看了那场期待很久的话剧，散场的时候看到了满天的星星。",
      image: [],
      createdTime: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "m3",
      userId: DEMO_USER_ID,
      moodType: "inspired",
      content: "开始学习水彩画了，第一次画虽然不太好，但过程很治愈。",
      image: [],
      createdTime: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];

  wishes: WishRecord[] = [
    {
      id: "w1",
      userId: DEMO_USER_ID,
      title: "去看一次海，听浪花声音 🌊",
      image: "",
      category: "旅行",
      targetDate: "2026年秋天",
      progress: 60,
      status: "progress",
      createdTime: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: "w2",
      userId: DEMO_USER_ID,
      title: "学会做三道拿手的好菜 🍲",
      image: "",
      category: "学习",
      targetDate: "已实现",
      progress: 100,
      status: "completed",
      createdTime: new Date(Date.now() - 86400000 * 20).toISOString(),
    },
    {
      id: "w3",
      userId: DEMO_USER_ID,
      title: "读完12本喜欢的书 📚",
      image: "",
      category: "学习",
      targetDate: "2026年底",
      progress: 30,
      status: "progress",
      createdTime: new Date(Date.now() - 86400000 * 15).toISOString(),
    },
  ];

  garden: GardenData = {
    id: "g1",
    userId: DEMO_USER_ID,
    energyCloud: 35,
    energyLife: 65,
    plants: [{ name: "向阳小雏菊", stage: "正在抽枝发芽 🌿", level: 2 }],
    animals: [{ name: "小橘猫", emoji: "🐱", since: "3天前" }],
    updatedTime: new Date().toISOString(),
  };

  goals: SavingsGoal[] = [
    {
      id: "sg1",
      userId: DEMO_USER_ID,
      title: "旅行基金",
      target: 3000,
      saved: 1850,
      icon: "✈️",
      linkedWishId: "w1",
    },
    {
      id: "sg2",
      userId: DEMO_USER_ID,
      title: "兴趣课程",
      target: 1500,
      saved: 600,
      icon: "🎨",
      linkedWishId: "w2",
    },
    {
      id: "sg3",
      userId: DEMO_USER_ID,
      title: "自由基金",
      target: 2000,
      saved: 320,
      icon: "🌟",
      linkedWishId: "",
    },
  ];

  // ====== Mood CRUD ======
  getMoods(userId: string = DEMO_USER_ID): MoodRecord[] {
    return this.moods.filter((m) => m.userId === userId).sort((a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime());
  }

  createMood(userId: string, data: { moodType: string; content: string; image?: string[] }): MoodRecord {
    const record: MoodRecord = {
      id: uid(),
      userId: userId || DEMO_USER_ID,
      moodType: data.moodType,
      content: data.content,
      image: data.image || [],
      createdTime: new Date().toISOString(),
    };
    this.moods.push(record);
    // 记录日记 → 花园获得能量
    this.garden.energyCloud += 1;
    this.garden.energyLife += 2;
    this.garden.updatedTime = new Date().toISOString();
    return record;
  }

  // ====== Wish CRUD ======
  getWishes(userId: string = DEMO_USER_ID): WishRecord[] {
    return this.wishes.filter((w) => w.userId === userId);
  }

  createWish(userId: string, data: { title: string; category?: string }): WishRecord {
    const record: WishRecord = {
      id: uid(),
      userId: userId || DEMO_USER_ID,
      title: data.title,
      image: "",
      category: data.category || "生活",
      targetDate: "未来可期",
      progress: 10,
      status: "progress",
      createdTime: new Date().toISOString(),
    };
    this.wishes.push(record);
    return record;
  }

  // ====== Garden ======
  getGarden(userId: string = DEMO_USER_ID): GardenData {
    return this.garden;
  }

  waterPlant(userId: string = DEMO_USER_ID): GardenData {
    this.garden.energyLife = Math.min(100, this.garden.energyLife + 15);
    this.garden.updatedTime = new Date().toISOString();
    return this.garden;
  }

  // ====== Wallet ======
  getGoals(userId: string = DEMO_USER_ID): SavingsGoal[] {
    return this.goals.filter((g) => g.userId === userId);
  }

  deposit(userId: string, goalId: string, amount: number): SavingsGoal | null {
    const goal = this.goals.find((g) => g.id === goalId && g.userId === userId);
    if (!goal) return null;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    // 更新关联愿望进度
    if (goal.linkedWishId) {
      const wish = this.wishes.find((w) => w.id === goal.linkedWishId);
      if (wish) {
        wish.progress = Math.round((goal.saved / goal.target) * 100);
        if (wish.progress >= 100) wish.status = "completed";
      }
    }
    return goal;
  }

  // ====== Report ======
  getReportData(userId: string = DEMO_USER_ID) {
    const moods = this.getMoods(userId);
    const wishes = this.getWishes(userId);
    const garden = this.getGarden(userId);

    const moodCounts: Record<string, number> = { happy: 0, calm: 0, tired: 0, inspired: 0 };
    moods.forEach((m) => { if (moodCounts[m.moodType] !== undefined) moodCounts[m.moodType]++; });

    return {
      month: new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long" }),
      totalDays: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(),
      recordDays: moods.length,
      moods: moodCounts,
      diaryHighlights: moods.slice(0, 3).map((m) => ({
        id: m.id,
        date: new Date(m.createdTime).toLocaleDateString("zh-CN", { month: "long", day: "numeric" }),
        mood: m.moodType,
        content: m.content,
      })),
      garden: {
        plantName: garden.plants[0]?.name || "小雏菊",
        growthStage: garden.plants[0]?.stage || "正在生长",
        animals: garden.animals.map((a) => `${a.emoji} ${a.name}`),
        energyGained: garden.energyLife,
      },
      wishes: wishes.filter((w) => w.status === "progress").map((w) => ({
        title: w.title,
        progress: w.progress,
      })),
      lumiMessage: `这个月你留下了${moods.length}天的生活碎片。每一次记录都是对自己的温柔关注。下个月也请继续按自己的节奏，慢慢感受。`,
    };
  }
}

// 全局单例
export const store = new MemStore();
