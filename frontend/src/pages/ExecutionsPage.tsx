import { useEffect, useState } from "react";
import {
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import DateRangeFilter from "../components/DateRangeFilter";
import LoadingState from "../components/LoadingState";
import { ExecutionLog, ExecutionStatus, MonitoredProcess } from "../types";
import { fetchExecutions, fetchProcesses } from "../services/api";

const ExecutionsPage = () => {
  const [executions, setExecutions] = useState<ExecutionLog[]>([]);
  const [processes, setProcesses] = useState<MonitoredProcess[]>([]);
  const [filters, setFilters] = useState<{ processId?: string; status?: ExecutionStatus | ""; fromDate?: string; toDate?: string }>({});
  const [loading, setLoading] = useState(false);

  const loadExecutions = () => {
    setLoading(true);
    fetchExecutions({
      process_id: filters.processId,
      status: filters.status,
      start_date: filters.fromDate,
      end_date: filters.toDate
    })
      .then(setExecutions)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProcesses().then(setProcesses);
  }, []);

  useEffect(() => {
    loadExecutions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Ejecuciones
      </Typography>
      <DateRangeFilter
        fromDate={filters.fromDate}
        toDate={filters.toDate}
        onChange={(field, value) =>
          setFilters((prev) => ({
            ...prev,
            [field]: value
          }))
        }
      />
      <TextField
        select
        label="Proceso"
        sx={{ mt: 2, mr: 2 }}
        value={filters.processId ?? ""}
        onChange={(event) => setFilters((prev) => ({ ...prev, processId: event.target.value }))}
      >
        <MenuItem value="">Todos</MenuItem>
        {processes.map((process) => (
          <MenuItem key={process.id} value={process.id}>
            {process.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Estado"
        sx={{ mt: 2 }}
        value={filters.status ?? ""}
        onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value as ExecutionStatus }))}
      >
        <MenuItem value="">Todos</MenuItem>
        {["SUCCESS", "FAILED", "RUNNING", "CANCELLED"].map((status) => (
          <MenuItem key={status} value={status}>
            {status}
          </MenuItem>
        ))}
      </TextField>

      {loading ? (
        <LoadingState />
      ) : (
        <Paper sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Proceso</TableCell>
                <TableCell>Inicio</TableCell>
                <TableCell>Fin</TableCell>
                <TableCell>Duracion (s)</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Error</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {executions.map((execution) => (
                <TableRow key={execution.id}>
                  <TableCell>{processes.find((p) => p.id === execution.monitored_process_id)?.name ?? execution.monitored_process_id}</TableCell>
                  <TableCell>{new Date(execution.start_time).toLocaleString()}</TableCell>
                  <TableCell>{execution.end_time ? new Date(execution.end_time).toLocaleString() : "-"}</TableCell>
                  <TableCell>{execution.duration_seconds?.toFixed(1) ?? "-"}</TableCell>
                  <TableCell>{execution.status}</TableCell>
                  <TableCell>{execution.error_message ?? "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </>
  );
};

export default ExecutionsPage;
