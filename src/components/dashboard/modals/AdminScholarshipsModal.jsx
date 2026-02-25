import React, { useEffect, useMemo, useState } from "react";
import {
    createScholarshipListing,
    getAllApplications,
    getScholarshipListings,
    removeScholarshipListing,
    updateApplicationStatusByAdmin,
    updateScholarshipListing
} from "../../../services/fundwiseStore";

export default function AdminScholarshipsModal({ isOpen, onClose, adminEmail }) {
    const [tab, setTab] = useState("listings");
    const [query, setQuery] = useState("");
    const [listings, setListings] = useState([]);
    const [applications, setApplications] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        amount: "",
        deadline: "",
        match: "90%"
    });

    useEffect(() => {
        if (!isOpen) return;
        setListings(getScholarshipListings());
        setApplications(getAllApplications());
        setTab("listings");
        setQuery("");
        setError("");
        setEditingId(null);
        setFormData({ title: "", amount: "", deadline: "", match: "90%" });
    }, [isOpen]);

    const filteredListings = useMemo(() => {
        const term = query.trim().toLowerCase();
        if (!term) return listings;
        return listings.filter((item) => item.title.toLowerCase().includes(term));
    }, [listings, query]);

    const filteredApplications = useMemo(() => {
        const term = query.trim().toLowerCase();
        if (!term) return applications;
        return applications.filter((item) => (
            item.title.toLowerCase().includes(term)
            || item.userEmail.toLowerCase().includes(term)
            || item.status.toLowerCase().includes(term)
        ));
    }, [applications, query]);

    const refreshAll = () => {
        setListings(getScholarshipListings());
        setApplications(getAllApplications());
        window.dispatchEvent(new Event("fundwise:applications-updated"));
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");

        if (!formData.title.trim() || !formData.amount.trim() || !formData.deadline) {
            setError("Title, amount, and deadline are required.");
            return;
        }

        if (editingId) {
            updateScholarshipListing(editingId, {
                title: formData.title.trim(),
                amount: formData.amount.trim(),
                deadline: formData.deadline,
                match: formData.match || "90%"
            }, adminEmail);
        } else {
            createScholarshipListing({
                title: formData.title.trim(),
                amount: formData.amount.trim(),
                deadline: formData.deadline,
                match: formData.match || "90%"
            }, adminEmail);
        }

        setEditingId(null);
        setFormData({ title: "", amount: "", deadline: "", match: "90%" });
        refreshAll();
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        setFormData({
            title: item.title,
            amount: item.amount,
            deadline: item.deadline,
            match: item.match || "90%"
        });
    };

    const handleDeleteListing = (id) => {
        removeScholarshipListing(id, adminEmail);
        refreshAll();
    };

    const handleApplicationStatus = (applicationId, status) => {
        updateApplicationStatusByAdmin(applicationId, status, adminEmail);
        refreshAll();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>🎓 Scholarships & Financial Aid</h2>
                    <button className="close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="tabs">
                    <button className={`tab ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>
                        Listings ({listings.length})
                    </button>
                    <button className={`tab ${tab === "applications" ? "active" : ""}`} onClick={() => setTab("applications")}>
                        Applications ({applications.length})
                    </button>
                </div>

                <div className="form-group" style={{ marginBottom: "1rem" }}>
                    <input
                        type="text"
                        placeholder="Search by title, student email, or status"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>

                {tab === "listings" && (
                    <>
                        <form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Opportunity Title</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Amount</label>
                                    <input
                                        type="text"
                                        value={formData.amount}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                                        placeholder="$5,000"
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Deadline</label>
                                    <input
                                        type="date"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, deadline: e.target.value }))}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Match Score</label>
                                    <input
                                        type="text"
                                        value={formData.match}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, match: e.target.value }))}
                                        placeholder="90%"
                                    />
                                </div>
                            </div>
                            {error && <p style={{ color: "#dc2626", fontWeight: "600" }}>{error}</p>}
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                                <button type="submit" className="btn btn-primary btn-sm">
                                    {editingId ? "💾 Update Listing" : "➕ Add Listing"}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => {
                                            setEditingId(null);
                                            setFormData({ title: "", amount: "", deadline: "", match: "90%" });
                                        }}
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="scholarship-list">
                            {filteredListings.map((item) => (
                                <div key={item.id} className="scholarship-card">
                                    <div className="scholarship-header">
                                        <h3>{item.title}</h3>
                                        <span className="match-badge">{item.match || "90%"}</span>
                                    </div>
                                    <div className="scholarship-details">
                                        <p>💰 Amount: <strong>{item.amount}</strong></p>
                                        <p>📅 Deadline: <strong>{new Date(item.deadline).toLocaleDateString()}</strong></p>
                                    </div>
                                    <div className="scholarship-actions">
                                        <button className="btn btn-outline btn-sm" onClick={() => startEdit(item)}>
                                            ✏️ Edit
                                        </button>
                                        <button
                                            className="btn btn-sm"
                                            style={{ background: "#ef4444", color: "white" }}
                                            onClick={() => handleDeleteListing(item.id)}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {tab === "applications" && (
                    <div className="scholarship-list">
                        {filteredApplications.map((application) => (
                            <div key={application.id} className="scholarship-card">
                                <div className="scholarship-header">
                                    <h3>{application.title}</h3>
                                    <span className={`status-badge status-${application.status.toLowerCase().replace(" ", "-")}`}>
                                        {application.status}
                                    </span>
                                </div>
                                <div className="scholarship-details">
                                    <p>👤 Student: <strong>{application.userEmail}</strong></p>
                                    <p>💰 Amount: <strong>{application.amount}</strong></p>
                                    <p>📅 Deadline: <strong>{new Date(application.deadline).toLocaleDateString()}</strong></p>
                                </div>
                                <div className="scholarship-actions">
                                    <select
                                        className="role-select"
                                        value={application.status}
                                        onChange={(e) => handleApplicationStatus(application.id, e.target.value)}
                                    >
                                        <option value="Draft">Draft</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="In Review">In Review</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="modal-footer">
                    <button type="button" className="btn btn-outline" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}
