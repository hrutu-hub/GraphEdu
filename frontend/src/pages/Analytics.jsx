import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Background3D from '../components/background/Background3D';
import {
    GitBranch, Network, CheckCircle2, Layers,
    ArrowLeft, TrendingUp, Award, Clock,
    Target, Zap, Box
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Analytics() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [detailedProgress, setDetailedProgress] = useState([]);
    const [graphStats, setGraphStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user._id;

        if (studentId) {
            // Fetch Graph Stats
            axios.get(`http://localhost:5000/api/course/ds-course/score/${studentId}`)
                .then(res => setGraphStats(res.data))
                .catch(err => console.error('Graph stats error:', err));

            // Fetch Detailed Progress
            axios.get(`http://localhost:5000/api/student/${studentId}/detailed-progress`)
                .then(res => {
                    setDetailedProgress(res.data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error('Detailed progress error:', err);
                    setLoading(false);
                });
        } else {
            setLoading(false);
        }
    }, []);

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
                    <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
                                <TrendingUp className="w-8 h-8 text-blue-600" />
                                Progress Analytics
                            </h1>
                            <p className="text-slate-500 mt-1 font-medium">Detailed breakdown of your learning journey & concept mastery.</p>
                        </div>
                        <div className="flex gap-2">
                            <Link
                                to="/expand?view=galaxy"
                                className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-all"
                            >
                                <Network className="w-4 h-4" />
                                Dynamic Graph
                            </Link>
                            <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm text-sm font-bold flex items-center gap-2">
                                <Award className="w-4 h-4 text-orange-500" />
                                <span className="text-slate-400">Level:</span>
                                <span className="text-slate-800 dark:text-white">Intermediate</span>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-10">
                            {/* Top Stats Cluster */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="glass-panel p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 border border-white/60 dark:border-slate-800 backdrop-blur-md">
                                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl w-fit mb-4">
                                        <Target className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="text-2xl font-black text-slate-800 dark:text-white">{graphStats?.graphScore || 0}%</div>
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Mastery Score</div>
                                </div>

                                <div className="glass-panel p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 border border-white/60 dark:border-slate-800 backdrop-blur-md">
                                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl w-fit mb-4">
                                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <div className="text-2xl font-black text-slate-800 dark:text-white">{graphStats?.completedTopics || 0} / {graphStats?.totalTopics || 0}</div>
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Units Mastered</div>
                                </div>

                                <div className="glass-panel p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 border border-white/60 dark:border-slate-800 backdrop-blur-md">
                                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-2xl w-fit mb-4">
                                        <Zap className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="text-2xl font-black text-slate-800 dark:text-white">85%</div>
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Learning Velocity</div>
                                </div>

                                <div className="glass-panel p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 border border-white/60 dark:border-slate-800 backdrop-blur-md">
                                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-2xl w-fit mb-4">
                                        <Clock className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <div className="text-2xl font-black text-slate-800 dark:text-white">12.5h</div>
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Time Invested</div>
                                </div>
                            </div>


                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
