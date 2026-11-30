import { createClient } from "@/lib/supabase/server"

export default async function TestApplicationsPage() {
  const supabase = createClient()

  // Test the database connection by querying applications
  const { data: applications, error: dbError } = await supabase
    .from("developer_applications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10)

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Developer Applications</h1>

      {dbError ? (
        <div className="bg-red-100 p-4 rounded-md text-red-700">
          <p className="font-semibold">Error fetching applications:</p>
          <pre className="mt-2 bg-red-50 p-2 rounded overflow-x-auto text-sm">{JSON.stringify(dbError, null, 2)}</pre>
        </div>
      ) : (
        <div>
          <p className="mb-4">Found {applications?.length || 0} applications</p>

          {applications && applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Skills
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.full_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.experience_level}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex flex-wrap gap-1">
                          {app.skills &&
                            app.skills.slice(0, 3).map((skill, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {skill}
                              </span>
                            ))}
                          {app.skills && app.skills.length > 3 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                              +{app.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            app.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : app.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : app.status === "rejected"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-gray-50 p-8 text-center rounded-lg">
              <p className="text-gray-500">No applications found</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
