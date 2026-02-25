import React, { useEffect, useState } from "react";
import { createBackup, deleteBackup, getBackups } from "../../../services/fundwiseStore";

export default function AdminBackupModal({ isOpen, onClose }) {
    const [backupType, setBackupType] = useState("full");
    const [isBackingUp, setIsBackingUp] = useState(false);
    const [backupHistory, setBackupHistory] = useState(() => getBackups());

    useEffect(() => {
        if (isOpen) {
            setBackupHistory(getBackups());
        }
    }, [isOpen]);

    const handleBackup = () => {
        setIsBackingUp(true);
        
        setTimeout(() => {
            const updated = createBackup(backupType);
            setBackupHistory(updated);
            setIsBackingUp(false);
            window.dispatchEvent(new Event("fundwise:admin-updated"));
        }, 3000);
    };

    const handleDeleteBackup = (backupId) => {
        const updated = deleteBackup(backupId);
        setBackupHistory(updated);
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>💾 Database Backup</h2>
                    <button className="close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="backup-section">
                    <div className="form-group">
                        <label>Backup Type</label>
                        <select
                            value={backupType}
                            onChange={(e) => setBackupType(e.target.value)}
                            disabled={isBackingUp}
                        >
                            <option value="full">Full Backup</option>
                            <option value="incremental">Incremental Backup</option>
                        </select>
                    </div>

                    <button
                        className="btn btn-primary btn-full"
                        onClick={handleBackup}
                        disabled={isBackingUp}
                    >
                        {isBackingUp ? "⏳ Backing up..." : "🚀 Start Backup"}
                    </button>

                    {isBackingUp && (
                        <div className="progress-bar">
                            <div className="progress-fill"></div>
                        </div>
                    )}

                    <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}>Backup History</h3>
                    <div className="backup-history">
                        {backupHistory.map((backup) => (
                            <div key={backup.id} className="backup-item">
                                <div>
                                    <p className="backup-date">📅 {new Date(backup.date).toLocaleString()}</p>
                                    <p className="backup-meta">
                                        {backup.type} • {backup.size}
                                    </p>
                                </div>
                                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                    <span className={`status-badge status-${backup.status.toLowerCase()}`}>
                                        {backup.status}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn btn-sm"
                                        style={{ background: "#ef4444", color: "white" }}
                                        onClick={() => handleDeleteBackup(backup.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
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
