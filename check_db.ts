
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '.env') })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing env vars')
    process.exit(1)
}

console.log('URL:', supabaseUrl)
console.log('Key length:', supabaseServiceKey.length)
console.log('Key start:', supabaseServiceKey.substring(0, 10))
console.log('Key end:', supabaseServiceKey.substring(supabaseServiceKey.length - 10))

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function check() {
    console.log('Checking DB with SERVICE key...')

    // Check users
    const { data: users, error: usersError } = await supabase
        .from('users')
        .select('*')
    
    if (usersError) console.error('Users error:', usersError)
    else console.log(`Found ${users?.length} users in public.users`)
    if (users && users.length > 0) {
        console.log('First user:', users[0])
    }

    // Check auth users (need admin access, service key should work)
    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()
    if (authError) console.error('Auth error:', authError)
    else console.log(`Found ${authUsers?.length} users in auth.users`)

    // Check sessions
    const { data: sessions, error: sessionsError } = await supabase
        .from('analysis_sessions')
        .select('*')
    
    if (sessionsError) console.error('Sessions error:', sessionsError)
    else console.log(`Found ${sessions?.length} analysis sessions`)
    
    if (sessions && sessions.length > 0) {
        console.log('Last session:', sessions[sessions.length - 1])
    }
}

check()
