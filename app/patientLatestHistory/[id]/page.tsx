"use client"
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

export default function PatientLatestHistoryPage() {
    const params = useParams();
    const patientId = params.id as string;
    const [latest, setLatest] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (patientId) {
            fetchLatest();
        }
    }, [patientId]);

    const fetchLatest = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/fhir/latest/${encodeURIComponent(patientId)}`);
            const data = await res.json();
            setLatest(data.resources || []);
        } catch (err) {
            console.error('Error fetching latest data:', err);
        } finally {
            setLoading(false);
        }
    }; return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-4">
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
                <h1 className="text-3xl font-bold text-green-700 mb-6 text-center">
                    Patient Latest FHIR Data - {patientId}
                </h1>

                {loading ? (
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                        <p className="mt-2 text-gray-600">Loading latest data...</p>
                    </div>
                ) : latest.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500 text-lg">No latest FHIR data found for patient {patientId}</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <p className="text-gray-600 text-center mb-4">
                            Found {latest.length} latest FHIR resource(s) for patient {patientId}
                        </p>
                        {latest.map((resource, idx) => (
                            <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-6 shadow-sm">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="text-lg font-semibold text-green-600">
                                        Resource {idx + 1}: {(resource as any).resourceType || 'Unknown'}
                                    </h3>
                                    <span className="text-sm text-gray-500">
                                        ID: {(resource as any).id || 'N/A'}
                                    </span>
                                </div>
                                <div className="bg-white p-4 rounded border overflow-x-auto">
                                    <pre className="text-sm text-gray-800 whitespace-pre-wrap break-words">
                                        {JSON.stringify(resource, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-8 text-center">
                    <button
                        onClick={() => window.history.back()}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded font-medium"
                    >
                        Back
                    </button>
                </div>
            </div>
        </div>
    );
}
