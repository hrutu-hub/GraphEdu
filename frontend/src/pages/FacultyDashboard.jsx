import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Background3D from '../components/background/Background3D';
import { dsModules as staticModules } from '../data/modules';
import {
    Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { API } from '../api';
import axios from 'axios';
import { questionPool } from '../data/questions';
import { descriptiveQuestions } from '../data/descriptiveQuestions';
import {
    Plus, Edit3, Trash2, Code as CodeIcon, FileText, List as ListIcon,
    ChevronRight, X, Eye, BarChart3, TrendingUp, BookOpen, AlertCircle,
    CheckCircle2, Clock
} from 'lucide-react';



export default function FacultyDashboard() {
    const [loading, setLoading] = useState(true);

    const [students, setStudents] = useState([]);
    const [fetchError, setFetchError] = useState(null);

    // Question Bank State
    const [activeTab, setActiveTab] = useState('mcq');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newQuestion, setNewQuestion] = useState({
        text: '',
        type: 'mcq',
        options: ['', '', '', ''],
        correct: '',
        minWords: 20
    });

    // Student Progress Details State
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    // Enhanced Student Mock Data Injection
    const enhancedStudents = students.map(s => ({
        ...s,
        progress: Math.floor(Math.random() * 60) + 20, // 20-80% progress
        lastAttempt: '2 days ago',
        quizHistory: [
            { id: 101, topic: 'Introduction', score: 8, total: 10, date: '2024-02-01' },
            { id: 102, topic: 'Stacks & Queues', score: 6, total: 10, date: '2024-02-05' }
        ],
        aiPlan: [
            { step: 'Review Doubly Linked List nodes', source: 'Linked Lists module', status: 'pending' },
            { step: 'Practice Stack implementation in C', source: 'Stacks & Queues', status: 'completed' },
            { step: 'Complete Graph Traversal quiz', source: 'Graphs module', status: 'pending' }
        ]
    }));

    const [extraQuestions, setExtraQuestions] = useState([]);

    const handleOptionChange = (index, value) => {
        const updatedOptions = [...newQuestion.options];
        updatedOptions[index] = value;
        setNewQuestion({ ...newQuestion, options: updatedOptions });
    };

    const handleAddQuestion = () => {
        if (!newQuestion.text) {
            alert("Please enter question text");
            return;
        }

        const questionToAdd = {
            ...newQuestion,
            id: Date.now()
        };

        setExtraQuestions([...extraQuestions, questionToAdd]);
        setIsAddModalOpen(false);
        setNewQuestion({
            text: '',
            type: 'mcq',
            options: ['', '', '', ''],
            correct: '',
            minWords: 20
        });
        alert("Question added to bank!");
    };

    // Combined Lists
    const allMcqs = [...questionPool.filter(q => q.type !== 'code'), ...extraQuestions.filter(q => q.type === 'mcq')];
    const allDescriptive = [...descriptiveQuestions, ...extraQuestions.filter(q => q.type === 'descriptive')];
    const allCoding = [...questionPool.filter(q => q.type === 'code'), ...extraQuestions.filter(q => q.type === 'coding')];




    // ✅ FETCH ALL STUDENTS (subject selection removed from registration)
    useEffect(() => {
        const fetchStudents = async () => {
            setLoading(true);
            setFetchError(null);
            try {
                console.log("Fetching all students");
                const res = await API.get('/students');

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
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, []); // No dependency on facultySubject since we're fetching all students

    const handleViewProgress = (student) => {
        setSelectedStudent(student);
        setIsDetailModalOpen(true);
    };

    const [sidebarOpen, setSidebarOpen] = useState(false);


    return (
        <div className="min-h-screen font-sans bg-slate-50 dark:bg-slate-950">
            <Background3D variant="default" />
            <Navbar type="dashboard" onSidebarToggle={() => setSidebarOpen(true)} />

            <div className="flex pt-16 min-h-screen">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} hideProgress={true} />

                <main className="flex-1 md:ml-64 p-6 md:p-10 max-w-7xl mx-auto w-full relative z-10">
                    <div className="mb-10">
                        <h1 className="text-3xl font-bold mb-2">Data Structures</h1>
                        <p className="text-slate-500">Master the building blocks of efficient software.</p>
                    </div>



                    {/* ✅ STUDENTS LIST SECTION (NEW) */}
                    <div className="mb-10 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                            <Users className="w-5 h-5 text-green-600" />
                            Enrolled Students ({students.length})
                        </h2>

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
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Progress</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                                            <th className="text-right py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enhancedStudents.map((student, index) => (
                                            <tr key={student.id || index} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                                                    {student.name || student.fullName || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                                                    {student.email || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="w-full max-w-[100px]">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-[10px] text-slate-500">{student.progress}%</span>
                                                        </div>
                                                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-blue-500 rounded-full"
                                                                style={{ width: `${student.progress}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${student.status === 'active' || !student.status
                                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                                        }`}>
                                                        {student.status || 'Active'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-right">
                                                    <button
                                                        onClick={() => handleViewProgress(student)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        View Progress
                                                    </button>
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

                    {/* ✅ QUESTION BANK SECTION */}
                    <div className="mb-10 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <ListIcon className="w-5 h-5 text-blue-600" />
                                    Question Bank
                                </h2>
                                <p className="text-sm text-slate-500">Manage and view questions for your chapters.</p>
                            </div>
                            <button
                                onClick={() => setIsAddModalOpen(true)}
                                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all shadow-lg shadow-blue-500/20"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Extra Question
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto">
                            {[
                                { id: 'mcq', label: 'MCQs', icon: ListIcon },
                                { id: 'descriptive', label: 'Descriptive', icon: FileText },
                                { id: 'coding', label: 'Coding', icon: CodeIcon }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id
                                        ? 'border-blue-600 text-blue-600 bg-blue-50/50 dark:bg-blue-900/10'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Question List */}
                        <div className="space-y-6">
                            {activeTab === 'mcq' && allMcqs.map((q, idx) => (
                                <div key={q.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm group">
                                    <div className="flex justify-between items-start mb-4">
                                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                                            Q{idx + 1}. {q.text.replace(/<code-block>[\s\S]*?<\/code-block>/g, ' [Code Block] ')}
                                        </h4>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-slate-400 hover:text-blue-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                                            <button className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {q.options?.map((opt, i) => (
                                            <div
                                                key={i}
                                                className={`p-4 rounded-xl border transition-all ${opt === q.correct
                                                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 font-bold'
                                                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                                                    }`}
                                            >
                                                <span className="inline-block w-6 font-black opacity-40">{String.fromCharCode(65 + i)}.</span> {opt}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {activeTab === 'descriptive' && allDescriptive.map((q, idx) => (
                                <div key={q.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm group">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                                            Q{idx + 1}. {q.question || q.text}
                                        </h4>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-slate-400 hover:text-blue-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                                            <button className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        <FileText className="w-3 h-3" />
                                        <span>Min Length: {q.minWords || 20} words</span>
                                    </div>
                                </div>
                            ))}

                            {activeTab === 'coding' && allCoding.map((q, idx) => (
                                <div key={q.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm group">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                                            Q{idx + 1}. {q.text}
                                        </h4>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-slate-400 hover:text-blue-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                                            <button className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center gap-4">
                                        <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-[10px] font-black rounded-full uppercase tracking-widest">
                                            {q.language || 'Code'}
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">{q.testCases?.length || 0} Test Cases</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ✅ Add Question Modal (Simple Mock) */}
                    {isAddModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold">Add New Question</h3>
                                    <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                        <X className="w-5 h-5 text-slate-500" />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question Type</label>
                                        <select
                                            value={newQuestion.type}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })}
                                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="mcq">Multiple Choice (MCQ)</option>
                                            <option value="descriptive">Descriptive</option>
                                            <option value="coding">Coding (Snippet)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question Text</label>
                                        <textarea
                                            rows="3"
                                            placeholder="Enter question statement..."
                                            value={newQuestion.text}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        ></textarea>
                                    </div>

                                    {newQuestion.type === 'mcq' && (
                                        <div className="space-y-3">
                                            <label className="block text-xs font-bold text-slate-500 uppercase">Options</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {newQuestion.options.map((opt, i) => (
                                                    <input
                                                        key={i}
                                                        type="text"
                                                        value={opt}
                                                        onChange={(e) => handleOptionChange(i, e.target.value)}
                                                        placeholder={`Option ${String.fromCharCode(65 + i)}`}
                                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                                    />
                                                ))}
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Correct Answer</label>
                                                <select
                                                    value={newQuestion.correct}
                                                    onChange={(e) => setNewQuestion({ ...newQuestion, correct: e.target.value })}
                                                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                                >
                                                    <option value="">Select correct option</option>
                                                    {newQuestion.options.map((opt, i) => (
                                                        opt && <option key={i} value={opt}>{String.fromCharCode(65 + i)}. {opt}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex gap-3 mt-6">
                                        <button
                                            onClick={() => setIsAddModalOpen(false)}
                                            className="flex-1 py-3 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleAddQuestion}
                                            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
                                        >
                                            Save Question
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ✅ Student Detail Progress Modal */}
                    {isDetailModalOpen && selectedStudent && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col">
                                {/* Modal Header */}
                                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                            {selectedStudent.name?.charAt(0) || 'S'}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{selectedStudent.name || selectedStudent.fullName}</h3>
                                            <p className="text-sm text-slate-500">{selectedStudent.email}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsDetailModalOpen(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                                        <X className="w-5 h-5 text-slate-500" />
                                    </button>
                                </div>

                                {/* Modal Body */}
                                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30">
                                            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                                                <TrendingUp className="w-4 h-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Overall Progress</span>
                                            </div>
                                            <div className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{selectedStudent.progress}%</div>
                                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-600" style={{ width: `${selectedStudent.progress}%` }}></div>
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30">
                                            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
                                                <BarChart3 className="w-4 h-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Quiz Accuracy</span>
                                            </div>
                                            <div className="text-3xl font-bold text-slate-800 dark:text-white mb-2">72%</div>
                                            <p className="text-[10px] text-slate-500 mt-2 italic">Based on 5 attempted quizzes</p>
                                        </div>

                                        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30 text-center">
                                            <div className="flex items-center justify-center gap-2 text-purple-600 dark:text-purple-400 mb-2">
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Status</span>
                                            </div>
                                            <div className="inline-block px-4 py-1.5 bg-green-500 text-white text-sm font-bold rounded-full shadow-lg shadow-green-500/20">
                                                On Track
                                            </div>
                                        </div>
                                    </div>

                                    {/* Quiz History Section */}
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            Recent Quiz Attempts
                                        </h4>
                                        <div className="space-y-3">
                                            {selectedStudent.quizHistory.map(quiz => (
                                                <div key={quiz.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                                                    <div>
                                                        <h5 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{quiz.topic}</h5>
                                                        <p className="text-xs text-slate-500">{quiz.date}</p>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-right">
                                                            <div className="text-lg font-bold text-slate-800 dark:text-white">{quiz.score}/{quiz.total}</div>
                                                            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Marks</div>
                                                        </div>
                                                        <div className={`p-2 rounded-lg ${quiz.score >= 7 ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                                            {quiz.score >= 7 ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* AI Plan Section */}
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Network className="w-4 h-4 text-purple-600" />
                                            AI Suggested Plan
                                        </h4>
                                        <div className="p-1 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl shadow-blue-500/20">
                                            <div className="bg-white dark:bg-slate-900 rounded-[14px] p-5 space-y-4">
                                                {selectedStudent.aiPlan.map((plan, idx) => (
                                                    <div key={idx} className="flex gap-4">
                                                        <div className="pt-1">
                                                            {plan.status === 'completed'
                                                                ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                                                                : <div className="w-5 h-5 border-2 border-blue-200 dark:border-slate-700 rounded-full" />
                                                            }
                                                        </div>
                                                        <div>
                                                            <p className={`text-sm font-semibold ${plan.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>
                                                                {plan.step}
                                                            </p>
                                                            <p className="text-[10px] text-blue-500 font-bold uppercase mt-0.5 tracking-wider">
                                                                Module: {plan.source}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                <button className="w-full py-3 mt-4 border-2 border-dashed border-blue-200 dark:border-slate-800 rounded-xl text-blue-500 text-xs font-bold hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors uppercase tracking-widest">
                                                    Generate Custom Task
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                                    <button
                                        onClick={() => setIsDetailModalOpen(false)}
                                        className="px-8 py-3 bg-slate-800 dark:bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-900 dark:hover:bg-slate-600 transition-all"
                                    >
                                        Close Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
}
