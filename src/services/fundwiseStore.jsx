const STORAGE_KEY = "fundwiseData";
const SESSION_KEY = "fundwiseUser";

const defaultRecommendedScholarships = [
    { id: "rec-1", title: "Engineering Excellence Award", deadline: "2026-02-20", amount: "$7,500", match: "95%" },
    { id: "rec-2", title: "Innovation Scholarship", deadline: "2026-03-15", amount: "$8,000", match: "92%" },
    { id: "rec-3", title: "Leadership Development Grant", deadline: "2026-04-01", amount: "$6,000", match: "88%" }
];

const defaultData = {
    users: [],
    profiles: {},
    settings: {},
    documents: {},
    applications: {},
    recommendedScholarships: defaultRecommendedScholarships,
    backups: [
        { id: "backup-1", date: "2025-11-28T10:30:00.000Z", type: "Full", size: "245 MB", status: "Success" },
        { id: "backup-2", date: "2025-11-27T11:45:00.000Z", type: "Incremental", size: "89 MB", status: "Success" }
    ],
    logs: []
};

const canUseStorage = () => typeof window !== "undefined" && !!window.localStorage;

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function loadData() {
    if (!canUseStorage()) return clone(defaultData);

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
        return clone(defaultData);
    }

    try {
        const parsed = JSON.parse(raw);
        return {
            ...clone(defaultData),
            ...parsed,
            users: parsed.users || [],
            profiles: parsed.profiles || {},
            settings: parsed.settings || {},
            documents: parsed.documents || {},
            applications: parsed.applications || {},
            recommendedScholarships: parsed.recommendedScholarships || clone(defaultRecommendedScholarships),
            backups: parsed.backups || [],
            logs: parsed.logs || []
        };
    } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
        return clone(defaultData);
    }
}

function saveData(data) {
    if (!canUseStorage()) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function setSessionUser(user) {
    if (!canUseStorage()) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSessionUser() {
    if (!canUseStorage()) return null;
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function clearSessionUser() {
    if (!canUseStorage()) return;
    localStorage.removeItem(SESSION_KEY);
}

function requireAdminOperation(operation) {
    const session = getSessionUser();
    if (session?.role !== "admin") {
        throw new Error(`Only admins can ${operation}.`);
    }
}

export function addLog({ type = "info", action, user = "system", metadata = "-" }) {
    const data = loadData();
    const entry = {
        id: createId("log"),
        type,
        action,
        user,
        metadata,
        timestamp: new Date().toISOString()
    };
    data.logs = [entry, ...data.logs].slice(0, 300);
    saveData(data);
    return entry;
}

export function getLogs() {
    const data = loadData();
    return data.logs;
}

export function clearLogs() {
    requireAdminOperation("manage logs");
    const data = loadData();
    data.logs = [];
    saveData(data);
}

export function removeLog(logId) {
    requireAdminOperation("manage logs");
    const data = loadData();
    data.logs = data.logs.filter((log) => log.id !== logId);
    saveData(data);
}

export function loginUser(email, password) {
    const data = loadData();
    const user = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase());

    if (!user) throw new Error("No account found with this email.");
    if (user.password !== password) throw new Error("Invalid password.");
    if (user.status !== "Active") throw new Error("This account is inactive. Contact admin.");

    const sessionUser = {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        status: user.status
    };

    setSessionUser(sessionUser);
    addLog({ type: "success", action: "User login", user: user.email });
    return sessionUser;
}

export function registerUser({ fullName, email, password, role = "user" }) {
    const data = loadData();
    const exists = data.users.some((user) => user.email.toLowerCase() === email.toLowerCase());
    const hasAdmin = data.users.some((user) => user.role === "admin");
    const selectedRole = role === "admin" ? "admin" : "user";

    if (exists) throw new Error("Email already registered. Please sign in.");
    if (!hasAdmin && selectedRole !== "admin") {
        throw new Error("No admin account exists yet. Please create an Admin account first.");
    }

    const newUser = {
        id: createId("user"),
        name: fullName,
        email,
        password,
        role: selectedRole,
        status: "Active",
        createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    data.profiles[email] = {
        email,
        fullName,
        phone: "",
        country: "",
        education: "Undergraduate",
        fieldOfStudy: "",
        gpa: "",
        bio: ""
    };

    saveData(data);

    const sessionUser = {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
        status: newUser.status
    };

    setSessionUser(sessionUser);
    addLog({ type: "success", action: "User registration", user: newUser.email, metadata: newUser.role });
    return sessionUser;
}

export function getUserProfile(email) {
    const data = loadData();
    return data.profiles[email] || {
        email,
        fullName: "",
        phone: "",
        country: "",
        education: "Undergraduate",
        fieldOfStudy: "",
        gpa: "",
        bio: ""
    };
}

export function saveUserProfile(email, profile) {
    const data = loadData();
    data.profiles[email] = { ...profile, email };
    data.users = data.users.map((user) => user.email === email ? { ...user, name: profile.fullName || user.name } : user);
    saveData(data);
    addLog({ type: "info", action: "Profile updated", user: email });
    return data.profiles[email];
}

export function getUserSettings(email) {
    const data = loadData();
    return data.settings[email] || {
        email,
        notifications: true,
        emailAlerts: true,
        language: "English",
        theme: "Light"
    };
}

export function saveUserSettings(email, settings) {
    const data = loadData();
    data.settings[email] = { ...settings, email };
    saveData(data);
    addLog({ type: "info", action: "Settings updated", user: email });
    return data.settings[email];
}

export function getUserDocuments(email) {
    const data = loadData();
    return data.documents[email] || [];
}

export function addUserDocuments(email, documents) {
    const data = loadData();
    const existing = data.documents[email] || [];

    const mapped = documents.map((doc) => ({
        id: createId("doc"),
        name: doc.name,
        size: doc.size,
        type: doc.type,
        uploadDate: new Date().toISOString()
    }));

    data.documents[email] = [...mapped, ...existing];
    saveData(data);
    addLog({ type: "success", action: `Document uploaded (${mapped.length})`, user: email });
    return data.documents[email];
}

export function deleteUserDocument(email, documentId) {
    const data = loadData();
    data.documents[email] = (data.documents[email] || []).filter((doc) => doc.id !== documentId);
    saveData(data);
    addLog({ type: "warning", action: "Document deleted", user: email });
    return data.documents[email] || [];
}

export function getRecommendedScholarships() {
    const data = loadData();
    return data.recommendedScholarships;
}

export function getScholarshipListings() {
    const data = loadData();
    return data.recommendedScholarships;
}

export function createScholarshipListing(listing, adminEmail = "admin") {
    requireAdminOperation("create scholarship listings");
    const data = loadData();
    const item = {
        id: createId("rec"),
        title: listing.title,
        deadline: listing.deadline,
        amount: listing.amount,
        match: listing.match || "90%"
    };
    data.recommendedScholarships = [item, ...(data.recommendedScholarships || [])];
    saveData(data);
    addLog({ type: "success", action: "Scholarship listing created", user: adminEmail, metadata: item.title });
    return data.recommendedScholarships;
}

export function updateScholarshipListing(listingId, updates, adminEmail = "admin") {
    requireAdminOperation("update scholarship listings");
    const data = loadData();
    data.recommendedScholarships = (data.recommendedScholarships || []).map((item) => (
        item.id === listingId
            ? {
                ...item,
                title: updates.title ?? item.title,
                deadline: updates.deadline ?? item.deadline,
                amount: updates.amount ?? item.amount,
                match: updates.match ?? item.match
            }
            : item
    ));
    saveData(data);
    addLog({ type: "info", action: "Scholarship listing updated", user: adminEmail });
    return data.recommendedScholarships;
}

export function removeScholarshipListing(listingId, adminEmail = "admin") {
    requireAdminOperation("delete scholarship listings");
    const data = loadData();
    const target = (data.recommendedScholarships || []).find((item) => item.id === listingId);
    data.recommendedScholarships = (data.recommendedScholarships || []).filter((item) => item.id !== listingId);
    saveData(data);
    addLog({ type: "warning", action: "Scholarship listing removed", user: adminEmail, metadata: target?.title || listingId });
    return data.recommendedScholarships;
}

export function getUserApplications(email) {
    const data = loadData();
    return data.applications[email] || [];
}

export function createApplication(email, scholarship) {
    const data = loadData();
    const existing = data.applications[email] || [];
    const exists = existing.some((application) => application.sourceId === scholarship.id);

    if (exists) throw new Error("Application already exists for this scholarship.");

    const application = {
        id: createId("app"),
        sourceId: scholarship.id,
        title: scholarship.title,
        deadline: scholarship.deadline,
        amount: scholarship.amount,
        status: "Draft",
        createdAt: new Date().toISOString()
    };

    data.applications[email] = [application, ...existing];
    saveData(data);
    addLog({ type: "success", action: "Scholarship application created", user: email, metadata: scholarship.title });
    return application;
}

export function updateApplicationStatus(email, applicationId, status) {
    const data = loadData();
    data.applications[email] = (data.applications[email] || []).map((application) => (
        application.id === applicationId ? { ...application, status } : application
    ));
    saveData(data);
    addLog({ type: "info", action: `Application status changed to ${status}`, user: email });
    return data.applications[email] || [];
}

export function deleteApplication(email, applicationId) {
    const data = loadData();
    data.applications[email] = (data.applications[email] || []).filter((application) => application.id !== applicationId);
    saveData(data);
    addLog({ type: "warning", action: "Scholarship application deleted", user: email });
    return data.applications[email] || [];
}

export function getAllApplications() {
    const data = loadData();
    const rows = [];
    Object.entries(data.applications || {}).forEach(([userEmail, apps]) => {
        (apps || []).forEach((app) => rows.push({ ...app, userEmail }));
    });
    return rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function updateApplicationStatusByAdmin(applicationId, status, adminEmail = "admin") {
    requireAdminOperation("update student application statuses");
    const data = loadData();
    let updatedUser = null;

    Object.keys(data.applications || {}).forEach((userEmail) => {
        data.applications[userEmail] = (data.applications[userEmail] || []).map((application) => {
            if (application.id === applicationId) {
                updatedUser = userEmail;
                return { ...application, status };
            }
            return application;
        });
    });

    saveData(data);
    addLog({ type: "info", action: `Application status updated to ${status}`, user: adminEmail, metadata: updatedUser || applicationId });
    return getAllApplications();
}

export function getAllApplicationsCount() {
    const data = loadData();
    return Object.values(data.applications).reduce((total, userApps) => total + userApps.length, 0);
}

export function getUsers() {
    const data = loadData();
    return data.users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt
    }));
}

export function createUserByAdmin({ name, email, role, password = "password123" }) {
    requireAdminOperation("manage users");
    const data = loadData();
    const exists = data.users.some((user) => user.email.toLowerCase() === email.toLowerCase());
    if (exists) throw new Error("A user with this email already exists.");

    const newUser = {
        id: createId("user"),
        name,
        email,
        password,
        role,
        status: "Active",
        createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    data.profiles[email] = {
        email,
        fullName: name,
        phone: "",
        country: "",
        education: "Undergraduate",
        fieldOfStudy: "",
        gpa: "",
        bio: ""
    };

    saveData(data);
    addLog({ type: "success", action: "Admin created user", user: email, metadata: role });
    return getUsers();
}

export function updateUserRole(userId, role) {
    requireAdminOperation("manage roles");
    const data = loadData();
    data.users = data.users.map((user) => user.id === userId ? { ...user, role } : user);
    saveData(data);
    return getUsers();
}

export function toggleUserStatus(userId) {
    requireAdminOperation("manage user status");
    const data = loadData();
    data.users = data.users.map((user) => (
        user.id === userId
            ? { ...user, status: user.status === "Active" ? "Inactive" : "Active" }
            : user
    ));
    saveData(data);
    return getUsers();
}

export function deleteUserByAdmin(userId) {
    requireAdminOperation("delete users");
    const data = loadData();
    const target = data.users.find((user) => user.id === userId);
    if (!target) return getUsers();

    data.users = data.users.filter((user) => user.id !== userId);
    delete data.profiles[target.email];
    delete data.settings[target.email];
    delete data.documents[target.email];
    delete data.applications[target.email];

    saveData(data);
    addLog({ type: "warning", action: "Admin deleted user", user: target.email });
    return getUsers();
}

export function getBackups() {
    const data = loadData();
    return data.backups;
}

export function createBackup(type) {
    requireAdminOperation("run backups");
    const data = loadData();
    const session = getSessionUser();
    const backup = {
        id: createId("backup"),
        date: new Date().toISOString(),
        type: type === "full" ? "Full" : "Incremental",
        size: `${Math.floor(Math.random() * 120 + 80)} MB`,
        status: "Success"
    };

    data.backups = [backup, ...data.backups];
    saveData(data);
    addLog({ type: "success", action: "System backup completed", user: session?.email || "admin", metadata: backup.type });
    return data.backups;
}

export function deleteBackup(backupId) {
    requireAdminOperation("delete backups");
    const data = loadData();
    const session = getSessionUser();
    data.backups = data.backups.filter((backup) => backup.id !== backupId);
    saveData(data);
    addLog({ type: "warning", action: "Backup record deleted", user: session?.email || "admin" });
    return data.backups;
}

export function getAdminMetrics() {
    const users = getUsers();
    const activeUsers = users.filter((user) => user.status === "Active").length;
    const allApplications = getAllApplications();
    const pendingReviews = allApplications.filter((item) => ["Draft", "Submitted", "In Review"].includes(item.status)).length;
    const logs = getLogs();

    return {
        activeUsers,
        pendingReviews,
        logsToday: logs.filter((log) => {
            const logDate = new Date(log.timestamp);
            const today = new Date();
            return logDate.toDateString() === today.toDateString();
        }).length
    };
}
