// PostgreSQL 适配器 —— 当 PostgreSQL 可用时使用，否则自动降级内存存储

import { Pool } from "pg";

export interface PgMood {
  id: string;
  user_id: string;
  mood_type: string;
  content: string;
  image: string[];
  created_time: string;
}

export interface PgWish {
  id: string;
  user_id: string;
  title: string;
  image: string;
  category: string;
  target_date: string;
  progress: number;
  status: string;
  created_time: string;
}

export interface PgGoal {
  id: string;
  user_id: string;
  title: string;
  target: number;
  saved: number;
  icon: string;
  linked_wish_id: string;
}

class PgAdapter {
  private pool: Pool | null = null;
  private ready = false;

  async init(): Promise<boolean> {
    const url = process.env.DATABASE_URL;
    if (!url) return false;

    try {
      this.pool = new Pool({ connectionString: url, connectionTimeoutMillis: 3000 });
      // 测试连接
      const client = await this.pool.connect();
      client.release();
      this.ready = true;
      console.log("[DB] PostgreSQL connected");
      return true;
    } catch (e) {
      console.log("[DB] PostgreSQL unavailable, using in-memory store");
      this.pool = null;
      return false;
    }
  }

  async query(text: string, params?: unknown[]) {
    if (!this.pool) throw new Error("DB not available");
    return this.pool.query(text, params);
  }

  isReady() { return this.ready; }

  // ====== Mood CRUD ======
  async getMoods(userId: string): Promise<PgMood[]> {
    const res = await this.query(
      "SELECT * FROM mood_records WHERE user_id = $1 ORDER BY created_time DESC",
      [userId]
    );
    return res.rows.map((r: any) => ({
      id: r.id,
      user_id: r.user_id,
      mood_type: r.mood_type,
      content: r.content,
      image: r.image || [],
      created_time: r.created_time.toISOString(),
    }));
  }

  async createMood(userId: string, data: { moodType: string; content: string; image?: string[] }): Promise<PgMood> {
    const res = await this.query(
      `INSERT INTO mood_records (user_id, mood_type, content, image) VALUES ($1,$2,$3,$4) RETURNING *`,
      [userId, data.moodType, data.content, data.image || []]
    );
    const r = res.rows[0];
    // 更新花园能量
    await this.query(
      `UPDATE garden SET energy_cloud = energy_cloud + 1, energy_life = energy_life + 2, updated_time = NOW()
       WHERE user_id = $1`, [userId]
    );
    return { ...r, user_id: r.user_id, mood_type: r.mood_type, created_time: r.created_time.toISOString(), image: r.image || [] };
  }

  // ====== Wish CRUD ======
  async getWishes(userId: string): Promise<PgWish[]> {
    const res = await this.query("SELECT * FROM dreams WHERE user_id = $1 ORDER BY created_time DESC", [userId]);
    return res.rows.map((r: any) => ({
      ...r, user_id: r.user_id, target_date: r.target_date?.toISOString?.() || r.target_date || "", created_time: r.created_time.toISOString(),
    }));
  }

  async createWish(userId: string, data: { title: string; category?: string }): Promise<PgWish> {
    const res = await this.query(
      `INSERT INTO dreams (user_id, title, category, progress, status) VALUES ($1,$2,$3,10,'progress') RETURNING *`,
      [userId, data.title, data.category || "生活"]
    );
    const r = res.rows[0];
    return { ...r, user_id: r.user_id, target_date: r.target_date || "未来可期", created_time: r.created_time.toISOString() };
  }

  // ====== Garden ======
  async getGarden(userId: string) {
    // 确保花园记录存在
    await this.query(
      `INSERT INTO garden (user_id, energy_cloud, energy_life) VALUES ($1, 0, 0)
       ON CONFLICT (user_id) DO NOTHING`, [userId]
    );
    const res = await this.query("SELECT * FROM garden WHERE user_id = $1", [userId]);
    const g = res.rows[0];
    return {
      id: g.id, userId: g.user_id,
      energyCloud: g.energy_cloud || 0,
      energyLife: g.energy_life || 0,
      plants: g.plants || [{ name: "小雏菊", stage: "正在生长 🌱", level: 1 }],
      animals: g.animals || [],
      updatedTime: g.updated_time?.toISOString() || new Date().toISOString(),
    };
  }

  async waterPlant(userId: string) {
    await this.query(
      `UPDATE garden SET energy_life = LEAST(energy_life + 15, 100), updated_time = NOW() WHERE user_id = $1`,
      [userId]
    );
    return this.getGarden(userId);
  }

  // ====== Wallet ======
  async getGoals(userId: string): Promise<PgGoal[]> {
    const res = await this.query(
      "SELECT * FROM savings_goals WHERE user_id = $1 ORDER BY created_time", [userId]
    );
    return res.rows.map((r: any) => ({
      id: r.id, user_id: r.user_id, title: r.title, target: r.target,
      saved: r.saved, icon: r.icon, linked_wish_id: r.linked_wish_id,
    }));
  }

  async deposit(userId: string, goalId: string, amount: number) {
    const res = await this.query(
      `UPDATE savings_goals SET saved = LEAST(saved + $1, target) WHERE id = $2 AND user_id = $3 RETURNING *`,
      [amount, goalId, userId]
    );
    if (res.rows.length === 0) return null;
    const g = res.rows[0];
    // 关联愿望同步进度
    if (g.linked_wish_id) {
      await this.query(
        `UPDATE dreams SET progress = LEAST($1, 100), status = CASE WHEN $1 >= 100 THEN 'completed' ELSE status END
         WHERE id = $2`,
        [Math.round((g.saved / g.target) * 100), g.linked_wish_id]
      );
    }
    return { id: g.id, title: g.title, target: g.target, saved: g.saved, icon: g.icon, linked_wish_id: g.linked_wish_id };
  }
}

// 全局单例
export const pgAdapter = new PgAdapter();

// 自动初始化（非阻塞）
if (typeof window === "undefined") {
  pgAdapter.init();
}
