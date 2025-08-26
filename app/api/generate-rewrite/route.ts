import { NextRequest, NextResponse } from 'next/server';

interface RewriteRequest {
  content: string;
  url: string;
}

interface RewriteResponse {
  title: string;
  content: string;
  summary: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as RewriteRequest;
    const { content, url } = body;

    if (!content || !url) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 模拟AI重写文章的逻辑
    // 在实际应用中，这里应该调用真实的AI API
    const rewrite = await generateRewrite(content);

    return NextResponse.json({
      success: true,
      data: rewrite
    });

  } catch (error) {
    console.error('重写文章失败:', error);
    return NextResponse.json(
      { error: '重写文章失败' },
      { status: 500 }
    );
  }
}

async function generateRewrite(content: string): Promise<RewriteResponse> {
  // 简单的重写逻辑
  // 提取标题（假设第一个 # 开头的是标题）
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const originalTitle = titleMatch ? titleMatch[1] : '重写后的文章';
  
  // 生成新的标题
  const title = `重写：${originalTitle}`;
  
  // 生成摘要
  const summary = `本文是对原文的智能重写版本，保留了核心观点和重要信息，同时优化了表达方式和结构，使内容更加清晰易懂。重写后的文章保持了原文的专业性和准确性。`;
  
  // 简单的内容重写逻辑
  // 移除Markdown格式，进行简单的文本处理
  let cleanContent = content
    .replace(/^#+\s+/gm, '')  // 移除标题标记
    .replace(/\*\*(.*?)\*\*/g, '$1')  // 移除粗体标记
    .replace(/\*(.*?)\*/g, '$1')  // 移除斜体标记
    .replace(/`(.*?)`/g, '$1')  // 移除代码标记
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // 移除链接标记
    .replace(/^\s*[-*+]\s+/gm, '• ')  // 统一列表标记
    .replace(/\n{3,}/g, '\n\n');  // 移除多余的空行
  
  // 生成重写后的内容
  const rewriteContent = `${title}

${summary}

重写内容：

${cleanContent}

---

*本文由AI智能重写，保留了原文的核心观点和重要信息。*`;

  return {
    title,
    content: rewriteContent,
    summary
  };
}