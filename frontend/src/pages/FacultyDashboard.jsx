import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Background3D from '../components/background/Background3D';
import { dsModules as staticModules } from '../data/modules';
import {
    Box, Layers, Link as LinkIcon, GitBranch, Share2, Search,
    AlertCircle, CheckCircle2, Network, Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { API } from '../api';
import axios from 'axios'; // Keep axios for non-API specific calls if any, or remove if unused (modules fetch uses it)

const iconMap = {
    'ds-intro': Box,
    'ds-stacks': Layers,
    'ds-linked': LinkIcon,
    'ds-trees': GitBranch,
    'ds-graphs': Share2,
    'ds-search': Search
};

const tailwindColorMap = {
    'ds-intro': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' },
    'ds-stacks': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
    'ds-linked': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
    'ds-trees': { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' },
    'ds-graphs': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    'ds-search': { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-600 dark:text-cyan-400' },
};

function ModuleCard({ module, isOpen, onToggle }) {
    const Icon = iconMap[module.id] || Box;
    const colors = tailwindColorMap[module.id] || tailwindColorMap['ds-intro'];

    return (
        <div
            className="glass-panel rounded-2xl p-6 cursor-pointer group hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-200 mb-6 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-white/60 dark:border-slate-800"
            onClick={onToggle}
        >
            <div className="flex items-start justify-between mb-2">
                <div className={`p-3 rounded-xl ${colors.bg} ${colors.text}`}>
                    <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded uppercase">
                    {(module.title || '').split('.')[0]}
                </span>
            </div>

            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {(module.title || '').split('. ')[1] || module.title}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {module.longDescription}
            </p>

            <div className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                    <div className="border-t border-slate-200/60 dark:border-slate-700 mt-4 pt-4">
                        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-3 flex items-center gap-2">
                            <AlertCircle className="w-3 h-3" /> Prerequisites
                        </h4>

                        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 mb-4">
                            {module.prerequisites && module.prerequisites.slice(0, 3).map(p => (
                                <li key={p.id} className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                                    {p.title}
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-col sm:flex-row gap-3 mt-4">
                            <Link
                                to={`/expand?module=${module.id}`}
                                onClick={e => e.stopPropagation()}
                                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm"
                            >
                                <Network className="w-4 h-4 mr-2" /> View Graph
                            </Link>

                            <Link
                                to={`/quiz?topic=${module.title}`}
                                onClick={e => e.stopPropagation()}
                                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                            >
                                Start Quiz
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function FacultyDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [openModuleId, setOpenModuleId] = useState(null);
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);

    // ✅ Neo4j graph stats (ADDED)
    const [graphStats, setGraphStats] = useState(null);

    const [students, setStudents] = useState([]);
    const [fetchError, setFetchError] = useState(null);

    // Get logged-in faculty from localStorage
    const faculty = JSON.parse(localStorage.getItem("user")) || {};
    const facultySubject = (faculty.subject || "").trim();

    // Existing modules fetch (UNCHANGED)
    useEffect(() => {
        axios.get('/api/modules')
            .then(res => {
                if (res.data && res.data.length > 0) {
                    setModules(res.data);
                } else {
                    setModules(staticModules);
                }
                setLoading(false);
            })
            .catch(err => {
                console.warn("Backend not reachable, using static data", err);
                setModules(staticModules);
                setLoading(false);
            });
    }, []);

    // ✅ FETCH STUDENTS BY FACULTY SUBJECT
    useEffect(() => {
        const fetchStudents = async () => {
            setLoading(true);
            setFetchError(null);
            try {
                let res;
                if (facultySubject) {
                    console.log("Fetching students for subject:", facultySubject);
                    res = await API.get(`/faculty/students?subject=${encodeURIComponent(facultySubject)}`);
                } else {
                    console.log("Faculty subject not found, fetching all students");
                    res = await API.get('/students');
                }

                console.log("Students API response:", res.data);

                if (Array.isArray(res.data)) {
                    setStudents(res.data);
                } else {
                    console.error("API did not return an array:", res.data);
                    setFetchError("Invalid data format received from server.");
                    setStudents([]);
                }
            } catch (err) {
                console.error('Error fetching students:', err);
                const errorMsg = err.response?.data?.msg || err.response?.data?.error || "Failed to connect to the server.";
                setFetchError(`Backend Error: ${errorMsg}`);

                // Fallback attempt to get all students if subject filter failed
                if (facultySubject) {
                    try {
                        const fallbackRes = await API.get('/students');
                        if (Array.isArray(fallbackRes.data)) {
                            console.log("Fallback - All students:", fallbackRes.data);
                            setStudents(fallbackRes.data);
                        }
                    } catch (e) {
                        console.error('Fallback fetch also failed', e);
                    }
                }
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, [facultySubject]);

    // ✅ Neo4j progress fetch (ADDED)
    useEffect(() => {
        axios.get('http://localhost:5000/api/neo4j/progress?studentId=S101&courseId=C301')
            .then(res => setGraphStats(res.data))
            .catch(err => console.error('Neo4j error:', err));
    }, []);

    const toggleModule = (id) => {
        setOpenModuleId(openModuleId === id ? null : id);
    };

    const leftModules = modules.filter((_, i) => i % 2 === 0);
    const rightModules = modules.filter((_, i) => i % 2 !== 0);

    return (
        <div className="min-h-screen font-sans bg-slate-50 dark:bg-slate-950">
            <Background3D variant="default" />
            <Navbar type="dashboard" onSidebarToggle={() => setSidebarOpen(true)} />

            <div className="flex pt-16 min-h-screen">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                <main className="flex-1 md:ml-64 p-6 md:p-10 max-w-7xl mx-auto w-full relative z-10">
                    <div className="mb-10">
                        <h1 className="text-3xl font-bold mb-2">Data Structures</h1>
                        <p className="text-slate-500">Master the building blocks of efficient software.</p>
                    </div>

                    {/* ✅ Neo4j Progress UI (ADDED) */}
                    {graphStats && (
                        <div className="mb-10 p-6 rounded-xl bg-white dark:bg-slate-900 border">
                            <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
                                <Network className="w-5 h-5 text-blue-600" />
                                Learning Progress (Neo4j)
                            </h2>
                            <p className="text-slate-600">
                                Completed {graphStats.completedTopics} of {graphStats.totalTopics} topics
                            </p>
                            <p className="text-lg font-semibold text-blue-600 mt-1">
                                Graph Score: {graphStats.graphScore}%
                            </p>
                        </div>
                    )}

                    {/* ✅ STUDENTS LIST SECTION (NEW) */}
                    <div className="mb-10 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                            <Users className="w-5 h-5 text-green-600" />
                            Enrolled Students ({students.length})
                        </h2>
                        {facultySubject && (
                            <div className="mb-4 text-sm text-slate-500 bg-slate-100 dark:bg-slate-800 p-2 rounded inline-block">
                                Filtering by Subject: <strong>{facultySubject}</strong>
                            </div>
                        )}

                        {fetchError && (
                            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                                {fetchError}
                            </div>
                        )}

                        {students.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-slate-700">
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Student Name</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Email</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Course / Subject</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student, index) => (
                                            <tr key={student.id || index} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                                                    {student.name || student.fullName || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                                                    {student.email || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                                                    <span className="inline-block bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-semibold">
                                                        {student.course || student.subject || 'Data Structures'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${student.status === 'active' || !student.status
                                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                                        }`}>
                                                        {student.status || 'Active'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>No students enrolled yet</p>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <div className="text-center py-20">Loading modules...</div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                            <div>
                                {leftModules.map(m => (
                                    <ModuleCard
                                        key={m.id}
                                        module={m}
                                        isOpen={openModuleId === m.id}
                                        onToggle={() => toggleModule(m.id)}
                                    />
                                ))}
                            </div>
                            <div>
                                {rightModules.map(m => (
                                    <ModuleCard
                                        key={m.id}
                                        module={m}
                                        isOpen={openModuleId === m.id}
                                        onToggle={() => toggleModule(m.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
