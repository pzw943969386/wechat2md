import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: '请提供有效的写作提示' },
        { status: 400 }
      )
    }

    // 这里可以集成各种AI服务，比如OpenAI、Claude、或其他AI写作服务
    // 目前先返回一个模拟的响应
    const simulatedContent = generateSimulatedContent(prompt)

    return NextResponse.json({
      content: simulatedContent,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error in AI writing API:', error)
    return NextResponse.json(
      { error: '生成内容时发生错误' },
      { status: 500 }
    )
  }
}

// 模拟AI生成内容的函数
function generateSimulatedContent(prompt: string): string {
  const topics = [
    '人工智能', '科技发展', '数字化转型', '创新创业', '未来趋势',
    '产品设计', '用户体验', '商业模式', '市场分析', '技术革新'
  ]
  
  const structures = [
    {
      title: '引言',
      content: `在当今快速发展的时代，${extractKeywords(prompt)}已成为我们不可忽视的重要话题。本文将深入探讨这一领域的现状、挑战与机遇。`
    },
    {
      title: '现状分析',
      content: `当前，${extractKeywords(prompt)}正经历着前所未有的发展机遇。从技术层面来看，相关技术日趋成熟，应用场景不断扩大。从市场角度观察，用户需求持续增长，商业价值逐步显现。`
    },
    {
      title: '核心要点',
      content: `关于${extractKeywords(prompt)}，我们需要重点关注以下几个方面：

1. **技术创新**：持续的技术突破是推动发展的根本动力
2. **用户体验**：以用户为中心的设计理念至关重要
3. **商业模式**：可持续的商业模式是长期发展的保障
4. **生态建设**：完善的生态系统能够创造更大价值`
    },
    {
      title: '实践建议',
      content: `基于以上分析，我们提出以下实践建议：

- 保持对新技术的敏感度，及时跟进行业发展动态
- 注重用户反馈，不断优化产品和服务质量
- 建立跨领域合作机制，实现资源共享和优势互补
- 培养专业人才，构建核心竞争优势`
    },
    {
      title: '总结展望',
      content: `总的来说，${extractKeywords(prompt)}领域充满机遇与挑战。只有紧跟时代发展步伐，坚持创新驱动，才能在激烈的竞争中脱颖而出。

展望未来，我们相信通过持续努力和不断创新，必将迎来更加光明的发展前景。让我们共同期待这一领域的蓬勃发展，为创造更美好的未来贡献力量。`
    }
  ]

  return structures
    .map(section => `## ${section.title}\n\n${section.content}`)
    .join('\n\n')
}

// 从提示中提取关键词
function extractKeywords(prompt: string): string {
  const keywords = ['人工智能', '技术发展', '创新', '数字化', '智能化', '未来', '发展趋势']
  const found = keywords.find(keyword => prompt.includes(keyword))
  return found || '相关领域'
}