import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://hjnwfltrfhpfjnxpqfad.supabase.co';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_NtaQ6QKf3TCdGTpTMmWbcA_YGKRfkyW';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
