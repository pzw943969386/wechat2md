'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

export default function UserInfo() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div>加载中...</div>;
  }

  if (!user) {
    return (
      <div className="text-red-600">
        未登录 - 请使用页面右上角的登录按钮
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-green-600 font-semibold">✅ 已登录 (Supabase Auth)</div>
      <div className="text-sm">
        <div><strong>用户ID:</strong> {user.id}</div>
        <div><strong>邮箱:</strong> {user.email}</div>
        <div><strong>用户名:</strong> {user.user_metadata?.name || 'N/A'}</div>
        <div><strong>头像:</strong> {user.user_metadata?.avatar_url ? '✅' : '❌'}</div>
        {user.user_metadata?.avatar_url && (
          <img 
            src={user.user_metadata.avatar_url} 
            alt="用户头像" 
            className="w-16 h-16 rounded-full mt-2"
          />
        )}
      </div>
      <div className="mt-4 p-3 bg-gray-100 rounded">
        <div className="text-xs font-mono">
          <div>完整用户信息:</div>
          <pre className="mt-1 text-xs max-h-40 overflow-auto">
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}