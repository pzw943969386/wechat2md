import { NextRequest, NextResponse } from 'next/server';
import { WechatScraper } from '@/lib/wechat-scraper';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    console.log('=== BATCH SCRAPE START ===');
    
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
      // 尝试从 session 获取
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

    const { urls } = await request.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: '请提供有效的URL列表' },
        { status: 400 }
      );
    }

    // 验证URL格式
    const validUrls = urls.filter(url => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    });

    if (validUrls.length === 0) {
      return NextResponse.json(
        { error: '没有有效的URL' },
        { status: 400 }
      );
    }

    const scraper = new WechatScraper();
    const results = [];

    // 批量处理每个URL
    for (const url of validUrls) {
      try {
        console.log(`Processing URL: ${url}`);
        
        // 抓取文章
        const articleData = await scraper.scrapeArticle(url);
        const fullMarkdown = scraper.formatArticleAsFullMarkdown(articleData);
        
        // 确保user_id是字符串格式
        const userId = typeof user.id === 'string' ? user.id : String(user.id);
        
        // 保存到数据库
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

        results.push({
          url,
          status: 'success',
          title: articleData.title || '未命名文章',
          record: savedRecord
        });

        console.log(`Successfully processed: ${url}`);
        
      } catch (err) {
        console.error(`Failed to process ${url}:`, err);
        
        // 即使抓取失败，也保存记录
        try {
          const userId = typeof user.id === 'string' ? user.id : String(user.id);
          const { data: failedRecord } = await supabase
            .from('scrape_records')
            .insert([{
              url,
              status: 'failed',
              error_message: err instanceof Error ? err.message : '抓取失败',
              user_id: userId
            }])
            .select()
            .single();

          results.push({
            url,
            status: 'failed',
            error: err instanceof Error ? err.message : '抓取失败',
            record: failedRecord
          });
        } catch (saveErr) {
          results.push({
            url,
            status: 'failed',
            error: err instanceof Error ? err.message : '抓取失败',
            record: null
          });
        }
      }
    }

    const summary = {
      total: validUrls.length,
      success: results.filter(r => r.status === 'success').length,
      failed: results.filter(r => r.status === 'failed').length
    };

    console.log('Batch scrape completed:', summary);

    return NextResponse.json({
      success: true,
      summary,
      results
    });
  } catch (error) {
    console.error('Batch scraping error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to batch scrape articles',
        success: false 
      },
      { status: 500 }
    );
  }
}