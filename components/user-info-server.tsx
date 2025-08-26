import { createServerClient } from '@/lib/supabase-server';
import UserInfo from '@/components/user-info';

export default async function UserInfoServer() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">服务器端用户信息 (Supabase Auth):</div>
      {user ? (
        <div className="p-4 bg-green-50 rounded border border-green-200">
          <div className="text-green-800">
            <div><strong>用户ID:</strong> {user.id}</div>
            <div><strong>邮箱:</strong> {user.email}</div>
            <div><strong>用户名:</strong> {user.user_metadata?.name || 'N/A'}</div>
            <div><strong>创建时间:</strong> {user.created_at}</div>
          </div>
        </div>
      ) : (
        <div className="text-red-600">服务器端: 未登录</div>
      )}
      
      <div className="border-t pt-4">
        <div className="text-lg font-semibold">客户端用户信息:</div>
        <UserInfo />
      </div>
    </div>
  );
}