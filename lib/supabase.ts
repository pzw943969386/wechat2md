import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface ScrapeRecord {
  id?: string;
  url: string;
  title?: string;
  content?: string;
  markdown_content?: string;
  author?: string;
  description?: string;
  og_image?: string;
  status: 'pending' | 'success' | 'failed';
  error_message?: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

export interface Prompt {
  id?: string;
  title: string;
  content: string;
  description?: string;
  category?: string;
  tags?: string[];
  is_favorite?: boolean;
  usage_count?: number;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export async function saveScrapeRecord(record: Omit<ScrapeRecord, 'id' | 'created_at' | 'updated_at'>) {
  console.log('saveScrapeRecord called with:', record);
  
  const { data, error } = await supabase
    .from('scrape_records')
    .insert([record])
    .select()
    .single();

  if (error) {
    console.error('Supabase insert error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }

  console.log('Successfully saved record:', data);
  return data;
}

export async function getScrapeRecords(userId?: string, options?: {
  limit?: number;
  offset?: number;
  includeContent?: boolean;
}) {
  const { limit = 20, offset = 0, includeContent = false } = options || {};
  
  // 默认不加载大的markdown_content字段，提升性能
  const selectFields = includeContent 
    ? '*' 
    : 'id, url, title, author, description, og_image, status, error_message, created_at, updated_at, user_id';

  let query = supabase
    .from('scrape_records')
    .select(selectFields)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
}

export async function getScrapeRecordsCount(userId?: string) {
  let query = supabase
    .from('scrape_records')
    .select('*', { count: 'exact', head: true });

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count || 0;
}

export async function getScrapeRecordContent(id: string) {
  const { data, error } = await supabase
    .from('scrape_records')
    .select('markdown_content')
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  return data?.markdown_content;
}

export async function updateScrapeRecord(id: string, updates: Partial<ScrapeRecord>) {
  const { data, error } = await supabase
    .from('scrape_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteScrapeRecord(id: string) {
  const { error } = await supabase
    .from('scrape_records')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }

  return true;
}

// Prompt CRUD operations
export async function savePrompt(prompt: Omit<Prompt, 'id' | 'created_at' | 'updated_at'>) {
  console.log('savePrompt called with:', prompt);
  
  try {
    const { data, error } = await supabase
      .from('prompts')
      .insert([prompt])
      .select()
      .single();

    if (error) {
      console.error('Supabase prompt insert error:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      
      // 提供更友好的错误信息
      if (error.code === '42501') {
        throw new Error('权限不足，请确认您已登录')
      } else if (error.code === '23505') {
        throw new Error('提示词已存在')
      } else if (error.message.includes('RLS')) {
        throw new Error('数据库访问权限错误')
      } else {
        throw new Error(`数据库错误: ${error.message}`)
      }
    }

    if (!data) {
      throw new Error('保存成功但未返回数据')
    }

    console.log('Successfully saved prompt:', data);
    return data;
  } catch (error) {
    console.error('savePrompt function error:', error)
    throw error // Re-throw the error to be handled by the API route
  }
}

export async function getPrompts(userId?: string, options?: {
  limit?: number;
  offset?: number;
  category?: string;
  favorite?: boolean;
}) {
  const { limit = 50, offset = 0, category, favorite } = options || {};
  
  let query = supabase
    .from('prompts')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  if (category) {
    query = query.eq('category', category);
  }

  if (favorite) {
    query = query.eq('is_favorite', true);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
}

export async function updatePrompt(id: string, updates: Partial<Prompt>) {
  const { data, error } = await supabase
    .from('prompts')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deletePrompt(id: string) {
  const { error } = await supabase
    .from('prompts')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }

  return true;
}

export async function getPromptsByCategory(userId?: string) {
  let query = supabase
    .from('prompts')
    .select('category, count(*)')
    .order('category');

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
}

export async function incrementPromptUsage(id: string) {
  // First get the current usage count
  const { data: currentData, error: fetchError } = await supabase
    .from('prompts')
    .select('usage_count')
    .eq('id', id)
    .single();

  if (fetchError) {
    throw fetchError;
  }

  const newCount = (currentData?.usage_count || 0) + 1;

  const { data, error } = await supabase
    .from('prompts')
    .update({ usage_count: newCount })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}