import axios from "axios";
import {
  AlertEvent,
  AlertRule,
  DashboardProcessSummary,
  DashboardTimelinePoint,
  ExecutionLog,
  MonitoredProcess,
  OrchestrationRule
} from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000"
});

export const fetchProcesses = (params?: Record<string, string | number | boolean>) =>
  api.get<MonitoredProcess[]>("/processes", { params }).then((res) => res.data);

export const createProcess = (payload: Partial<MonitoredProcess>) =>
  api.post<MonitoredProcess>("/processes", payload).then((res) => res.data);

export const updateProcess = (id: number, payload: Partial<MonitoredProcess>) =>
  api.put<MonitoredProcess>(`/processes/${id}`, payload).then((res) => res.data);

export const deleteProcess = (id: number) =>
  api.delete<MonitoredProcess>(`/processes/${id}`).then((res) => res.data);

export const fetchExecutions = (params?: Record<string, string | number | undefined>) =>
  api.get<ExecutionLog[]>("/executions", { params }).then((res) => res.data);

export const fetchDashboardSummary = (params?: Record<string, string | number | undefined>) =>
  api.get<DashboardProcessSummary[]>("/dashboard/summary", { params }).then((res) => res.data);

export const fetchTimeline = (days = 7) =>
  api.get<DashboardTimelinePoint[]>("/dashboard/timeline", { params: { days } }).then((res) => res.data);

export const fetchAlertRules = () => api.get<AlertRule[]>("/alerts/rules").then((res) => res.data);
export const createAlertRule = (payload: Partial<AlertRule>) =>
  api.post<AlertRule>("/alerts/rules", payload).then((res) => res.data);
export const updateAlertRule = (id: number, payload: Partial<AlertRule>) =>
  api.put<AlertRule>(`/alerts/rules/${id}`, payload).then((res) => res.data);
export const deleteAlertRule = (id: number) =>
  api.delete<AlertRule>(`/alerts/rules/${id}`).then((res) => res.data);

export const fetchAlertEvents = () => api.get<AlertEvent[]>("/alerts").then((res) => res.data);

export const fetchOrchestrationRules = () =>
  api.get<OrchestrationRule[]>("/orchestration-rules").then((res) => res.data);
export const createOrchestrationRule = (payload: Partial<OrchestrationRule>) =>
  api.post<OrchestrationRule>("/orchestration-rules", payload).then((res) => res.data);
export const deleteOrchestrationRule = (id: number) =>
  api.delete<OrchestrationRule>(`/orchestration-rules/${id}`).then((res) => res.data);
