import React, { useState } from "react";
import { clearSessionUser, loginUser, registerUser } from "../../services/fundwiseStore";

export default function LoginScreen({ onLogin }) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [registering, setRegistering] = useState(false);
    const [portal, setPortal] = useState("student");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        
        if (!email || !password) {
            setError("Please fill in all fields");
            return;
        }

        if (registering && !fullName.trim()) {
            setError("Please enter your full name");
            return;
        }
        
        if (!email.includes("@")) {
            setError("Please enter a valid email address");
            return;
        }
        
        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        try {
            setSubmitting(true);
            const sessionUser = registering
                ? registerUser({
                    fullName: fullName.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    role: portal === "admin" ? "admin" : "user"
                })
                : loginUser(email.trim().toLowerCase(), password);

            if (!registering) {
                const expectedRole = portal === "admin" ? "admin" : "user";
                if (sessionUser.role !== expectedRole) {
                    clearSessionUser();
                    throw new Error(
                        portal === "admin"
                            ? "This account is not an admin account. Use Student Login."
                            : "This account is an admin account. Use Admin Login."
                    );
                }
            }

            onLogin(sessionUser);
        } catch (authError) {
            setError(authError.message || "Authentication failed. Try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="login">
            <p className="login-kicker">Student Scholarship Platform</p>
            <h2>{registering ? "Create Your Account" : "Welcome Back"}</h2>
            <p className="login-subtitle">
                {registering
                    ? "Choose account type and register with your email credentials."
                    : "Choose login role and sign in to continue."}
            </p>

            <div className="login-mode-toggle">
                <button
                    type="button"
                    className={`mode-btn ${!registering ? "active" : ""}`}
                    onClick={() => {
                        setRegistering(false);
                        setError("");
                    }}
                >
                    Sign In
                </button>
                <button
                    type="button"
                    className={`mode-btn ${registering ? "active" : ""}`}
                    onClick={() => {
                        setRegistering(true);
                        setError("");
                    }}
                >
                    Register
                </button>
            </div>

            <div className="portal-toggle">
                <button
                    type="button"
                    className={`portal-btn ${portal === "student" ? "active" : ""}`}
                    onClick={() => {
                        setPortal("student");
                        setError("");
                    }}
                >
                    {registering ? "🎓 Student Account" : "🎓 Student Login"}
                </button>
                <button
                    type="button"
                    className={`portal-btn ${portal === "admin" ? "active" : ""}`}
                    onClick={() => {
                        setPortal("admin");
                        setError("");
                    }}
                >
                    {registering ? "🛠️ Admin Account" : "🛠️ Admin Login"}
                </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleSubmit}>
                {registering && (
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                )}
                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit" className="btn btn-primary">
                    {submitting ? "Please wait..." : registering ? "🎉 Create Account" : "🔐 Sign In"}
                </button>
            </form>

            <div className="login-note">
                Authentication and profile data are saved locally in your browser using localStorage.
            </div>

            <p
                className="switch"
                onClick={() => {
                    setRegistering(!registering);
                    setError("");
                    setPortal("student");
                }}
            >
                {registering ? "Already have an account? Sign in" : "New user? Create account"}
            </p>
        </div>
    );
}
