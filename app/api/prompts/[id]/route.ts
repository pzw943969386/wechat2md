import { NextRequest, NextResponse } from 'next/server'
import { updatePrompt, deletePrompt } from '@/lib/supabase'

interface Context {
  params: {
    id: string
  }
}

export async function PUT(request: NextRequest, context: Context) {
  try {
    const { id } = context.params
    const data = await request.json()

    // Basic validation - in production you might want to add user ownership checks
    const prompt = await updatePrompt(id, data)
    return NextResponse.json({ prompt })
  } catch (error) {
    console.error('Error updating prompt:', error)
    return NextResponse.json(
      { error: '更新提示词失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    const { id } = context.params
    await deletePrompt(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting prompt:', error)
    return NextResponse.json(
      { error: '删除提示词失败' },
      { status: 500 }
    )
  }
}