import {PageHeader, LoadError, Modal} from "../../components/lms/Surface"
import WorksheetDownload, {PdfIcon} from "../../components/lms/WorksheetDownload"
import { Eye, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { useState, useEffect } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import API from "../../services/api";
import toast from 'react-hot-toast';
import ConfirmationModal from '../../components/ConfirmationModal';

const ManageDailyWorksheet = () => {
    const [worksheets, setWorksheets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedBatch, setSelectedBatch] = useState("All Batches");
    const [selectedWorksheet, setSelectedWorksheet] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [submissionError, setSubmissionError] = useState(false);
    const [loadingSubmissions, setLoadingSubmissions] = useState(false);
    const [uploadingKeyId, setUploadingKeyId] = useState(null);

    // Modal state
    const [modal, setModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        type: 'danger'
    });

    const openModal = (config) => setModal({ ...config, isOpen: true });
    const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

    const handleUploadKey = async (event, worksheetId) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            setUploadingKeyId(worksheetId);
            const response = await API.post(`/worksheets/${worksheetId}/official-answer`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            // Update local state to reflect successful key upload
            setWorksheets((prev) => prev.map(ws => ws._id === worksheetId ? { ...ws, officialAnswerUrl: response.data.data.officialAnswerUrl } : ws));
            toast.success("Official Answer Key uploaded successfully!");
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to upload official answer.");
        } finally {
            setUploadingKeyId(null);
            event.target.value = null; // reset input
        }
    };

    const handleViewSubmissions = async (worksheet) => {
        setSubmissionError(false);
        setSelectedWorksheet(worksheet);
        setLoadingSubmissions(true);
        try {
            const response = await API.get(`/worksheets/${worksheet._id}/submissions`);
            setSubmissions(response.data);

        } catch (err) {
            console.error("Error fetching submissions:", err);
            setSubmissionError(true);
        } finally {
            setLoadingSubmissions(false);
        }
    };

    const closeSubmissionsModal = () => {
        setSelectedWorksheet(null);
        setSubmissions([]);
    };

    // Fetch Worksheets
    const fetchWorksheets = async () => {
        try {
            setLoading(true);
            const response = await API.get("/worksheets");
            setWorksheets(response.data);
            setError("");
        } catch (err) {
            console.error("Error fetching worksheets:", err);
            setError("Failed to load worksheets. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorksheets();
    }, []);

    const batches = ["All Batches", ...new Set(worksheets.map(ws => ws.batch || "All").sort())];

    // Filter Logic
    const filteredWorksheets = worksheets.filter((ws) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch = ws.fileName?.toLowerCase().includes(term) ||
            ws.date?.includes(term) ||
            ws.notes?.toLowerCase().includes(term);
        const wsBatch = ws.batch || "All";
        const matchesBatch = selectedBatch === "All Batches" || wsBatch === selectedBatch;

        return matchesSearch && matchesBatch;
    });

    // Delete Logic
    const handleDelete = (id, name) => {
        openModal({
            title: "Delete Worksheet",
            message: `Delete “${name || "this worksheet"}”? This permanently removes the worksheet and cannot be undone.`,
            type: "danger",
            confirmText: "Delete",
            onConfirm: async () => {
                const deletingToast = toast.loading("Deleting worksheet...");
                try {
                    await API.delete(`/worksheets/${id}`);
                    setWorksheets(prev => prev.filter((ws) => ws._id !== id));
                    toast.success("Worksheet deleted successfully.", { id: deletingToast });
                } catch (err) {
                    console.error("Error deleting worksheet:", err);
                    toast.error("Failed to delete worksheet.", { id: deletingToast });
                }
            }
        });
    };

    // GCS public URLs work directly for both view and download


    // Date Formatter
    const formatDate = (dateStr) => {
        if (!dateStr) return "Unknown Date";
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="lm-page min-h-screen bg-blue-50 dark:bg-black">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">
                <PageHeader title="Manage Daily Worksheets" description="Review answers and manage worksheets by batch.">
                    <Link className="lms-button lms-primary" to="/admin/daily-worksheet">Upload worksheet</Link>
                </PageHeader>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        <div className="w-full sm:w-48">
                            <select aria-label="Filter by batch"
                                value={selectedBatch}
                                onChange={(e) => setSelectedBatch(e.target.value)}
                                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium appearance-none"
                            >
                                {batches.map(b => (
                                    <option key={b} value={b}>{b}</option>
                                ))}
                            </select>
                        </div>
                        <div className="w-full sm:w-80 relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input aria-label="Search worksheets"
                                type="text"
                                placeholder="Search name, date, notes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                            />
                        </div>
                    </div>
                {error && !loading ? <LoadError message={error} retry={fetchWorksheets}/> : loading ? (
                    <div className="lm-docs">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="animate-pulse bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 shadow-sm dark:shadow-none">
                                <div className="h-4 bg-slate-200 rounded-full w-3/4 mb-4"></div>
                                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full w-1/2 mb-6"></div>
                                <div className="h-24 bg-slate-50 dark:bg-slate-950 rounded-2xl mb-6"></div>
                                <div className="flex gap-3">
                                    <div className="h-10 bg-slate-200 rounded-xl flex-1"></div>
                                    <div className="h-10 bg-slate-200 rounded-xl w-12"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* WORKSHEETS GRID */}
                        {filteredWorksheets.length > 0 ? (
                            <div className="lm-docs">
                                {filteredWorksheets.map((ws) => (
                                    <div
                                        key={ws._id}
                                        className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 shadow-sm dark:shadow-none hover:shadow-xl hover:border-blue-100 transition-all duration-300 group flex flex-col"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex-1 min-w-0 pr-4">
                                                <h3 className="lm-filename" title={ws.fileName}>
                                                    {ws.fileName}
                                                </h3>
                                                <p className="text-sm font-medium text-slate-500 bg-slate-50 dark:bg-slate-950 inline-block px-3 py-1 rounded-lg">
                                                    {formatDate(ws.date)}
                                                </p>
                                                <p className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 inline-block px-2 py-1 rounded-md ml-2 uppercase tracking-wide">
                                                    Batch: {ws.batch || "All"}
                                                </p>
                                            </div>
                                            <PdfIcon/>
                                        </div>

                                        <div className="flex-1 bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 mb-6 border border-slate-100 group-hover:bg-blue-50/50 transition-colors">
                                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                                {ws.notes || <span className="italic text-slate-400">No notes provided.</span>}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-2 mt-auto">
                                            <div className="lm-files">
                                                <a
                                                    href={ws.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 bg-blue-50 text-blue-600 font-semibold py-3 px-2 rounded-xl text-center hover:bg-blue-100 active:scale-95 transition-all flex items-center justify-center gap-1 text-sm border border-blue-100"
                                                >
                                                    <Eye size={17}/>View PDF
                                                </a>
                                                <WorksheetDownload worksheet={ws}/>
                                                <button
                                                    onClick={() => handleViewSubmissions(ws)}
                                                    className="flex-1 bg-indigo-50 text-indigo-600 font-semibold py-3 px-2 rounded-xl text-center hover:bg-indigo-100 active:scale-95 transition-all flex items-center justify-center gap-1 text-sm border border-indigo-100"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Answers
                                                </button>
                                            </div>

                                            {/* Key Upload Section */}
                                            <div className="flex">
                                                <input
                                                    type="file"
                                                    id={`upload-key-${ws._id}`}
                                                    className="sr-only"
                                                    onChange={(e) => handleUploadKey(e, ws._id)}
                                                    accept=".pdf,image/*"
                                                />
                                                <label
                                                    htmlFor={`upload-key-${ws._id}`}
                                                    className={uploadingKeyId === ws._id ? "lm-upload-answer opacity-70 pointer-events-none" : "lm-upload-answer"}
                                                >
                                                    {uploadingKeyId === ws._id ? (
                                                        <svg className="animate-spin h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                        </svg>
                                                    )}
                                                    {uploadingKeyId === ws._id ? 'Uploading...' : (ws.officialAnswerUrl ? 'Update Official Answer' : 'Upload Official Answer')}
                                                </label>
                                            </div>
                                            <div className="lm-remove-file">
                                                <button title="Delete Worksheet" aria-label={'Delete ' + ws.fileName}
                                                    onClick={() => handleDelete(ws._id, ws.fileName)}>
                                                    <Trash2 size={15}/>Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* EMPTY STATE */
                            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 border-dashed p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center mb-6">
                                    <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Worksheets Found</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">
                                    {searchTerm || selectedBatch !== "All Batches"
                                        ? "Try a different batch, name or date."
                                        : "Upload a worksheet to share it with a batch."}
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Submissions Modal */}
            {selectedWorksheet && (
                <Modal label="Student answers" onDismiss={closeSubmissionsModal} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-100">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Student Answers</h2>
                                <p className="text-slate-500 mt-1">{selectedWorksheet.fileName}</p>
                            </div>
                            <button
                                aria-label="Close submissions" onClick={closeSubmissionsModal}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 dark:bg-slate-950 text-slate-500 hover:bg-slate-100 dark:bg-slate-800 hover:text-slate-900 dark:text-white transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
                            {submissionError ? <LoadError message="Unable to load answers." retry={() => handleViewSubmissions(selectedWorksheet)}/> : loadingSubmissions ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                                    <p className="mt-4 text-slate-500 font-medium">Fetching submissions...</p>
                                </div>
                            ) : submissions.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {submissions.map((sub, idx) => (
                                        <div key={idx} className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm dark:shadow-none border border-slate-200 flex flex-col group">
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h3 className="font-bold text-slate-900 dark:text-white">{sub.student?.name || "Unknown Student"}</h3>
                                                    <p className="text-indigo-600 font-medium text-sm">Index: {sub.student?.indexNumber || "N/A"}</p>
                                                </div>
                                                <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                                                    {formatDate(sub.createdAt)}
                                                </span>
                                            </div>
                                            <a
                                                href={sub.fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-auto flex items-center justify-center w-full py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-all gap-2"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                View Answer
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 flex flex-col items-center">
                                    <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                                        <svg className="w-10 h-10 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                        </svg>
                                    </div>
                                    <p className="text-xl font-bold text-slate-800 dark:text-slate-100">No Answers Yet</p>
                                    <p className="text-slate-500 mt-2">Students haven't submitted any answers for this worksheet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>
            )}

            <ConfirmationModal
                isOpen={modal.isOpen}
                onClose={closeModal}
                onConfirm={modal.onConfirm}
                title={modal.title}
                message={modal.message}
                type={modal.type}
                confirmText={modal.confirmText}
            />
        </div>
    );
};

export default ManageDailyWorksheet;
