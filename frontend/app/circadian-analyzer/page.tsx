"use client";

import { useState } from "react";

export default function CircadianAnalyzer() {
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyzeCircadian = async () => {
    if (!csvFile) {
      alert("Please upload your CSV file.");
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("You are not logged in!");
      return;
    }

    const formData = new FormData();
    formData.append("file", csvFile);

    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/analyze/circadian", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      setResult(data.data);
    } catch (err) {
      console.error("Error:", err);
      alert("Could not connect to backend");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-6 text-center">Circadian Rhythm Analyzer</h1>

      <div className="space-y-4">

        {/* File Upload */}
        <div>
          <label className="font-semibold">Upload CSV*</label>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
            className="mt-2 w-full"
          />
        </div>

        {/* Analyze Button */}
        <button
          onClick={analyzeCircadian}
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-indigo-700 transition disabled:bg-gray-400"
        >
          {loading ? "Analyzing..." : "Analyze Circadian Rhythm"}
        </button>
      </div>

      {/* RESULTS */}
      {result && (
        <div className="mt-10 p-6 rounded-2xl shadow-xl bg-white border border-gray-100">
          <h2 className="text-3xl font-bold mb-5 text-center">🕒 Circadian Summary</h2>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4 text-center mb-8">

            <div className="p-4 bg-blue-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">MESOR</p>
              <p className="text-3xl font-bold text-blue-700">
                {result.mesor.toFixed(2)}
              </p>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Amplitude</p>
              <p className="text-3xl font-bold text-purple-700">
                {result.amplitude.toFixed(2)}
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Acrophase Shift (min)</p>
              <p className="text-3xl font-bold text-green-700">
                {result.acrophase_shift.toFixed(1)}
              </p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">RMSE</p>
              <p className="text-3xl font-bold text-yellow-700">
                {result.rmse.toFixed(3)}
              </p>
            </div>
          </div>

          {/* Chronotype */}
          <div className="mt-4 p-4 rounded-xl bg-gray-50 border text-center text-gray-700">
            <p className="font-semibold text-xl">Chronotype: {result.chronotype}</p>
          </div>

          {/* Circadian Plot */}
          {result.plot && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-3 text-gray-700">
                Circadian Fitted Curve
              </h3>
              <img
                src={`http://localhost:8000${result.plot}`}
                className="rounded-xl border shadow-md"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
