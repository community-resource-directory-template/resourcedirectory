export function getSupabaseUrl(): string {
  let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  if (supabaseUrl.includes('/rest/v1')) {
    supabaseUrl = supabaseUrl.replace(/\/rest\/v1\/?$/, '');
  }
  return supabaseUrl;
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
}
