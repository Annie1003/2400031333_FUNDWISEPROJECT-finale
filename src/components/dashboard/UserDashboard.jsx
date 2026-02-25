import React, { useEffect, useMemo, useState } from "react";
import DashboardContainer from "./DashboardContainer";
import SettingsModal from "./modals/SettingsModal";
import ProfileModal from "./modals/ProfileModal";
import DocumentUploadModal from "./modals/DocumentUploadModal";
import ScholarshipListModal from "./modals/ScholarshipListModal";
import {
    addUserDocuments,
    deleteUserDocument,
    getScholarshipListings,
    getUserApplications,
    getUserDocuments,
    getUserProfile,
    getUserSettings,
    saveUserProfile,
    saveUserSettings
} from "../../services/fundwiseStore";

export default function UserDashboard({ user }) {
    const email = user?.email || "user@example.com";
    const [showMessage, setShowMessage] = useState("");
    const [showSettings, setShowSettings] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showDocuments, setShowDocuments] = useState(false);
    const [showScholarships, setShowScholarships] = useState(false);
    const [userProfile, setUserProfile] = useState(() => getUserProfile(email));
    const [settings, setSettings] = useState(() => getUserSettings(email));
    const [documents, setDocuments] = useState(() => getUserDocuments(email));
    const [applications, setApplications] = useState(() => getUserApplications(email));

    const scholarships = useMemo(() => getScholarshipListings(), []);

    useEffect(() => {
        setUserProfile(getUserProfile(email));
        setSettings(getUserSettings(email));
        setDocuments(getUserDocuments(email));
        setApplications(getUserApplications(email));
    }, [email]);

    useEffect(() => {
        const refresh = () => setApplications(getUserApplications(email));
        window.addEventListener("fundwise:applications-updated", refresh);
        return () => window.removeEventListener("fundwise:applications-updated", refresh);
    }, [email]);

    const profileCompletion = useMemo(() => {
        const fields = [
            userProfile.fullName,
            userProfile.phone,
            userProfile.country,
            userProfile.education,
            userProfile.fieldOfStudy,
            userProfile.bio
        ];
        const completed = fields.filter((field) => String(field || "").trim()).length;
        return Math.round((completed / fields.length) * 100);
    }, [userProfile]);

    const handleSaveSettings = (newSettings) => {
        const saved = saveUserSettings(email, newSettings);
        setSettings(saved);
        setShowMessage("Settings saved successfully!");
        setTimeout(() => setShowMessage(""), 3000);
    };

    const handleSaveProfile = (profile) => {
        const saved = saveUserProfile(email, profile);
        setUserProfile(saved);
        setShowMessage("Profile updated successfully!");
        setTimeout(() => setShowMessage(""), 3000);
    };

    const handleUploadDocuments = (newDocuments) => {
        const updated = addUserDocuments(email, newDocuments);
        setDocuments(updated);
        setShowMessage(`${newDocuments.length} document(s) uploaded successfully!`);
        setTimeout(() => setShowMessage(""), 3000);
    };

    const handleDeleteDocument = (documentId) => {
        const updated = deleteUserDocument(email, documentId);
        setDocuments(updated);
        setShowMessage("Document deleted successfully!");
        setTimeout(() => setShowMessage(""), 3000);
    };

    return (
        <>
            <DashboardContainer 
                title="Student Dashboard" 
                role="User"
                onSettingsClick={() => setShowSettings(true)}
            >
                {showMessage && (
                    <div style={{
                        padding: "1rem",
                        background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                        color: "white",
                        borderRadius: "12px",
                        marginBottom: "1.5rem",
                        textAlign: "center",
                        fontWeight: "600",
                        animation: "fadeInUp 0.4s ease"
                    }}>
                        {showMessage}
                    </div>
                )}
                
                <div className="stats">
                    <div className="stat-box">
                        <h3>{applications.length}</h3>
                        <p>Active Applications</p>
                    </div>
                    <div className="stat-box">
                        <h3>{scholarships.length}</h3>
                        <p>Available Opportunities</p>
                    </div>
                    <div className="stat-box">
                        <h3>{profileCompletion}%</h3>
                        <p>Profile Completion</p>
                    </div>
                </div>

                <div className="recommendations">
                    <h3>🎯 Recommended Scholarships</h3>
                    <ul>
                        {scholarships.slice(0, 3).map((item) => (
                            <li key={item.id}>
                                {item.title} — Deadline: {new Date(item.deadline).toLocaleDateString()}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="system-settings">
                    <button className="btn btn-outline" onClick={() => setShowProfile(true)}>
                        👤 Edit Profile
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowDocuments(true)}>
                        📤 Upload Documents
                    </button>
                    <button className="btn btn-outline" onClick={() => setShowScholarships(true)}>
                        🎓 View Scholarships
                    </button>
                </div>

                <div style={{ marginTop: "2rem", color: "#64748b" }}>
                    <p>Signed in as: <strong style={{ color: "#1e293b" }}>{email}</strong></p>
                </div>
            </DashboardContainer>

            <SettingsModal
                isOpen={showSettings}
                onClose={() => setShowSettings(false)}
                user={settings}
                onSave={handleSaveSettings}
            />

            <ProfileModal
                isOpen={showProfile}
                onClose={() => setShowProfile(false)}
                user={userProfile}
                onSave={handleSaveProfile}
            />

            <DocumentUploadModal
                isOpen={showDocuments}
                onClose={() => setShowDocuments(false)}
                onUpload={handleUploadDocuments}
                existingDocuments={documents}
                onDeleteDocument={handleDeleteDocument}
            />

            <ScholarshipListModal
                isOpen={showScholarships}
                onClose={() => setShowScholarships(false)}
                userEmail={email}
            />
        </>
    );
}
