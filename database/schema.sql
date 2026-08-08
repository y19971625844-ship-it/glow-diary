-- 微光日记 · 核心数据库 Schema (PostgreSQL)

-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname VARCHAR(100),
  avatar TEXT,
  gender VARCHAR(20),
  birthday DATE,
  created_time TIMESTAMP DEFAULT NOW(),
  growth_level INT DEFAULT 1,
  garden_level INT DEFAULT 1
);

-- 房间定制表
CREATE TABLE user_room (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  room_style VARCHAR(50) DEFAULT 'cream',
  character_style VARCHAR(50) DEFAULT 'default',
  unlocked_items JSONB DEFAULT '[]',
  updated_time TIMESTAMP DEFAULT NOW()
);

-- 心情记录表
CREATE TABLE mood_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  mood_type VARCHAR(50),
  content TEXT,
  image TEXT[] DEFAULT '{}',
  created_time TIMESTAMP DEFAULT NOW()
);

-- 愿望卡表
CREATE TABLE dreams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  image TEXT,
  category VARCHAR(50),
  target_date DATE,
  progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status VARCHAR(20) DEFAULT 'dreaming',
  created_time TIMESTAMP DEFAULT NOW()
);

-- 花园生态表
CREATE TABLE garden (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  energy_cloud INT DEFAULT 0,
  energy_life INT DEFAULT 0,
  plants JSONB DEFAULT '[]',
  animals JSONB DEFAULT '[]',
  updated_time TIMESTAMP DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_mood_records_user ON mood_records(user_id, created_time DESC);
CREATE INDEX idx_dreams_user ON dreams(user_id, status);
CREATE INDEX idx_garden_user ON garden(user_id);
