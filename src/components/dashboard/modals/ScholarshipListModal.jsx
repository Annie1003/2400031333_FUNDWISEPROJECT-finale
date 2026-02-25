import React, { useEffect, useMemo, useState } from "react";
import {
    createApplication,
    deleteApplication,
    getScholarshipListings,
    getUserApplications,
    updateApplicationStatus
} from "../../../services/fundwiseStore";

export default function ScholarshipListModal({ isOpen, onClose, userEmail }) {
    const [activeTab, setActiveTab] = useState("recommended");
    const [query, setQuery] = useState("");
    const [applications, setApplications] = useState([]);
    const [recommended, setRecommended] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        setApplications(getUserApplications(userEmail));
        setRecommended(getScholarshipListings());
        setQuery("");
        setError("");
    }, [isOpen, userEmail]);

    const filteredRecommended = useMemo(() => {
        const term = query.trim().toLowerCase();
        if (!term) return recommended;
        return recommended.filter((item) =>
            item.title.toLowerCase().includes(term)
            || item.amount.toLowerCase().includes(term)
        );
    }, [recommended, query]);

    const notifyUpdate = () => {
        window.dispatchEvent(new Event("fundwise:applications-updated"));
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    const handleApply = (scholarship) => {
        try {
            createApplication(userEmail, scholarship);
            setApplications(getUserApplications(userEmail));
            setActiveTab("applications");
            setError("");
            notifyUpdate();
        } catch (applyError) {
            setError(applyError.message || "Unable to start this application.");
        }
    };

    const handleStatusUpdate = (applicationId, status) => {
        const updated = updateApplicationStatus(userEmail, applicationId, status);
        setApplications(updated);
        notifyUpdate();
    };

    const handleDelete = (id) => {
        const updated = deleteApplication(userEmail, id);
        setApplications(updated);
        notifyUpdate();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>🎓 Scholarships</h2>
                    <button className="close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="tabs">
                    <button
                        className={`tab ${activeTab === "applications" ? "active" : ""}`}
                        onClick={() => setActiveTab("applications")}
                    >
                        My Applications ({applications.length})
                    </button>
                    <button
                        className={`tab ${activeTab === "recommended" ? "active" : ""}`}
                        onClick={() => setActiveTab("recommended")}
                    >
                        Recommended ({recommended.length})
                    </button>
                </div>

                {activeTab === "recommended" && (
                    <div className="form-group" style={{ marginBottom: "1rem" }}>
                        <input
                            type="text"
                            placeholder="Search scholarships or financial aid opportunities"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                )}

                {error && (
                    <p style={{ color: "#dc2626", marginBottom: "1rem", fontWeight: "600" }}>{error}</p>
                )}

                <div className="tab-content">
                    {activeTab === "applications" ? (
                        <div className="scholarship-list">
                            {applications.length === 0 && (
                                <p style={{ color: "#64748b" }}>You have not started any applications yet.</p>
                            )}
                            {applications.map((app) => (
                                <div key={app.id} className="scholarship-card">
                                    <div className="scholarship-header">
                                        <h3>{app.title}</h3>
                                        <span className={`status-badge status-${app.status.toLowerCase().replace(" ", "-")}`}>
                                            {app.status}
                                        </span>
                                    </div>
                                    <div className="scholarship-details">
                                        <p>💰 Amount: <strong>{app.amount}</strong></p>
                                        <p>📅 Deadline: <strong>{new Date(app.deadline).toLocaleDateString()}</strong></p>
                                    </div>
                                    <div className="scholarship-actions">
                                        <select
                                            value={app.status}
                                            className="role-select"
                                            onChange={(e) => handleStatusUpdate(app.id, e.target.value)}
                                        >
                                            <option value="Draft">Draft</option>
                                            <option value="Submitted">Submitted</option>
                                            <option value="In Review">In Review</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                        <button
                                            className="btn btn-sm"
                                            style={{ background: "#ef4444", color: "white" }}
                                            onClick={() => handleDelete(app.id)}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="scholarship-list">
                            {filteredRecommended.map((scholarship) => (
                                <div key={scholarship.id} className="scholarship-card">
                                    <div className="scholarship-header">
                                        <h3>{scholarship.title}</h3>
                                        <span className="match-badge">
                                            {scholarship.match} Match
                                        </span>
                                    </div>
                                    <div className="scholarship-details">
                                        <p>💰 Amount: <strong>{scholarship.amount}</strong></p>
                                        <p>📅 Deadline: <strong>{new Date(scholarship.deadline).toLocaleDateString()}</strong></p>
                                    </div>
                                    <div className="scholarship-actions">
                                        <button className="btn btn-outline btn-sm">
                                            📖 View Details
                                        </button>
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleApply(scholarship)}
                                        >
                                            ✅ Apply Now
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button type="button" className="btn btn-outline" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
