"use client"
import React from "react";
import Image from "next/image";
import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [patientId, setPatientId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/fhir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, patientId }),
    });
    const data = await res.json();
    alert(data.message || "Resources processed successfully");
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-blue-700 mb-6 text-center">FHIR Resource Generator</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label htmlFor="patientId" className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
            <input
              id="patientId"
              type="text"
              value={patientId}
              onChange={e => setPatientId(e.target.value)}
              placeholder="Enter Patient ID"
              className="w-full border border-gray-300 px-3 py-2  text-black rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              disabled={loading}
              required
            />
          </div>
          <div>
            <label htmlFor="clinicalNote" className="block text-sm font-medium text-gray-700 mb-1">Clinical Note</label>
            <textarea
              id="clinicalNote"
              rows={5}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type in natural language..."
              className="w-full border border-gray-300 px-3 py-2 text-black rounded focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              disabled={loading}
              required
            />
          </div>
          <button
            type="submit"
            className={`w-full bg-blue-600 text-white font-semibold py-2 rounded transition-colors duration-200 ${loading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-blue-700'}`}
            disabled={loading}
          >
            {loading ? "Loading..." : "Send to API"}
          </button>
        </form>
      </div>
    </div>
  );
}
