import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET() {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    
    return NextResponse.json({
      session: user ? {
        exists: true,
        user: {
          id: user.id,
          name: user.user_metadata?.name,
          email: user.email,
          image: user.user_metadata?.avatar_url
        },
        created_at: user.created_at,
        provider: user.app_metadata?.provider
      } : null,
      authMethod: 'Supabase Auth',
      error: error?.message
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error',
      session: null,
      authMethod: 'Supabase Auth'
    }, { status: 500 });
  }
}