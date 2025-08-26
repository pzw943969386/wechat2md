import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET() {
  try {
    console.log('=== AUTH TEST START ===');
    
    const supabase = await createServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    
    console.log('Auth test result:', { 
      user: user?.id, 
      email: user?.email,
      error: error?.message 
    });
    
    return NextResponse.json({
      authenticated: !!user,
      user: user ? {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name,
        created_at: user.created_at
      } : null,
      error: error?.message
    });
  } catch (error) {
    console.error('Auth test error:', error);
    return NextResponse.json({
      authenticated: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}