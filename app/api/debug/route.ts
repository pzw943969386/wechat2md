import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    console.log('DEBUG: Testing Supabase connection...')
    
    // 测试基本连接
    const { data: testData, error: testError } = await supabase
      .from('prompts')
      .select('count')
      .limit(1)
    
    if (testError) {
      console.error('Supabase connection test failed:', testError)
      return NextResponse.json({
        status: 'error',
        message: 'Supabase connection failed',
        error: testError
      })
    }
    
    // 测试认证状态
    const { data: authData, error: authError } = await supabase.auth.getUser()
    
    console.log('DEBUG: Auth test result:', { authData, authError })
    
    // 测试插入权限
    const testPrompt = {
      title: 'Test Prompt',
      content: 'Test content',
      user_id: 'test@example.com'
    }
    
    const { data: insertTest, error: insertError } = await supabase
      .from('prompts')
      .insert([testPrompt])
      .select()
      .single()
    
    // 如果插入成功，立即删除测试数据
    if (insertTest) {
      await supabase
        .from('prompts')
        .delete()
        .eq('id', insertTest.id)
    }
    
    return NextResponse.json({
      status: 'success',
      supabaseConnection: !!testData,
      auth: authData ? 'authenticated' : 'not authenticated',
      insertTest: insertError ? { error: insertError } : { success: true }
    })
    
  } catch (error) {
    console.error('DEBUG endpoint error:', error)
    return NextResponse.json({
      status: 'error',
      message: String(error)
    }, { status: 500 })
  }
}