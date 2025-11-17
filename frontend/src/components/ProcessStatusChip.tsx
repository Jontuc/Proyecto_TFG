import { Chip } from "@mui/material";
import { ExecutionStatus } from "../types";

const colorByStatus: Record<ExecutionStatus, "default" | "success" | "error" | "warning" | "info"> = {
  SUCCESS: "success",
  FAILED: "error",
  RUNNING: "info",
  CANCELLED: "warning",
  PENDING: "default"
};

const ProcessStatusChip = ({ status }: { status: ExecutionStatus }) => (
  <Chip label={status} color={colorByStatus[status]} size="small" />
);

export default ProcessStatusChip;
