-- 紧急修复：完全禁用prompts表的RLS策略
-- 在Supabase SQL编辑器中执行以下命令：

-- 1. 删除所有现有的RLS策略
DROP POLICY IF EXISTS "Users can insert their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can view their own prompts" ON prompts;  
DROP POLICY IF EXISTS "Users can update their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can delete their own prompts" ON prompts;
DROP POLICY IF EXISTS "Authenticated users can insert their own prompts" ON prompts;
DROP POLICY IF EXISTS "Authenticated users can view their own prompts" ON prompts;  
DROP POLICY IF EXISTS "Authenticated users can update their own prompts" ON prompts;
DROP POLICY IF EXISTS "Authenticated users can delete their own prompts" ON prompts;

-- 2. 完全禁用RLS（临时解决方案）
ALTER TABLE prompts DISABLE ROW LEVEL SECURITY;

-- 3. 验证RLS已禁用
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'prompts';

-- 4. 测试插入数据
-- INSERT INTO prompts (title, content, user_id) 
-- VALUES ('Test', 'Test content', 'test@example.com');

-- 5. 清理测试数据（如果插入了）
-- DELETE FROM prompts WHERE title = 'Test' AND user_id = 'test@example.com';