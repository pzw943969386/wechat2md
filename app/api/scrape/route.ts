import { NextRequest, NextResponse } from 'next/server';
import { WechatScraper } from '@/lib/wechat-scraper';

export async function POST(request: NextRequest) {
  try {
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
    const markdown = await scraper.scrapeArticle(url);

    return NextResponse.json({
      success: true,
      data: {
        markdown,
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