"use client"
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface FHIRResource {
    id: string;
    resource_type: string;
    patient_ref: string;
    code_system?: string;
    code?: string;
    code_display?: string;
    effective?: string;
    resource: any;
    created_at: string;
}

const getResourceIcon = (resourceType: string) => {
    switch (resourceType) {
        case 'Observation': return '📊';
        case 'Patient': return '👤';
        case 'Condition': return '🏥';
        case 'Medication': return '💊';
        case 'Procedure': return '🔬';
        case 'DiagnosticReport': return '📋';
        default: return '📄';
    }
};

const getResourceColor = (resourceType: string) => {
    switch (resourceType) {
        case 'Observation': return 'bg-blue-100 border-blue-300 text-blue-800';
        case 'Patient': return 'bg-green-100 border-green-300 text-green-800';
        case 'Condition': return 'bg-red-100 border-red-300 text-red-800';
        case 'Medication': return 'bg-purple-100 border-purple-300 text-purple-800';
        case 'Procedure': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
        case 'DiagnosticReport': return 'bg-indigo-100 border-indigo-300 text-indigo-800';
        default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
};

export default function PatientHistoryPage() {
    const params = useParams();
    const patientId = params.id as string;
    const [history, setHistory] = useState<FHIRResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedResource, setSelectedResource] = useState<FHIRResource | null>(null);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        if (patientId) {
            fetchHistory();
        }
    }, [patientId]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/fhir/history/${encodeURIComponent(patientId)}`);
            const data = await res.json();
            setHistory(data.resources || []);
        } catch (err) {
            console.error('Error fetching history:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredHistory = filter === 'all'
        ? history
        : history.filter(item => item.resource_type === filter);

    const resourceTypes = [...new Set(history.map(item => item.resource_type))];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-600 text-white p-3 rounded-full">
                                👤
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Patient History</h1>
                                <p className="text-gray-600">Patient ID: {patientId}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => window.history.back()}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            ← Back
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                        <p className="mt-4 text-gray-600 text-lg">Loading patient history...</p>
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">📋</div>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No History Found</h3>
                        <p className="text-gray-500">No FHIR resources found for patient {patientId}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Resource Summary</h3>
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                        <span className="font-medium text-blue-800">Total Resources</span>
                                        <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-sm font-bold">
                                            {history.length}
                                        </span>
                                    </div>
                                </div>

                                <h4 className="font-semibold text-gray-900 mb-3">Filter by Type</h4>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setFilter('all')}
                                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${filter === 'all' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                                            }`}
                                    >
                                        All Resources ({history.length})
                                    </button>
                                    {resourceTypes.map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setFilter(type)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${filter === type ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                                                }`}
                                        >
                                            <span className="flex items-center">
                                                <span className="mr-2">{getResourceIcon(type)}</span>
                                                {type}
                                            </span>
                                            <span className="text-sm font-medium">
                                                {history.filter(item => item.resource_type === type).length}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            <div className="space-y-6">
                                {filteredHistory.map((item, idx) => (
                                    <div key={idx} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`px-3 py-1 rounded-full border-2 font-medium ${getResourceColor(item.resource_type)}`}>
                                                        {getResourceIcon(item.resource_type)} {item.resource_type}
                                                    </div>
                                                    {item.code_display && (
                                                        <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                                            {item.code_display}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-500">
                                                        {new Date(item.created_at).toLocaleDateString()}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {new Date(item.created_at).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700">Resource ID</p>
                                                    <p className="text-sm text-gray-600">{item.id}</p>
                                                </div>
                                                {item.code && (
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">Code</p>
                                                        <p className="text-sm text-gray-600">{item.code}</p>
                                                    </div>
                                                )}
                                                {item.effective && (
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">Effective Date</p>
                                                        <p className="text-sm text-gray-600">
                                                            {new Date(item.effective).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                )}
                                                {item.code_system && (
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">Code System</p>
                                                        <p className="text-sm text-gray-600 truncate">{item.code_system}</p>
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => setSelectedResource(selectedResource?.id === item.id ? null : item)}
                                                className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                                            >
                                                {selectedResource?.id === item.id ? '▼ Hide Details' : '▶ View Full Resource'}
                                            </button>

                                            {selectedResource?.id === item.id && (
                                                <div className="mt-4 bg-gray-50 rounded-lg p-4">
                                                    <h4 className="font-medium text-gray-900 mb-2">Full FHIR Resource</h4>
                                                    <div className="bg-white p-4 rounded border overflow-x-auto max-h-96">
                                                        <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                                                            {JSON.stringify(item.resource, null, 2)}
                                                        </pre>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
