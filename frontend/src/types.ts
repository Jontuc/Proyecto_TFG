export type ProcessCriticality = "LOW" | "MEDIUM" | "HIGH";
export type ExecutionStatus = "SUCCESS" | "FAILED" | "RUNNING" | "CANCELLED" | "PENDING";
export type AlertType = "ON_FAILURE" | "ON_LONG_DURATION" | "ON_CONSECUTIVE_ERRORS";
export type AlertStatus = "PENDING" | "SENT" | "ACKNOWLEDGED";
export type OrchestrationCondition = "ALWAYS" | "SUCCESS_ONLY";

export interface MonitoredProcess {
  id: number;
  name: string;
  workspace_name: string;
  dataset_name: string;
  criticality: ProcessCriticality;
  max_expected_duration_seconds?: number | null;
  owner_email?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExecutionLog {
  id: number;
  monitored_process_id: number;
  start_time: string;
  end_time?: string | null;
  duration_seconds?: number | null;
  status: ExecutionStatus;
  error_code?: string | null;
  error_message?: string | null;
  source_system?: string | null;
}

export interface AlertRule {
  id: number;
  monitored_process_id: number;
  alert_type: AlertType;
  threshold_value?: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlertEvent {
  id: number;
  monitored_process_id: number;
  execution_log_id?: number | null;
  alert_rule_id?: number | null;
  alert_message: string;
  status: AlertStatus;
  created_at: string;
}

export interface DashboardProcessSummary {
  process_id: number;
  process_name: string;
  criticality: ProcessCriticality;
  owner_email?: string | null;
  last_execution?: {
    execution_id: number;
    start_time: string;
    end_time?: string | null;
    duration_seconds?: number | null;
    status: ExecutionStatus;
  } | null;
  success_count: number;
  failure_count: number;
  running_count: number;
}

export interface DashboardTimelinePoint {
  date_bucket: string;
  status: ExecutionStatus;
  total: number;
}

export interface OrchestrationRule {
  id: number;
  predecessor_process_id: number;
  successor_process_id: number;
  condition: OrchestrationCondition;
}
