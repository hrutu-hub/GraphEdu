import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Background3D from '../components/background/Background3D';
import { dsModules as staticModules } from '../data/modules';
import {
    Box, Layers, Link as LinkIcon, GitBranch, Share2, Search,
    AlertCircle, CheckCircle2, Network, Code, FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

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

                        <div className="flex flex-col sm:flex-row gap-3 mt-3">
                            <Link
                                to={`/descriptive-test?module=${module.id}`}
                                onClick={e => e.stopPropagation()}
                                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
                            >
                                <FileText className="w-4 h-4 mr-2" /> Take Descriptive Test
                            </Link>

                            <Link
                                to={`/coding-test?module=${module.id}`}
                                onClick={e => e.stopPropagation()}
                                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
                            >
                                <Code className="w-4 h-4 mr-2" /> Take Coding Test
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [openModuleId, setOpenModuleId] = useState(null);
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);

    // ✅ Neo4j graph stats (ADDED)
    const [graphStats, setGraphStats] = useState(null);

    const [students, setStudents] = useState([]);

    const [detailedProgress, setDetailedProgress] = useState([]);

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

    // Fetch detailed progress (NEW)
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user._id;

        if (studentId) {
            axios.get(`http://localhost:5000/api/student/${studentId}/detailed-progress`)
                .then(res => setDetailedProgress(res.data))
                .catch(err => console.error('Detailed progress error:', err));
        }
    }, []);

    // Existing students fetch (UNCHANGED)
    useEffect(() => {
        axios.get('http://localhost:5000/api/students')
            .then(res => setStudents(res.data))
            .catch(err => console.error('Backend error:', err));
    }, []);

    // ✅ Neo4j progress fetch (UPDATED)
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user._id;

        if (studentId) {
            axios.get(`http://localhost:5000/api/course/ds-course/score/${studentId}`)
                .then(res => setGraphStats(res.data))
                .catch(err => console.error('Neo4j error:', err));
        }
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
                <Sidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    graphScore={graphStats?.graphScore}
                />

                <main className="flex-1 md:ml-64 p-6 md:p-10 max-w-7xl mx-auto w-full relative z-10">
                    <div className="mb-10">
                        <h1 className="text-3xl font-bold mb-2">Data Structures</h1>
                        <p className="text-slate-500">Master the building blocks of efficient software.</p>
                    </div>

                    {/* ✅ Enhanced Progress & Analytics Section */}
                    {graphStats && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                            {/* 1. Knowledge Graph Summary */}
                            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                    <Network className="w-20 h-20 text-blue-600" />
                                </div>
                                <h2 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Mastery</h2>
                                <div className="space-y-4 relative z-10">
                                    <div className="flex items-end gap-2">
                                        <span className="text-5xl font-black text-blue-600 dark:text-blue-400 leading-none">{graphStats.graphScore}%</span>
                                        <span className="text-[10px] text-slate-500 font-bold uppercase mb-1.5 tracking-wider">Concept Success</span>
                                    </div>
                                    <p className="text-slate-600 dark:text-slate-400 text-xs font-medium leading-relaxed max-w-[200px]">
                                        Your learning path adapts in real-time based on test outcomes.
                                    </p>
                                    <Link
                                        to="/expand?view=galaxy"
                                        className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 mt-2"
                                    >
                                        <Share2 className="w-4 h-4" /> Open Dynamic Graph
                                    </Link>
                                </div>
                            </div>

                            {/* 2. Subject-wise Breakdown (New Pie Chart) */}
                            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                                <h2 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Subject Analytics</h2>
                                <div className="flex items-center gap-6">
                                    {/* SVG Pie Chart */}
                                    <div className="relative w-24 h-24">
                                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                            {/* Incomplete Segment */}
                                            <circle cx="18" cy="18" r="16" fill="transparent" stroke="#f1f5f9" strokeWidth="3" className="dark:stroke-slate-800" />
                                            {/* Completed Segment */}
                                            <circle
                                                cx="18" cy="18" r="16" fill="transparent"
                                                stroke="#10b981" strokeWidth="3"
                                                strokeDasharray={`${(graphStats.completedTopics / graphStats.totalTopics) * 100} 100`}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-lg font-black text-slate-800 dark:text-white leading-none">
                                                {Math.round((graphStats.completedTopics / graphStats.totalTopics) * 100)}%
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 flex-1">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">Mastered</span>
                                            </div>
                                            <span className="text-[11px] font-black">{graphStats.completedTopics}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">Remaining</span>
                                            </div>
                                            <span className="text-[11px] font-black">{graphStats.totalTopics - graphStats.completedTopics}</span>
                                        </div>
                                        <div className="h-px bg-slate-100 dark:bg-slate-800 my-2"></div>
                                        <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">Top Performer: Linear DS</div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. Performance Metrics */}
                            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                                <div>
                                    <h2 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Topic Velocity</h2>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center text-[11px] font-bold text-slate-500 uppercase mb-1">
                                            <span>Learning Speed</span>
                                            <span className="text-blue-600">85% Optimal</span>
                                        </div>
                                        <div className="flex gap-1.5 h-1.5">
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => (
                                                <div key={v} className={`flex-1 rounded-full ${v < 9 ? 'bg-gradient-to-t from-blue-600 to-blue-400' : 'bg-slate-100 dark:bg-slate-800'}`}></div>
                                            ))}
                                        </div>
                                        <p className="text-[10px] text-slate-400 leading-relaxed italic">
                                            "You are learning faster than 80% of your peers. Keep the momentum!"
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}



                    <div className="mb-10">
                        <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                            <Layers className="w-5 h-5 text-blue-600" />
                            Explore Modules
                        </h2>
                        <p className="text-sm text-slate-500">Dive into specific data structures and start learning.</p>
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

