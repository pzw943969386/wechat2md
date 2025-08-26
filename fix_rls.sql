-- 临时禁用RLS策略进行测试
-- 在Supabase SQL编辑器中执行这些语句

-- 1. 禁用scrape_records表的RLS
ALTER TABLE scrape_records DISABLE ROW LEVEL SECURITY;

-- 或者，如果你想要保持RLS启用但修复策略：

-- 2. 删除现有的RLS策略
DROP POLICY IF EXISTS "Users can insert their own records" ON scrape_records;
DROP POLICY IF EXISTS "Users can view their own records" ON scrape_records;
DROP POLICY IF EXISTS "Users can update their own records" ON scrape_records;

-- 3. 创建新的RLS策略（推荐）
CREATE POLICY "Users can insert their own records" ON scrape_records
FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can view their own records" ON scrape_records
FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own records" ON scrape_records
FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own records" ON scrape_records
FOR DELETE USING (auth.uid()::text = user_id::text);

-- 4. 重新启用RLS
ALTER TABLE scrape_records ENABLE ROW LEVEL SECURITY;

-- 5. 添加新列用于更好的文章信息
ALTER TABLE scrape_records 
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS author TEXT,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS og_image TEXT;

-- 6. 创建索引以提高性能
CREATE INDEX IF NOT EXISTS idx_scrape_records_author ON scrape_records(author);
CREATE INDEX IF NOT EXISTS idx_scrape_records_description ON scrape_records(description);

-- 7. 创建提示词表
CREATE TABLE IF NOT EXISTS prompts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    category VARCHAR(100),
    tags TEXT[], -- PostgreSQL数组类型
    is_favorite BOOLEAN DEFAULT FALSE,
    usage_count INTEGER DEFAULT 0,
    user_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. 为prompts表启用RLS
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

-- 9. 创建prompts表的RLS策略
CREATE POLICY "Users can insert their own prompts" ON prompts
FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can view their own prompts" ON prompts
FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own prompts" ON prompts
FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own prompts" ON prompts
FOR DELETE USING (auth.uid()::text = user_id::text);

-- 10. 创建prompts表的索引
CREATE INDEX IF NOT EXISTS idx_prompts_user_id ON prompts(user_id);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category);
CREATE INDEX IF NOT EXISTS idx_prompts_is_favorite ON prompts(is_favorite);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts(created_at);

-- 11. 创建触发器自动更新updated_at字段
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prompts_updated_at BEFORE UPDATE ON prompts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();