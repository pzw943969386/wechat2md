-- 修复提示词表的RLS策略问题
-- 临时禁用RLS以允许基于email的访问

-- 1. 删除现有的RLS策略
DROP POLICY IF EXISTS "Users can insert their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can view their own prompts" ON prompts;  
DROP POLICY IF EXISTS "Users can update their own prompts" ON prompts;
DROP POLICY IF EXISTS "Users can delete their own prompts" ON prompts;

-- 2. 暂时禁用RLS（临时解决方案）
ALTER TABLE prompts DISABLE ROW LEVEL SECURITY;

-- 或者，如果您想保持RLS但允许基于user_id字段的访问：
-- 3. 创建基于user_id字段的新策略
/*
CREATE POLICY "Allow all operations for users based on user_id" ON prompts
FOR ALL USING (true) WITH CHECK (true);

-- 或者更安全的版本（需要应用层验证）:
CREATE POLICY "Users can manage prompts by user_id" ON prompts
FOR ALL USING (user_id IS NOT NULL) WITH CHECK (user_id IS NOT NULL);
*/

-- 注意：这是一个临时解决方案。长期来看，应该：
-- 1. 统一使用一套认证系统
-- 2. 或者修改RLS策略以正确处理NextAuth用户
-- 3. 或者在应用层增加权限检查