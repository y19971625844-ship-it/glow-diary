// 数据库迁移脚本：创建所有表
// 运行：npm run db:migrate

import { Pool } from "pg";
import { readFileSync } from "fs";
import { join } from "path";

const DATABASE_URL = process.env.DATABASE_URL;

async function migrate() {
  if (!DATABASE_URL) {
    console.log("❌ 未设置 DATABASE_URL，跳过迁移");
    console.log("   在 .env.local 中配置：DATABASE_URL=postgres://user:pass@localhost:5432/glow_diary");
    process.exit(1);
  }

  console.log("🔗 连接数据库...");
  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    // 创建扩展
    await pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

    // 用户表
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        nickname VARCHAR(100),
        avatar TEXT,
        gender VARCHAR(20),
        birthday DATE,
        created_time TIMESTAMP DEFAULT NOW(),
        growth_level INT DEFAULT 1,
        garden_level INT DEFAULT 1
      )
    `);

    // 心情记录
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mood_records (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        mood_type VARCHAR(50),
        content TEXT,
        image TEXT[] DEFAULT '{}',
        created_time TIMESTAMP DEFAULT NOW()
      )
    `);

    // 愿望
    await pool.query(`
      CREATE TABLE IF NOT EXISTS dreams (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255),
        image TEXT,
        category VARCHAR(50),
        target_date VARCHAR(100),
        progress INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'dreaming',
        created_time TIMESTAMP DEFAULT NOW()
      )
    `);

    // 花园
    await pool.query(`
      CREATE TABLE IF NOT EXISTS garden (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        energy_cloud INT DEFAULT 0,
        energy_life INT DEFAULT 0,
        plants JSONB DEFAULT '[]',
        animals JSONB DEFAULT '[]',
        updated_time TIMESTAMP DEFAULT NOW()
      )
    `);

    // 储蓄目标
    await pool.query(`
      CREATE TABLE IF NOT EXISTS savings_goals (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255),
        target INT DEFAULT 0,
        saved INT DEFAULT 0,
        icon VARCHAR(10),
        linked_wish_id UUID REFERENCES dreams(id) ON DELETE SET NULL,
        created_time TIMESTAMP DEFAULT NOW()
      )
    `);

    // 索引
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_mood_user ON mood_records(user_id, created_time DESC)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_dreams_user ON dreams(user_id)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_garden_user ON garden(user_id)`);

    // 插入demo用户
    const userRes = await pool.query(
      `INSERT INTO users (nickname, avatar) VALUES ('小太阳', '🌸') ON CONFLICT DO NOTHING RETURNING id`
    );
    if (userRes.rows.length > 0) {
      const userId = userRes.rows[0].id;
      // demo数据
      await pool.query(
        `INSERT INTO mood_records (user_id, mood_type, content) VALUES
         ($1, 'calm', '今天下班的时候刚好看到晚霞，粉紫色的天空像棉花糖一样，瞬间把一天的疲惫都治愈了。'),
         ($1, 'happy', '今天终于去看了那场期待很久的话剧，散场的时候看到了满天的星星。'),
         ($1, 'inspired', '开始学习水彩画了，第一次画虽然不太好，但过程很治愈。')`,
        [userId]
      );
      await pool.query(
        `INSERT INTO dreams (user_id, title, category, target_date, progress, status) VALUES
         ($1, '去看一次海，听浪花声音 🌊', '旅行', '2026年秋天', 60, 'progress'),
         ($1, '学会做三道拿手的好菜 🍲', '学习', '已实现', 100, 'completed'),
         ($1, '读完12本喜欢的书 📚', '学习', '2026年底', 30, 'progress')`,
        [userId]
      );
      const gardenRes = await pool.query(
        `INSERT INTO garden (user_id, energy_cloud, energy_life, plants, animals) VALUES
         ($1, 35, 65, '[{"name":"向阳小雏菊","stage":"正在抽枝发芽 🌿","level":2}]', '[{"name":"小橘猫","emoji":"🐱","since":"3天前"}]') RETURNING id`,
        [userId]
      );
      const gId = gardenRes.rows[0].id;
      await pool.query(
        `INSERT INTO savings_goals (user_id, title, target, saved, icon, linked_wish_id) VALUES
         ($1, '旅行基金', 3000, 1850, '✈️', (SELECT id FROM dreams WHERE user_id = $1 LIMIT 1)),
         ($1, '兴趣课程', 1500, 600, '🎨', (SELECT id FROM dreams WHERE user_id = $1 OFFSET 1 LIMIT 1)),
         ($1, '自由基金', 2000, 320, '🌟', NULL)`,
        [userId]
      );
      console.log(`✅ Demo用户已创建 (ID: ${userId})`);
    }

    console.log("✅ 数据库迁移完成！");
  } catch (e: any) {
    console.error("❌ 迁移失败:", e.message);
  } finally {
    await pool.end();
  }
}

migrate();
