import ButtonAccount from "@/components/ButtonAccount";
import ArchitectureList from "@/components/ArchitectureList";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Mock data - in production, fetch from API
const mockArchitectures = [
  {
    id: "1",
    name: "Microservices Architecture",
    description: "A scalable microservices setup with API gateway and multiple services",
    componentCount: 5,
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "Serverless Architecture",
    description: "Event-driven serverless architecture using AWS Lambda and API Gateway",
    componentCount: 8,
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "3",
    name: "Monolithic Architecture",
    description: "Traditional monolithic application with single database",
    componentCount: 3,
    updatedAt: new Date(Date.now() - 172800000),
  },
];

// This is a private page: It's protected by the layout.js component which ensures the user is authenticated.
// It's a server compoment which means you can fetch data (like the user profile) before the page is rendered.
// See https://shipfa.st/docs/tutorials/private-page
export default async function Dashboard() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-4xl font-bold text-white">Enterprise Architecture</h1>
            <Link
              href="/dashboard/architecture/new"
              className="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 flex items-center gap-2 font-semibold transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              New Architecture
            </Link>
          </div>
          <p className="text-gray-400 text-lg">
            Create and manage interactive enterprise architecture diagrams. Click on any architecture to view and edit it.
          </p>
        </div>
      </header>

      {/* Content */}
      <section className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-white mb-1">
            {mockArchitectures.length} architectures found
          </h2>
        </div>
        <ArchitectureList architectures={mockArchitectures} />
      </section>
    </main>
  );
}
