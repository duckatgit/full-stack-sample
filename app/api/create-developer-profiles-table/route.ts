import { NextResponse } from "next/server"

export async function POST() {
  try {
    // Get Supabase credentials from environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase credentials")
      return NextResponse.json(
        {
          success: false,
          error: "Missing Supabase credentials",
        },
        { status: 500 },
      )
    }

    // Import Supabase client
    const { createClient } = await import("@supabase/supabase-js")

    // Create admin client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // SQL to create the developer_profiles table
    const sql = `
      -- Create extension if it doesn't exist
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      
      -- Create the developer_profiles table if it doesn't exist
      CREATE TABLE IF NOT EXISTS public.developer_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        full_name TEXT,
        tagline TEXT,
        bio TEXT,
        skills JSONB DEFAULT '[]'::jsonb,
        vibe_coding_tools JSONB DEFAULT '[]'::jsonb,
        experience_level TEXT,
        github_username TEXT,
        portfolio_url TEXT,
        availability TEXT,
        task_categories JSONB DEFAULT '[]'::jsonb,
        hourly_rate NUMERIC DEFAULT 0,
        avatar_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        UNIQUE(user_id)
      );
      
      -- Add RLS policies if they don't exist
      DO $$
      BEGIN
        -- Enable RLS
        ALTER TABLE public.developer_profiles ENABLE ROW LEVEL SECURITY;
        
        -- Create policies if they don't exist
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'developer_profiles' 
          AND policyname = 'Allow users to read all profiles'
        ) THEN
          CREATE POLICY "Allow users to read all profiles"
            ON public.developer_profiles
            FOR SELECT
            TO authenticated
            USING (true);
        END IF;
        
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'developer_profiles' 
          AND policyname = 'Allow users to update their own profile'
        ) THEN
          CREATE POLICY "Allow users to update their own profile"
            ON public.developer_profiles
            FOR UPDATE
            TO authenticated
            USING (auth.uid() = user_id);
        END IF;
        
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'developer_profiles' 
          AND policyname = 'Allow users to insert their own profile'
        ) THEN
          CREATE POLICY "Allow users to insert their own profile"
            ON public.developer_profiles
            FOR INSERT
            TO authenticated
            WITH CHECK (auth.uid() = user_id);
        END IF;
      END
      $$;
      
      -- Grant privileges
      GRANT ALL ON public.developer_profiles TO service_role;
      GRANT SELECT, INSERT, UPDATE ON public.developer_profiles TO authenticated;
    `

    // Execute the SQL
    const { error } = await supabase.rpc("exec_sql", { sql })

    if (error) {
      console.error("Error creating table:", error)
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Developer profiles table created successfully",
    })
  } catch (error) {
    console.error("Error in create-developer-profiles-table API:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
