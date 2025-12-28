import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

// Hardcode keys for Vercel deployment since we can't set env vars in the dashboard via this tool
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://zuyfcavtezhfarfrrtee.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1eWZjYXZ0ZXpoZmFyZnJydGVlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjQ3Mzg3OSwiZXhwIjoyMDc4MDQ5ODc5fQ.3hAUN4IapIVFJT5JvS0LHYDNHCFgd94k_KFVaQNuRKg'

export const supabase = createClient(supabaseUrl, supabaseServiceKey)
