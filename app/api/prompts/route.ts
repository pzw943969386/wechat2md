import { NextRequest, NextResponse } from 'next/server'
import { getPrompts, savePrompt } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const favorite = searchParams.get('favorite')
    const limit = searchParams.get('limit')
    const offset = searchParams.get('offset')
    const userId = searchParams.get('userId') // 来自客户端

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const options: any = {}
    if (category && category !== '全部') options.category = category
    if (favorite === 'true') options.favorite = true
    if (limit) options.limit = parseInt(limit)
    if (offset) options.offset = parseInt(offset)

    const prompts = await getPrompts(userId, options)
    return NextResponse.json({ prompts })
  } catch (error) {
    console.error('Error fetching prompts:', error)
    return NextResponse.json(
      { error: '获取提示词失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    console.log('POST /api/prompts - Received data:', data)
    
    const { title, content, description, category, tags, is_favorite, user_id } = data

    if (!user_id) {
      console.error('No user_id provided')
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    if (!title || !content) {
      console.error('Missing title or content:', { title: !!title, content: !!content })
      return NextResponse.json(
        { error: '标题和内容不能为空' },
        { status: 400 }
      )
    }

    console.log('Attempting to save prompt for user:', user_id)
    
    const promptData = {
      title,
      content,
      description,
      category,
      tags: tags || [],
      is_favorite: is_favorite || false,
      usage_count: 0,
      user_id
    }
    
    console.log('Prompt data to save:', promptData)
    
    const prompt = await savePrompt(promptData)

    console.log('Successfully created prompt:', prompt?.id)
    return NextResponse.json({ prompt })
  } catch (error) {
    console.error('POST /api/prompts - Error:', error)
    console.error('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      cause: error instanceof Error ? error.cause : undefined
    })
    
    return NextResponse.json(
      { 
        error: `创建提示词失败: ${error instanceof Error ? error.message : String(error)}`,
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}