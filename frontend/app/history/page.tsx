"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../context/auth_context";

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [filterType, setFilterType] = useState<string>("all");
  const [latestOnly, setLatestOnly] = useState<boolean>(false);

  // FETCH USER HISTORY
  const fetchHistory = async () => {
    if (!user?.username) return;

    setLoading(true);

    const qs = new URLSearchParams();
    if (latestOnly) qs.append("latest", "true");
    if (filterType !== "all") qs.append("type", filterType);

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(
        `http://localhost:8000/history/${user.username}?${qs.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();

      if (data.status === "success") {
        if (latestOnly) setResults([data.latest]);
        else setResults(data.results);
      }
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading) fetchHistory();
  }, [authLoading, filterType, latestOnly]);


  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-6 text-center">History</h1>

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        
        {/* TYPE FILTER */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="p-3 border rounded-lg bg-white shadow-sm"
        >
          <option value="all">All Types</option>
          <option value="sleep">Sleep</option>
          <option value="emotion">Emotion</option>
          <option value="circadian">Circadian</option>
        </select>

        {/* LATEST ONLY */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={latestOnly}
            onChange={(e) => setLatestOnly(e.target.checked)}
          />
          Show latest only
        </label>

        <button
          onClick={fetchHistory}
          className="ml-auto px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700"
        >
          Refresh
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-center text-lg font-semibold text-gray-600">
          Loading history...
        </p>
      )}

      {/* EMPTY STATE */}
      {!loading && results.length === 0 && (
        <p className="text-center text-gray-500 text-lg mt-10">
          No results found for <strong>{user?.username}</strong>.
        </p>
      )}

      {/* RESULTS GRID */}
      <div className="space-y-6">
        {results.map((r: any, index) => (
          <div
            key={index}
            className="p-5 rounded-2xl shadow-md border bg-white hover:shadow-xl transition"
          >
            <div className="flex justify-between items-center">
              <p className="text-xl font-bold capitalize">{r.category}</p>
              <span className="text-gray-500 text-sm">
                {new Date(r.timestamp).toLocaleString()}
              </span>
            </div>

            <p className="mt-1 text-gray-600 break-all">{r.filename}</p>

            {/* PREVIEW SECTION */}
            <div className="mt-4">
              {r.path.endsWith(".png") && (
                <img
                  src={`http://localhost:8000${r.path}`}
                  className="rounded-xl shadow border max-h-64 object-contain"
                />
              )}

              {r.path.endsWith(".json") && (
                <a
                  href={`http://localhost:8000${r.path}`}
                  target="_blank"
                  className="text-indigo-600 underline"
                >
                  View JSON Results
                </a>
              )}

              {r.path.endsWith(".csv") && (
                <a
                  href={`http://localhost:8000${r.path}`}
                  target="_blank"
                  className="text-green-600 underline"
                >
                  Download CSV
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
