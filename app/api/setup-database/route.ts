import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // First, ensure the execute_sql function exists
    const createExecuteSqlFunction = `
      -- Create a function to execute arbitrary SQL
      CREATE OR REPLACE FUNCTION execute_sql(sql text)
      RETURNS void AS $$
      BEGIN
        EXECUTE sql;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `

    // Try to create the function directly
    await supabase.rpc("execute_sql", { sql: createExecuteSqlFunction }).catch(() => {
      // If it fails, the function might not exist yet, so we execute it directly
      // This is expected to work on the first run
      return supabase.sql(createExecuteSqlFunction)
    })

    // Now set up the projects table
    const setupProjectsTable = `
      -- Create projects table if it doesn't exist
      CREATE TABLE IF NOT EXISTS projects (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name TEXT NOT NULL,
        description TEXT,
        project_type TEXT NOT NULL,
        repository_url TEXT,
        stack TEXT[] DEFAULT '{}',
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
        owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Create index for faster queries
      CREATE INDEX IF NOT EXISTS projects_owner_id_idx ON projects(owner_id);
      CREATE INDEX IF NOT EXISTS projects_status_idx ON projects(status);

      -- Set up Row Level Security (RLS)
      ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

      -- Create policies
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'projects' AND policyname = 'Users can view their own projects'
        ) THEN
          CREATE POLICY "Users can view their own projects"
            ON public.projects FOR SELECT
            USING (auth.uid() = owner_id);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'projects' AND policyname = 'Users can insert their own projects'
        ) THEN
          CREATE POLICY "Users can insert their own projects"
            ON public.projects FOR INSERT
            WITH CHECK (auth.uid() = owner_id);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'projects' AND policyname = 'Users can update their own projects'
        ) THEN
          CREATE POLICY "Users can update their own projects"
            ON public.projects FOR UPDATE
            USING (auth.uid() = owner_id);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'projects' AND policyname = 'Users can delete their own projects'
        ) THEN
          CREATE POLICY "Users can delete their own projects"
            ON public.projects FOR DELETE
            USING (auth.uid() = owner_id);
        END IF;
      END
      $$;

      -- Create function to update updated_at column
      CREATE OR REPLACE FUNCTION update_projects_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      -- Create trigger to update updated_at column if it doesn't exist
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger 
          WHERE tgname = 'update_projects_updated_at'
        ) THEN
          CREATE TRIGGER update_projects_updated_at
          BEFORE UPDATE ON public.projects
          FOR EACH ROW
          EXECUTE FUNCTION update_projects_updated_at();
        END IF;
      END
      $$;
    `

    // Set up the tasks table
    const setupTasksTable = `
      -- Create tasks table if it doesn't exist
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title TEXT NOT NULL,
        description TEXT,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
        priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
        owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
        estimated_hours NUMERIC(10, 2),
        estimated_cost NUMERIC(10, 2),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        due_date TIMESTAMP WITH TIME ZONE
      );

      -- Create indexes for faster queries
      CREATE INDEX IF NOT EXISTS tasks_owner_id_idx ON tasks(owner_id);
      CREATE INDEX IF NOT EXISTS tasks_project_id_idx ON tasks(project_id);
      CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks(status);
      CREATE INDEX IF NOT EXISTS tasks_assigned_to_idx ON tasks(assigned_to);

      -- Set up Row Level Security (RLS)
      ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

      -- Create policies
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'tasks' AND policyname = 'Users can view their own tasks'
        ) THEN
          CREATE POLICY "Users can view their own tasks"
            ON public.tasks FOR SELECT
            USING (auth.uid() = owner_id OR auth.uid() = assigned_to);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'tasks' AND policyname = 'Users can insert their own tasks'
        ) THEN
          CREATE POLICY "Users can insert their own tasks"
            ON public.tasks FOR INSERT
            WITH CHECK (auth.uid() = owner_id);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'tasks' AND policyname = 'Users can update their own tasks'
        ) THEN
          CREATE POLICY "Users can update their own tasks"
            ON public.tasks FOR UPDATE
            USING (auth.uid() = owner_id OR auth.uid() = assigned_to);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies 
          WHERE tablename = 'tasks' AND policyname = 'Users can delete their own tasks'
        ) THEN
          CREATE POLICY "Users can delete their own tasks"
            ON public.tasks FOR DELETE
            USING (auth.uid() = owner_id);
        END IF;
      END
      $$;

      -- Create function to update updated_at column
      CREATE OR REPLACE FUNCTION update_tasks_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      -- Create trigger to update updated_at column if it doesn't exist
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger 
          WHERE tgname = 'update_tasks_updated_at'
        ) THEN
          CREATE TRIGGER update_tasks_updated_at
          BEFORE UPDATE ON public.tasks
          FOR EACH ROW
          EXECUTE FUNCTION update_tasks_updated_at();
        END IF;
      END
      $$;
    `

    // Execute the SQL to set up the tables
    await supabase.rpc("execute_sql", { sql: setupProjectsTable })
    await supabase.rpc("execute_sql", { sql: setupTasksTable })

    return NextResponse.json({ success: true, message: "Database setup completed successfully" })
  } catch (error) {
    console.error("Error in setup-database route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
