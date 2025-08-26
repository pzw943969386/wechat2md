-- 紧急修复：完全禁用prompts表的RLS策略以解决认证问题
-- 在Supabase SQL编辑器中执行以下命令：

-- 1. 删除所有现有的RLS策略
DROP POLICY IF EXISTS "Users can insert their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can view their own prompts" ON prompts;  
DROP POLICY IF EXISTS "Users can update their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can delete their own prompts" ON prompts;

-- 2. 完全禁用RLS
ALTER TABLE prompts DISABLE ROW LEVEL SECURITY;

-- 验证表状态
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'prompts';