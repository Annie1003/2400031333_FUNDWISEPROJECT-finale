import React, { useState, useEffect } from "react";
import { clearLogs, getLogs, removeLog } from "../../../services/fundwiseStore";

export default function AdminLogsModal({ isOpen, onClose }) {
    const [logs, setLogs] = useState([]);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        if (isOpen) {
            setLogs(getLogs());
        }
    }, [isOpen]);

    const refreshLogs = () => {
        setLogs(getLogs());
    };

    const handleClearLogs = () => {
        clearLogs();
        setLogs([]);
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    const handleDeleteLog = (logId) => {
        removeLog(logId);
        setLogs(getLogs());
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    const filteredLogs = filter === "all" ? logs : logs.filter(log => log.type === filter);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>📊 System Logs</h2>
                    <button className="close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="logs-filter">
                    <button
                        className={`filter-btn ${filter === "all" ? "active" : ""}`}
                        onClick={() => setFilter("all")}
                    >
                        All Logs
                    </button>
                    <button
                        className={`filter-btn ${filter === "info" ? "active" : ""}`}
                        onClick={() => setFilter("info")}
                    >
                        ℹ️ Info
                    </button>
                    <button
                        className={`filter-btn ${filter === "warning" ? "active" : ""}`}
                        onClick={() => setFilter("warning")}
                    >
                        ⚠️ Warning
                    </button>
                    <button
                        className={`filter-btn ${filter === "error" ? "active" : ""}`}
                        onClick={() => setFilter("error")}
                    >
                        ❌ Error
                    </button>
                    <button
                        className={`filter-btn ${filter === "success" ? "active" : ""}`}
                        onClick={() => setFilter("success")}
                    >
                        ✅ Success
                    </button>
                </div>

                <div className="logs-container">
                    {filteredLogs.length === 0 && (
                        <p style={{ color: "#64748b" }}>No logs available for this filter.</p>
                    )}
                    {filteredLogs.map((log) => (
                        <div key={log.id} className={`log-entry log-${log.type}`}>
                            <div className="log-header">
                                <span className="log-type">{log.type.toUpperCase()}</span>
                                <span className="log-time">{new Date(log.timestamp).toLocaleString()}</span>
                            </div>
                            <div className="log-details">
                                <p><strong>Action:</strong> {log.action}</p>
                                <p><strong>User:</strong> {log.user}</p>
                                <p><strong>Details:</strong> {log.metadata || "-"}</p>
                            </div>
                            <button
                                type="button"
                                className="btn btn-sm"
                                style={{ marginTop: "0.75rem", background: "#ef4444", color: "white" }}
                                onClick={() => handleDeleteLog(log.id)}
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>

                <div className="modal-footer">
                    <button type="button" className="btn btn-outline" onClick={refreshLogs}>
                        🔄 Refresh Logs
                    </button>
                    <button type="button" className="btn btn-outline" onClick={handleClearLogs}>
                        🧹 Clear Logs
                    </button>
                    <button type="button" className="btn btn-primary" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
