"use client";

import { useState } from "react";

export default function EmotionAnalyzer() {
  const [npzFile, setNpzFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyzeEmotion = async () => {
    if (!npzFile) {
      alert("Please upload the .npz file first.");
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("You are not logged in!");
      return;
    }

    const formData = new FormData();
    formData.append("file", npzFile);

    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/analyze/emotion", {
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
      <h1 className="text-4xl font-bold mb-6 text-center">Emotion Analyzer</h1>

      <div className="space-y-4">
        {/* NPZ Upload */}
        <div>
          <label className="font-semibold">Upload EEG (.npz)*</label>
          <input
            type="file"
            accept=".npz"
            onChange={(e) => setNpzFile(e.target.files?.[0] || null)}
            className="mt-2 w-full"
          />
        </div>

        {/* Analyze Btn */}
        <button
          onClick={analyzeEmotion}
          disabled={loading}
          className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-rose-700 transition disabled:bg-gray-400"
        >
          {loading ? "Analyzing..." : "Analyze Emotion"}
        </button>
      </div>

      {/* RESULT */}
      {result && (
        <div className="mt-10 p-6 rounded-2xl shadow-xl bg-white border border-gray-100">
          <h2 className="text-3xl font-bold mb-5 text-center">🧠 Emotion Summary</h2>

          {/* TOP SUMMARY GRID */}
          <div className="grid grid-cols-2 gap-4 text-center mb-8">
            <div className="p-4 bg-blue-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Samples Analyzed</p>
              <p className="text-3xl font-bold text-blue-700">
                {result.summary.samples_analyzed}
              </p>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Dominant Emotion</p>
              <p className="text-3xl font-bold text-purple-700">
                {result.summary.dominant_emotion}
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Confidence</p>
              <p className="text-3xl font-bold text-green-700">
                {result.summary.dominant_confidence.toFixed(2)}%
              </p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-xl shadow-sm">
              <p className="text-lg font-semibold">Stress Ratio</p>
              <p className="text-3xl font-bold text-yellow-700">
                {(result.summary.stress_ratio * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* DISTRIBUTION */}
          <h3 className="text-xl font-semibold mb-3 text-gray-700">Emotion Distribution</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {Object.entries<number>(result.summary.distribution).map(([emo, count]) => (
              <div
                key={emo}
                className="p-3 bg-gray-50 rounded-lg border text-center shadow-sm"
              >
                <p className="font-semibold text-gray-600">{emo}</p>
                <p className="text-2xl font-bold">{count}</p>
              </div>
            ))}
          </div>

          {/* DISTRIBUTION PLOT */}
          {result.plot_path && (
            <div className="mt-5">
              <h3 className="text-xl font-semibold mb-3 text-gray-700">
                Emotion Distribution Plot
              </h3>
              <img
                src={`http://localhost:8000${result.plot_path}`}
                className="rounded-xl border shadow-md"
              />
            </div>
          )}

          {/* JSON Download */}
          {result.json_path && (
            <a
              href={`http://localhost:8000${result.json_path}`}
              target="_blank"
              className="mt-6 block text-center bg-rose-600 text-white py-2 rounded-xl font-semibold hover:bg-rose-700 transition"
            >
              ⬇ Download JSON Results
            </a>
          )}

          {/* SAMPLE PREVIEW AT BOTTOM */}
          <div className="mt-10">
            <h3 className="text-2xl font-bold mb-4 text-gray-700">🔍 Sample Predictions</h3>
            <p className="text-gray-500 mb-2">(Showing first 10 samples)</p>

            <div className="space-y-4">
              {result.per_sample_preview.map((s: any) => (
                <div
                  key={s.sample_id}
                  className="p-4 border rounded-xl shadow-sm bg-gray-50"
                >
                  <div className="flex justify-between">
                    <p className="font-semibold text-lg">ID: {s.sample_id}</p>
                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm ${
                        s.emotion === "Stress" ? "bg-red-600" : "bg-blue-600"
                      }`}
                    >
                      {s.emotion}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 text-sm">
                    <div>
                      <p className="font-semibold">Neutral:</p>
                      <p>{(s.probabilities.Neutral * 100).toFixed(2)}%</p>
                    </div>
                    <div>
                      <p className="font-semibold">Stress:</p>
                      <p>{(s.probabilities.Stress * 100).toFixed(2)}%</p>
                    </div>
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    Confidence: {(s.confidence * 100).toFixed(2)}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
