import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function createServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  // 获取所有cookies
  const cookieStore = await cookies()
  const allCookies = cookieStore.getAll()
  
  // 构建cookie头
  const cookieHeader = allCookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ')
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Cookie: cookieHeader,
      },
    },
  })
}