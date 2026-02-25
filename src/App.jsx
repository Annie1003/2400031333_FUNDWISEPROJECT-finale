import React, { useState, useEffect } from "react";
import Header from "./components/layout/Header";
import HeroSection from "./components/landing/HeroSection";
import FeaturesSection from "./components/landing/FeaturesSection";
import TestimonialsSection from "./components/landing/TestimonialsSection";
import CtaSection from "./components/landing/CtaSection";
import Footer from "./components/layout/Footer";
import LoginScreen from "./components/auth/LoginScreen";
import UserDashboard from "./components/dashboard/UserDashboard";
import AdminDashboard from "./components/dashboard/AdminDashboard";
import { clearSessionUser, getSessionUser } from "./services/fundwiseStore";
import "./styles/styles.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("guest");
  const [view, setView] = useState("home");

  useEffect(() => {
    const saved = getSessionUser();
    if (saved) {
      setUser(saved);
      setRole(saved.role);
      setView(saved.role === "admin" ? "admin-dashboard" : "user-dashboard");
    }
  }, []);

  const handleLogin = (sessionUser) => {
    setUser(sessionUser);
    setRole(sessionUser.role);
    setView(sessionUser.role === "admin" ? "admin-dashboard" : "user-dashboard");
  };

  const handleLogout = () => {
    clearSessionUser();
    setUser(null);
    setRole("guest");
    setView("home");
  };

  const renderContent = () => {
    if (!user && (view === "user-dashboard" || view === "admin-dashboard")) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    switch (view) {
      case "login":
        return <LoginScreen onLogin={handleLogin} />;
      case "user-dashboard":
        if (role !== "user") {
          return role === "admin" ? <AdminDashboard user={user} /> : <LoginScreen onLogin={handleLogin} />;
        }
        return <UserDashboard user={user} />;
      case "admin-dashboard":
        if (role !== "admin") {
          return role === "user" ? <UserDashboard user={user} /> : <LoginScreen onLogin={handleLogin} />;
        }
        return <AdminDashboard user={user} />;
      default:
        return (
          <>
            <HeroSection onViewChange={setView} />
            <FeaturesSection />
            <TestimonialsSection />
            <CtaSection onViewChange={setView} />
          </>
        );
    }
  };

  return (
    <div className="app-container">
      <Header user={user} role={role} onViewChange={setView} handleLogout={handleLogout} />
      <main>{renderContent()}</main>
      {(view === "home" || view === "login") && <Footer />}
    </div>
  );
}
