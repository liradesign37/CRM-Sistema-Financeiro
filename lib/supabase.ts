import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jazhmelichwknjadtdbo.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImphemhtZWxpY2h3a25qYWR0ZGJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzI4NjEsImV4cCI6MjExMjI0ODg2MX0.0FcgqiUCyCfRMgqarwtQkEqkX7oxZc6mQwvrQXA2l84';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
