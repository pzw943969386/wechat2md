import { NextRequest, NextResponse } from 'next/server';

interface OutlineRequest {
  content: string;
  url: string;
}

interface OutlineSection {
  heading: string;
  points: string[];
}

interface OutlineResponse {
  title: string;
  sections: OutlineSection[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as OutlineRequest;
    const { content, url } = body;

    if (!content || !url) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 模拟AI生成大纲的逻辑
    // 在实际应用中，这里应该调用真实的AI API
    const outline = await generateOutline(content);

    return NextResponse.json({
      success: true,
      data: outline
    });

  } catch (error) {
    console.error('生成大纲失败:', error);
    return NextResponse.json(
      { error: '生成大纲失败' },
      { status: 500 }
    );
  }
}

async function generateOutline(content: string): Promise<OutlineResponse> {
  // 简单的大纲生成逻辑
  // 提取标题（假设第一个 # 开头的是标题）
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1] : '文章大纲';

  // 提取主要章节（## 开头的）
  const sections: OutlineSection[] = [];
  const sectionMatches = content.match(/^##\s+(.+)$/gm);
  
  if (sectionMatches) {
    sectionMatches.forEach((heading) => {
      // 为每个章节生成一些要点
      const points = generateSectionPoints(heading);
      sections.push({
        heading: heading.replace(/^##\s+/, ''),
        points
      });
    });
  }

  // 如果没有找到章节，生成通用大纲
  if (sections.length === 0) {
    sections.push(
      {
        heading: '引言',
        points: ['介绍主题背景', '说明文章目的', '概述主要内容']
      },
      {
        heading: '主要内容',
        points: ['详细论述核心观点', '提供相关论据', '分析关键问题']
      },
      {
        heading: '结论',
        points: ['总结主要观点', '提出建议或展望', '强调重要信息']
      }
    );
  }

  return {
    title,
    sections
  };
}

function generateSectionPoints(heading: string): string[] {
  // 根据章节标题生成相关要点
  const pointMap: Record<string, string[]> = {
    '引言': ['介绍主题背景', '说明文章目的', '概述主要内容'],
    '背景': ['历史发展', '当前状况', '相关趋势'],
    '方法': ['实施步骤', '技术方案', '工具选择'],
    '结果': ['主要发现', '数据分析', '效果评估'],
    '讨论': ['结果解释', '意义分析', '局限性'],
    '结论': ['总结要点', '未来展望', '实践建议']
  };

  // 查找匹配的要点
  for (const [key, points] of Object.entries(pointMap)) {
    if (heading.includes(key)) {
      return points;
    }
  }

  // 默认要点
  return [
    '详细分析相关内容',
    '提供具体例子和说明',
    '探讨实际应用场景'
  ];
}