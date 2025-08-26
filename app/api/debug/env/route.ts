import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth.config';

export async function GET() {
  // 记录所有环境变量到控制台
  console.log('=== All Environment Variables ===');
  Object.keys(process.env).forEach(key => {
    if (key.includes('GOOGLE') || key.includes('NEXTAUTH') || key.includes('SUPABASE')) {
      console.log(`${key}: ${process.env[key] ? 'SET' : 'NOT SET'}`);
    }
  });

  // 检查服务器端session
  const session = await getServerSession(authOptions);
  
  const envInfo = {
    // 服务器端环境变量（无 NEXT_PUBLIC_ 前缀）
    serverSide: {
      googleClientId: process.env.GOOGLE_CLIENT_ID ? '已设置' : '未设置',
      googleClientIdLength: process.env.GOOGLE_CLIENT_ID?.length || 0,
      googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? '已设置' : '未设置',
      nextauthUrl: process.env.NEXTAUTH_URL,
      nextauthSecret: process.env.NEXTAUTH_SECRET ? '已设置' : '未设置',
    },
    // 客户端环境变量（有 NEXT_PUBLIC_ 前缀）
    clientSide: {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '已设置' : '未设置',
    },
    // Session信息
    session: {
      exists: !!session,
      user: session?.user || null,
      accessToken: session?.accessToken || null,
      expires: session?.expires || null
    },
    // 调试信息
    debug: {
      nodeEnv: process.env.NODE_ENV,
      allEnvKeys: Object.keys(process.env).filter(key => 
        key.includes('GOOGLE') || key.includes('NEXTAUTH') || key.includes('SUPABASE')
      ),
      cwd: process.cwd(),
      envFileExists: require('fs').existsSync('.env.local'),
      envFileContent: require('fs').existsSync('.env.local') ? require('fs').readFileSync('.env.local', 'utf8').substring(0, 200) + '...' : 'File not found'
    }
  };

  return NextResponse.json(envInfo);
}