import { createClient } from "@/lib/supabase/server"

export default async function TestSupabasePage() {
  const supabase = createClient()

  // Test the connection by getting the current user
  const { data, error } = await supabase.auth.getSession()

  // Test the database connection by querying a table
  const { data: applications, error: dbError } = await supabase.from("developer_applications").select("*").limit(5)

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Supabase Connection Test</h1>

      <div className="bg-gray-100 p-4 rounded-md mb-6">
        <h2 className="text-lg font-semibold mb-2">Auth Connection:</h2>
        {error ? (
          <div className="text-red-500">
            <p>Error connecting to Supabase Auth:</p>
            <pre className="bg-gray-200 p-2 rounded mt-2 overflow-x-auto">{JSON.stringify(error, null, 2)}</pre>
          </div>
        ) : (
          <div className="text-green-500">
            <p>Successfully connected to Supabase Auth</p>
            <p className="text-gray-700 mt-2">User is {data.session ? "logged in" : "not logged in"}</p>
          </div>
        )}
      </div>

      <div className="bg-gray-100 p-4 rounded-md">
        <h2 className="text-lg font-semibold mb-2">Database Connection:</h2>
        {dbError ? (
          <div className="text-red-500">
            <p>Error connecting to Supabase Database:</p>
            <pre className="bg-gray-200 p-2 rounded mt-2 overflow-x-auto">{JSON.stringify(dbError, null, 2)}</pre>
          </div>
        ) : (
          <div className="text-green-500">
            <p>Successfully connected to Supabase Database</p>
            <div className="mt-4">
              <h3 className="text-gray-700 font-medium mb-2">Recent Applications:</h3>
              {applications && applications.length > 0 ? (
                <ul className="list-disc pl-5">
                  {applications.map((app) => (
                    <li key={app.id} className="text-gray-700">
                      {app.full_name} ({app.email}) - {app.status}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-700">No applications found</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
