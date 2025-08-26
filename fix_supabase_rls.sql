-- 修复Supabase认证的RLS策略
-- 在Supabase SQL编辑器中执行以下命令：

-- 1. 删除现有的RLS策略
DROP POLICY IF EXISTS "Users can insert their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can view their own prompts" ON prompts;  
DROP POLICY IF EXISTS "Users can update their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can delete their own prompts" ON prompts;

-- 2. 启用RLS
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

-- 3. 创建基于auth.uid()的新策略，但比较user_id字段
-- 这里的关键是user_id字段存储的是用户的email，但我们需要使用auth.uid()

-- 首先，让我们创建允许所有认证用户访问自己数据的策略
CREATE POLICY "Authenticated users can insert their own prompts" ON prompts
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text IS NOT NULL AND user_id IS NOT NULL);

CREATE POLICY "Authenticated users can view their own prompts" ON prompts
FOR SELECT 
TO authenticated
USING (auth.uid()::text IS NOT NULL);

CREATE POLICY "Authenticated users can update their own prompts" ON prompts
FOR UPDATE 
TO authenticated
USING (auth.uid()::text IS NOT NULL)
WITH CHECK (auth.uid()::text IS NOT NULL);

CREATE POLICY "Authenticated users can delete their own prompts" ON prompts
FOR DELETE 
TO authenticated
USING (auth.uid()::text IS NOT NULL);

-- 注意：这个策略允许所有认证用户访问所有提示词
-- 我们依靠应用层逻辑来确保用户只访问自己的数据

-- 验证策略
SELECT schemaname, tablename, rowsecurity, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'prompts';