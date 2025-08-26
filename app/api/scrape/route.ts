import { NextRequest, NextResponse } from 'next/server';
import { WechatScraper } from '@/lib/wechat-scraper';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    console.log('=== API SCRAPE START ===');
    
    // 从请求头中获取授权信息
    const authHeader = request.headers.get('authorization');
    console.log('Auth header:', authHeader ? 'Present' : 'Missing');
    
    // 创建带有认证的 Supabase 客户端
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${authHeader?.replace('Bearer ', '') || ''}`,
        },
      },
    });
    
    // 尝试获取用户信息
    let user = null;
    let error = null;
    
    if (authHeader) {
      // 使用授权头
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
      user = authUser;
      error = authError;
    } else {
      // 尝试从 session 获取（这可能会失败，但我们先尝试）
      const { data: { user: sessionUser }, error: sessionError } = await supabase.auth.getUser();
      user = sessionUser;
      error = sessionError;
    }
    
    console.log('Auth check result:', { user: user?.id, error: error?.message });
    
    if (error || !user) {
      console.log('Authentication failed:', error?.message || 'No user found');
      return NextResponse.json(
        { error: '请先登录', debug: error?.message },
        { status: 401 }
      );
    }

    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    const scraper = new WechatScraper();
    const articleData = await scraper.scrapeArticle(url);
    const fullMarkdown = scraper.formatArticleAsFullMarkdown(articleData);

    console.log('Scraped article data:', {
      title: articleData.title,
      author: articleData.author,
      description: articleData.description,
      hasContent: !!articleData.content,
      contentLength: articleData.content.length
    });

    // 保存到数据库
    try {
      console.log('Attempting to save record to database...');
      console.log('Supabase user:', user);
      console.log('User ID:', user.id);
      console.log('User ID type:', typeof user.id);
      console.log('Article title:', articleData.title);
      
      if (!user.id) {
        throw new Error('User ID is missing from Supabase user');
      }
      
      // 确保user_id是字符串格式
      const userId = typeof user.id === 'string' ? user.id : String(user.id);
      console.log('Formatted User ID:', userId);
      
      // 使用已经认证的supabase客户端直接插入数据
      const { data: savedRecord, error: insertError } = await supabase
        .from('scrape_records')
        .insert([{
          url,
          title: articleData.title,
          content: articleData.content,
          markdown_content: fullMarkdown,
          author: articleData.author,
          description: articleData.description,
          og_image: articleData.ogImage,
          status: 'success',
          user_id: userId
        }])
        .select()
        .single();
      
      if (insertError) {
        throw insertError;
      }
      console.log('Record saved successfully:', savedRecord);
    } catch (saveError) {
      console.error('Failed to save record:', saveError);
      console.error('Save error details:', {
        message: saveError instanceof Error ? saveError.message : 'Unknown error',
        stack: saveError instanceof Error ? saveError.stack : undefined,
        code: (saveError as any).code
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        markdown: fullMarkdown,
        url,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Scraping error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to scrape article',
        success: false 
      },
      { status: 500 }
    );
  }
}