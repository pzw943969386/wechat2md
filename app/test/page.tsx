'use client';

import { useState, useEffect } from 'react';
import { supabase, saveScrapeRecord, getScrapeRecords } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import UserInfo from '@/components/user-info';

export default function TestPage() {
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [status, setStatus] = useState('');
  const [testUrl, setTestUrl] = useState('https://example.com');

  console.log('process.env', process.env);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setAuthStatus(user ? 'authenticated' : 'unauthenticated');
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthStatus(session?.user ? 'authenticated' : 'unauthenticated');
    });

    return () => subscription.unsubscribe();
  }, []);

  const testSupabaseConnection = async () => {
    try {
      setStatus('Testing Supabase connection...');
      console.log('Testing Supabase connection...');
      
      // 首先检查环境变量
      console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Not set');
      console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Not set');
      console.log('Supabase client:', supabase);
      
      // 测试基本连接
      const { data, error } = await supabase.from('scrape_records').select('count').single();
      
      if (error) {
        throw error;
      }
      
      setStatus('✅ Supabase connection successful!');
      console.log('Supabase connection test result:', data);
    } catch (error) {
      setStatus(`❌ Supabase connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Supabase connection test error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
    }
  };

  const testSimpleConnection = async () => {
    try {
      setStatus('Testing simple connection...');
      console.log('Testing simple connection...');
      
      // 最简单的连接测试
      const { data, error } = await supabase.from('scrape_records').select('*').limit(1);
      
      if (error) {
        throw error;
      }
      
      setStatus(`✅ Simple connection successful! Found ${data.length} records`);
      console.log('Simple connection result:', data);
    } catch (error) {
      setStatus(`❌ Simple connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Simple connection error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
    }
  };

  const testDirectSupabaseInsert = async () => {
    try {
      setStatus('Testing direct Supabase insert...');
      console.log('Testing direct Supabase insert...');
      
      const testData = {
        url: testUrl,
        markdown_content: '# Direct Test\n\nThis is a direct test.',
        status: 'success' as const
      };
      
      console.log('Direct insert data:', testData);
      
      const { data, error } = await supabase
        .from('scrape_records')
        .insert([testData])
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      setStatus(`✅ Direct insert successful! ID: ${data.id}`);
      console.log('Direct insert result:', data);
    } catch (error) {
      console.error('Direct insert error:', error);
      console.error('Error type:', typeof error);
      console.error('Error keys:', Object.keys(error || {}));
      console.error('Error message:', error instanceof Error ? error.message : 'No message');
      console.error('Error code:', (error as any).code);
      console.error('Error details:', (error as any).details);
      console.error('Error hint:', (error as any).hint);
      
      setStatus(`❌ Direct insert failed: ${JSON.stringify(error, null, 2)}`);
    }
  };

  const testSaveRecord = async () => {
    try {
      setStatus('Saving test record...');
      console.log('Saving test record...');
      
      const recordData = {
        url: testUrl,
        markdown_content: '# Test Content\n\nThis is a test markdown content.',
        status: 'success' as const
      };
      
      console.log('Record data to save:', recordData);
      
      const record = await saveScrapeRecord(recordData);
      
      setStatus(`✅ Record saved successfully! ID: ${record.id}`);
      console.log('Saved record:', record);
    } catch (error) {
      console.error('Save record error:', error);
      console.error('Error type:', typeof error);
      console.error('Error keys:', Object.keys(error || {}));
      console.error('Error message:', error instanceof Error ? error.message : 'No message');
      console.error('Error code:', (error as any).code);
      console.error('Error details:', (error as any).details);
      console.error('Error hint:', (error as any).hint);
      
      setStatus(`❌ Failed to save record: ${JSON.stringify(error, null, 2)}`);
    }
  };

  const testGetRecords = async () => {
    try {
      setStatus('Fetching records...');
      console.log('Fetching records...');
      
      const records = await getScrapeRecords();
      
      setStatus(`✅ Found ${records.length} records`);
      console.log('Fetched records:', records);
    } catch (error) {
      setStatus(`❌ Failed to fetch records: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Fetch records error:', error);
    }
  };

  const testApiScrape = async () => {
    try {
      setStatus('Testing API scrape...');
      console.log('Testing API scrape...');
      
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: testUrl }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }
      
      setStatus(`✅ API scrape successful!`);
      console.log('API scrape result:', data);
    } catch (error) {
      setStatus(`❌ API scrape failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('API scrape error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">数据库连接测试</h1>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Supabase Auth 状态检查</CardTitle>
              <CardDescription>检查登录状态和配置</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">认证状态:</span>
                    <span className={`ml-2 ${
                      authStatus === 'authenticated' ? 'text-green-600' : 
                      authStatus === 'loading' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {authStatus === 'authenticated' ? '已认证' : 
                       authStatus === 'loading' ? '加载中' : '未认证'}
                    </span>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <div className="font-medium mb-2">详细用户信息:</div>
                  <UserInfo />
                </div>
                
                <EnvCheck />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>测试状态</CardTitle>
              <CardDescription>当前测试结果显示在这里</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-gray-100 rounded-md">
                <code className="text-sm whitespace-pre-wrap">{status}</code>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>测试配置</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    测试URL
                  </label>
                  <Input
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                    placeholder="输入测试URL"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={testSupabaseConnection} className="w-full">
              测试 Supabase 连接
            </Button>
            <Button onClick={testSimpleConnection} className="w-full">
              测试简单连接
            </Button>
            <Button onClick={testDirectSupabaseInsert} className="w-full">
              测试直接插入
            </Button>
            <Button onClick={testSaveRecord} className="w-full">
              测试保存记录
            </Button>
            <Button onClick={testGetRecords} className="w-full">
              测试获取记录
            </Button>
            <Button onClick={testApiScrape} className="w-full">
              测试 API 抓取
            </Button>
            {authStatus === 'unauthenticated' && (
              <div className="col-span-2 text-center text-sm text-gray-600">
                请使用页面右上角的登录按钮进行登录
              </div>
            )}
            <Button 
              onClick={async () => {
                try {
                  const response = await fetch('/api/debug/env');
                  const data = await response.json();
                  console.log('Server env:', data);
                  alert(`服务器端环境变量:\n${JSON.stringify(data, null, 2)}`);
                } catch (error) {
                  console.error('Failed to fetch server env:', error);
                  alert('获取服务器环境变量失败');
                }
              }} 
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              检查服务器端环境变量
            </Button>
            <Button 
              onClick={async () => {
                try {
                  const response = await fetch('/api/debug/session');
                  const data = await response.json();
                  console.log('Server session:', data);
                  alert(`服务器端Session:\n${JSON.stringify(data, null, 2)}`);
                } catch (error) {
                  console.error('Failed to fetch server session:', error);
                  alert('获取服务器Session失败');
                }
              }} 
              className="w-full bg-indigo-600 hover:bg-indigo-700"
            >
              检查服务器端Session
            </Button>
            <Button 
              onClick={async () => {
                try {
                  const response = await fetch('/api/auth-test');
                  const data = await response.json();
                  console.log('Auth test:', data);
                  alert(`认证测试结果:\n${JSON.stringify(data, null, 2)}`);
                } catch (error) {
                  console.error('Failed to test auth:', error);
                  alert('认证测试失败');
                }
              }} 
              className="w-full bg-pink-600 hover:bg-pink-700"
            >
              测试API认证
            </Button>
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">使用说明：</h3>
            <ol className="list-decimal list-inside space-y-1 text-blue-800 text-sm">
              <li>首先点击"测试 Supabase 连接"检查数据库连接</li>
              <li>然后点击"测试直接插入"检查直接数据库操作</li>
              <li>接着点击"测试保存记录"检查函数封装</li>
              <li>然后点击"测试获取记录"检查读取权限</li>
              <li>最后点击"测试 API 抓取"检查完整流程</li>
              <li>查看浏览器控制台获取详细错误信息</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function EnvCheck() {
  const [isClient, setIsClient] = useState(false);
  const [envDebug, setEnvDebug] = useState<any>({});
  
  useEffect(() => {
    setIsClient(true);
    
    // 只检查客户端可用的环境变量（NEXT_PUBLIC_*）
    const debug = {
      NODE_ENV: process.env.NODE_ENV,
      // 客户端可用的变量
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '***' : undefined,
      // 服务器端变量（客户端应该无法访问）
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID, // 应该是 undefined
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET, // 应该是 undefined
      NEXTAUTH_URL: process.env.NEXTAUTH_URL, // 应该是 undefined
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET, // 应该是 undefined
      // 所有客户端可用的环境变量
      allClientEnvKeys: Object.keys(process.env).filter(key => key.startsWith('NEXT_PUBLIC_'))
    };
    
    setEnvDebug(debug);
    console.log('Client-side environment variables:', debug);
  }, []);

  if (!isClient) {
    return (
      <div className="space-y-2 text-sm">
        <div className="animate-pulse">检查环境变量中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-2 text-sm">
      <div className="font-medium mb-2">客户端环境变量检查:</div>
      
      <div className="bg-blue-50 p-3 rounded mb-3">
        <div className="text-xs text-blue-800">
          💡 注意：只有 NEXT_PUBLIC_* 前缀的变量可以在客户端访问
        </div>
      </div>
      
      <div>
        <span className="font-medium">NEXT_PUBLIC_SUPABASE_URL:</span>
        <span className={`ml-2 ${envDebug.NEXT_PUBLIC_SUPABASE_URL ? 'text-green-600' : 'text-red-600'}`}>
          {envDebug.NEXT_PUBLIC_SUPABASE_URL ? '已设置' : '未设置'}
        </span>
      </div>
      
      <div>
        <span className="font-medium">NEXT_PUBLIC_SUPABASE_ANON_KEY:</span>
        <span className={`ml-2 ${envDebug.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'text-green-600' : 'text-red-600'}`}>
          {envDebug.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '已设置' : '未设置'}
        </span>
      </div>

      <div className="mt-4 pt-4 border-t">
        <div className="font-medium mb-2">服务器端变量（客户端无法访问）:</div>
        
        <div>
          <span className="font-medium">GOOGLE_CLIENT_ID:</span>
          <span className={`ml-2 ${envDebug.GOOGLE_CLIENT_ID ? 'text-green-600' : 'text-orange-600'}`}>
            {envDebug.GOOGLE_CLIENT_ID ? '异常：客户端可访问' : '正常：客户端无法访问'}
          </span>
        </div>
        
        <div>
          <span className="font-medium">GOOGLE_CLIENT_SECRET:</span>
          <span className={`ml-2 ${envDebug.GOOGLE_CLIENT_SECRET ? 'text-green-600' : 'text-orange-600'}`}>
            {envDebug.GOOGLE_CLIENT_SECRET ? '异常：客户端可访问' : '正常：客户端无法访问'}
          </span>
        </div>
        
        <div>
          <span className="font-medium">NEXTAUTH_URL:</span>
          <span className={`ml-2 ${envDebug.NEXTAUTH_URL ? 'text-green-600' : 'text-orange-600'}`}>
            {envDebug.NEXTAUTH_URL ? '异常：客户端可访问' : '正常：客户端无法访问'}
          </span>
        </div>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-blue-600">查看调试信息</summary>
        <pre className="text-xs mt-2 p-2 bg-gray-100 rounded overflow-auto">
          {JSON.stringify(envDebug, null, 2)}
        </pre>
      </details>
    </div>
  );
}