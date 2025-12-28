-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_plan ON users(plan);

-- Create analysis sessions table
CREATE TABLE IF NOT EXISTS analysis_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    relationship_type VARCHAR(50) NOT NULL,
    intimacy_level VARCHAR(20) NOT NULL,
    analysis_result JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analysis_sessions_user_id ON analysis_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_sessions_created_at ON analysis_sessions(created_at DESC);

-- Create generated responses table
CREATE TABLE IF NOT EXISTS generated_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    style_type VARCHAR(50) NOT NULL,
    is_favorited BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_responses_session_id ON generated_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_generated_responses_user_id ON generated_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_responses_favorited ON generated_responses(is_favorited);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_responses ENABLE ROW LEVEL SECURITY;

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON users TO anon;
GRANT SELECT ON analysis_sessions TO anon;
GRANT SELECT ON generated_responses TO anon;

GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON analysis_sessions TO authenticated;
GRANT ALL PRIVILEGES ON generated_responses TO authenticated;

-- Policies (Simplified for initial dev, refine later)
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- For analysis sessions, assuming users are authenticated via Supabase Auth
-- Note: The PRD has a custom 'users' table, but Supabase uses 'auth.users'. 
-- We might need to link them or just use auth.users. 
-- For now, following the PRD schema but we need to handle the user creation logic.
-- Ideally, we should use a trigger to create a profile in 'public.users' when a user signs up.
