import React, { useEffect, useState } from "react";
import {
    addLog,
    createUserByAdmin,
    deleteUserByAdmin,
    getUsers,
    toggleUserStatus,
    updateUserRole
} from "../../../services/fundwiseStore";

export default function AdminRolesModal({ isOpen, onClose, adminEmail }) {
    const [users, setUsers] = useState([]);
    const [filter, setFilter] = useState("all");
    const [error, setError] = useState("");
    const [newUser, setNewUser] = useState({
        name: "",
        email: "",
        role: "user",
        password: "password123"
    });

    useEffect(() => {
        if (!isOpen) return;
        setUsers(getUsers());
        setError("");
    }, [isOpen]);

    const emitAdminUpdate = () => {
        window.dispatchEvent(new Event("fundwise:admin-updated"));
    };

    const handleRoleChange = (userId, newRole) => {
        const updated = updateUserRole(userId, newRole);
        setUsers(updated);
        addLog({ type: "info", action: `Role changed to ${newRole}`, user: adminEmail });
        emitAdminUpdate();
    };

    const handleStatusToggle = (userId) => {
        const updated = toggleUserStatus(userId);
        setUsers(updated);
        addLog({ type: "warning", action: "User status toggled", user: adminEmail });
        emitAdminUpdate();
    };

    const handleCreateUser = (e) => {
        e.preventDefault();
        setError("");

        if (!newUser.name.trim() || !newUser.email.trim()) {
            setError("Name and email are required.");
            return;
        }

        try {
            const updated = createUserByAdmin({
                name: newUser.name.trim(),
                email: newUser.email.trim().toLowerCase(),
                role: newUser.role,
                password: newUser.password.trim() || "password123"
            });
            setUsers(updated);
            setNewUser({ name: "", email: "", role: "user", password: "password123" });
            emitAdminUpdate();
        } catch (createError) {
            setError(createError.message || "Could not create user.");
        }
    };

    const handleDeleteUser = (userId) => {
        const targetUser = users.find((item) => item.id === userId);
        if (targetUser?.email === adminEmail) {
            setError("You cannot delete your own admin account.");
            return;
        }
        const updated = deleteUserByAdmin(userId);
        setUsers(updated);
        emitAdminUpdate();
    };

    const filteredUsers = filter === "all" 
        ? users 
        : users.filter(user => user.role === filter);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>👥 Manage User Roles</h2>
                    <button className="close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="roles-filter">
                    <button
                        className={`filter-btn ${filter === "all" ? "active" : ""}`}
                        onClick={() => setFilter("all")}
                    >
                        All Users ({users.length})
                    </button>
                    <button
                        className={`filter-btn ${filter === "admin" ? "active" : ""}`}
                        onClick={() => setFilter("admin")}
                    >
                        Admins ({users.filter(u => u.role === "admin").length})
                    </button>
                    <button
                        className={`filter-btn ${filter === "user" ? "active" : ""}`}
                        onClick={() => setFilter("user")}
                    >
                        Users ({users.filter(u => u.role === "user").length})
                    </button>
                </div>

                <form onSubmit={handleCreateUser} style={{ marginBottom: "1rem" }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Name</label>
                            <input
                                type="text"
                                value={newUser.name}
                                onChange={(e) => setNewUser((prev) => ({ ...prev, name: e.target.value }))}
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={newUser.email}
                                onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))}
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Role</label>
                            <select
                                value={newUser.role}
                                onChange={(e) => setNewUser((prev) => ({ ...prev, role: e.target.value }))}
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="moderator">Moderator</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Temporary Password</label>
                            <input
                                type="text"
                                value={newUser.password}
                                onChange={(e) => setNewUser((prev) => ({ ...prev, password: e.target.value }))}
                            />
                        </div>
                    </div>
                    {error && <p style={{ color: "#dc2626", fontWeight: "600" }}>{error}</p>}
                    <button type="submit" className="btn btn-primary btn-sm">➕ Create User</button>
                </form>

                <div className="users-table">
                    {filteredUsers.length === 0 && (
                        <p style={{ color: "#64748b" }}>No users found for selected filter.</p>
                    )}
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="user-row">
                            <div className="user-info">
                                <div className="user-avatar">
                                    {user.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="user-name">{user.name}</p>
                                    <p className="user-email">{user.email}</p>
                                </div>
                            </div>
                            <div className="user-controls">
                                <select
                                    value={user.role}
                                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                    className="role-select"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                    <option value="moderator">Moderator</option>
                                </select>
                                <button
                                    className={`status-toggle ${user.status.toLowerCase()}`}
                                    onClick={() => handleStatusToggle(user.id)}
                                >
                                    {user.status}
                                </button>
                                <button
                                    className="btn btn-sm"
                                    style={{ background: "#ef4444", color: "white" }}
                                    onClick={() => handleDeleteUser(user.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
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
