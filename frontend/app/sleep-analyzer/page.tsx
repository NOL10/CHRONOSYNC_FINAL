"use client";

import { useState } from "react";

export default function SleepAnalyzer() {
  const [psgFile, setPsgFile] = useState<File | null>(null);
  const [hypnoFile, setHypnoFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyzeSleep = async () => {
    if (!psgFile) {
      alert("Please upload the PSG (EDF) file first.");
      return;
    }
  const token = localStorage.getItem("access_token");
  if (!token) {
    alert("You are not logged in!");
    return;
  }
    const formData = new FormData();
    formData.append("file", psgFile);
    if (hypnoFile) formData.append("hypno_file", hypnoFile);

    setLoading(true);

  try {
    const response = await fetch("http://localhost:8000/analyze/sleep", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        // DO NOT ADD Content-Type here for FormData 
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
      <h1 className="text-4xl font-bold mb-6 text-center">Sleep Analyzer</h1>

      <div className="space-y-4">

        {/* PSG File Upload */}
        <div>
          <label className="font-semibold">Upload PSG (EDF file)*</label>
          <input
            type="file"
            accept=".edf"
            onChange={(e) => setPsgFile(e.target.files?.[0] || null)}
            className="mt-2 w-full"
          />
        </div>

        {/* Optional Hypnogram */}
        <div>
          <label className="font-semibold">Upload Hypnogram (optional)</label>
          <input
            type="file"
            onChange={(e) => setHypnoFile(e.target.files?.[0] || null)}
            className="mt-2 w-full"
          />
        </div>

        {/* Analyze Button */}
        <button
          onClick={analyzeSleep}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {loading ? "Analyzing..." : "Analyze Sleep"}
        </button>
      </div>

      {/* Result */}
      
      {result && (
  <div className="mt-10 p-6 rounded-2xl shadow-xl bg-white border border-gray-100">
    <h2 className="text-3xl font-bold mb-5 text-center">
      🌙 Sleep Summary
    </h2>

    {/* MAIN HIGHLIGHTS */}
    <div className="grid grid-cols-2 gap-4 text-center mb-8">
      <div className="p-4 bg-blue-50 rounded-xl shadow-sm">
        <p className="text-lg font-semibold">Sleep Efficiency</p>
        <p className="text-3xl font-bold text-blue-700">
          {result["sleep_efficiency_%"]}%
        </p>
      </div>

      <div className="p-4 bg-purple-50 rounded-xl shadow-sm">
        <p className="text-lg font-semibold">Total Sleep</p>
        <p className="text-3xl font-bold text-purple-700">
          {result.total_sleep_minutes} min
        </p>
      </div>
    </div>

    {/* STAGE PERCENT CARDS */}
    <h3 className="text-xl font-semibold mb-3 text-gray-700">Sleep Stages</h3>
    <div className="grid grid-cols-3 gap-3">
      {Object.entries(result.stage_percentages).map(([stage, percent]) => (
        <div
          key={stage as string}
          className="p-3 bg-gray-50 rounded-lg border text-center shadow-sm"
        >
          <p className="font-semibold text-gray-600">{stage as string}</p>
          <p className="text-2xl font-bold">{percent as string}%</p>
        </div>
      ))}
    </div>

    {/* HYPNOGRAM */}
    {result.hypnogram_image && (
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-3 text-gray-700">
          Hypnogram
        </h3>
        <img
          src={`http://localhost:8000${result.hypnogram_image}`}
          className="rounded-xl border shadow-md"
        />
      </div>
    )}

    {/* CSV DOWNLOAD */}
    {result.per_epoch_csv && (
      <a
        href={`http://localhost:8000${result.per_epoch_csv}`}
        target="_blank"
        className="mt-6 block text-center bg-blue-600 text-white py-2 rounded-xl font-semibold hover:bg-blue-700 transition"
      >
        ⬇ Download Detailed CSV
      </a>
    )}
  </div>
)}

</div>
  );
}
