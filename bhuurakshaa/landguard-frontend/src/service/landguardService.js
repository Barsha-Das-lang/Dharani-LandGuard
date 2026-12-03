import api from "./api";

// LANDOWNERS
export const getOwners = () => api.get("/owners");

export const getOwnerById = (id) => api.get(`/owners/${id}`);

export const createOwner = (data) => api.post("/owners", data);

// LAND RECORDS
export const getPlots = () => api.get("/plots");

export const getPlotById = (id) => api.get(`/plots/${id}`);

// MUTATIONS
export const getMutations = () => api.get("/mutations");

export const getHighRiskMutations = () => api.get("/mutations/high-risk");

export const createMutation = (data) => api.post("/mutations", data);

// ALERTS
export const getAlerts = () => api.get("/alerts");

export const getActiveAlerts = () => api.get("/alerts/active");

export const createAlert = (data) => api.post("/alerts", data);

// DISPUTES
export const getDisputes = () => api.get("/disputes");

export const createDispute = (data) => api.post("/disputes", data);

// AUDIT LOGS
export const getAuditLogs = () => api.get("/audit-logs");

export const verifyAuditLogs = () => api.get("/audit-logs/verify");

// DASHBOARD
export const getDashboardStats = () => api.get("/dashboard/stats");
