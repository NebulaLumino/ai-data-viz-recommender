"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    datasetType: "",
    variables: "",
    sampleSize: "",
    story: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.datasetType) {
      setError("Please enter the dataset type.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">📊</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
              Data Visualization Recommender
            </h1>
          </div>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            Get AI-powered chart type recommendations, color schemes, and tool suggestions for scientific data.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Dataset Type *</label>
            <select
              name="datasetType"
              value={form.datasetType}
              onChange={handleChange}
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition"
            >
              <option value="">Select dataset type...</option>
              {["Continuous/Scalar", "Categorical/Count Data", "Time Series", "Spatial/Geographic", "Network/Graph", "Multi-dimensional", "Survival/Time-to-Event", "Genomic/Bioinformatic"].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Variables</label>
              <input
                name="variables"
                value={form.variables}
                onChange={handleChange}
                placeholder="e.g., Temperature (°C), Growth rate, Gene expression fold-change"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Sample Size</label>
              <input
                name="sampleSize"
                value={form.sampleSize}
                onChange={handleChange}
                placeholder="e.g., n=500, 3 biological replicates"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Story to Tell</label>
            <textarea
              name="story"
              value={form.story}
              onChange={handleChange}
              rows={3}
              placeholder="What relationship or insight do you want the visualization to communicate?"
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition resize-none"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-amber-900/30 text-sm"
          >
            {loading ? "Analyzing Data..." : "Get Visualization Recommendations"}
          </button>
        </form>

        {result && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-amber-300">Visualization Recommendations</h2>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-gray-400 hover:text-amber-300 transition"
              >
                📋 Copy
              </button>
            </div>
            <div>
              {result.split("\n").map((line, i) => {
                const trimmed = line.trim();
                if (trimmed.startsWith("## ")) {
                  return <h2 key={i} className="text-base font-bold text-amber-200 mt-5 mb-2">{trimmed.replace("## ", "")}</h2>;
                }
                if (trimmed === "") return <br key={i} />;
                return <p key={i} className="text-gray-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
