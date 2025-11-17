import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from "@mui/material";
import LoadingState from "../components/LoadingState";
import { AlertEvent, AlertRule, AlertType, MonitoredProcess } from "../types";
import {
  createAlertRule,
  deleteAlertRule,
  fetchAlertEvents,
  fetchAlertRules,
  fetchProcesses,
  updateAlertRule
} from "../services/api";

const alertTypes: AlertType[] = ["ON_FAILURE", "ON_LONG_DURATION", "ON_CONSECUTIVE_ERRORS"];

const AlertsPage = () => {
  const [tab, setTab] = useState(0);
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [events, setEvents] = useState<AlertEvent[]>([]);
  const [processes, setProcesses] = useState<MonitoredProcess[]>([]);
  const [form, setForm] = useState<Partial<AlertRule>>({ alert_type: "ON_FAILURE" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const load = () => {
    setLoading(true);
    Promise.all([fetchAlertRules(), fetchAlertEvents(), fetchProcesses()])
      .then(([rulesResp, eventsResp, processesResp]) => {
        setRules(rulesResp);
        setEvents(eventsResp);
        setProcesses(processesResp);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async () => {
    if (!form.monitored_process_id) return;
    if (form.id) {
      await updateAlertRule(form.id, form);
    } else {
      await createAlertRule(form);
    }
    setForm({ alert_type: "ON_FAILURE" });
    load();
  };

  const handleDelete = async (id: number) => {
    await deleteAlertRule(id);
    load();
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Alertas y reglas
      </Typography>
      <Tabs value={tab} onChange={(_, value) => setTab(value)}>
        <Tab label="Alertas generadas" />
        <Tab label="Reglas" />
      </Tabs>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {tab === 0 && (
        <Paper sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Proceso</TableCell>
                <TableCell>Mensaje</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>{new Date(event.created_at).toLocaleString()}</TableCell>
                  <TableCell>{processes.find((p) => p.id === event.monitored_process_id)?.name ?? "-"}</TableCell>
                  <TableCell>{event.alert_message}</TableCell>
                  <TableCell>{event.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 1 && (
        <Box mt={2}>
          <Box display="flex" gap={2} flexWrap="wrap" mb={2}>
            <TextField
              select
              label="Proceso"
              sx={{ minWidth: 200 }}
              value={form.monitored_process_id ?? ""}
              onChange={(event) => setForm((prev) => ({ ...prev, monitored_process_id: Number(event.target.value) }))}
            >
              {processes.map((process) => (
                <MenuItem key={process.id} value={process.id}>
                  {process.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Tipo"
              sx={{ minWidth: 200 }}
              value={form.alert_type ?? "ON_FAILURE"}
              onChange={(event) => setForm((prev) => ({ ...prev, alert_type: event.target.value as AlertType }))}
            >
              {alertTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Umbral"
              type="number"
              sx={{ minWidth: 200 }}
              value={form.threshold_value ?? ""}
              onChange={(event) => setForm((prev) => ({ ...prev, threshold_value: Number(event.target.value) }))}
            />
            <Button variant="contained" onClick={handleSubmit}>
              {form.id ? "Actualizar" : "Crear"}
            </Button>
          </Box>

          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Proceso</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Umbral</TableCell>
                  <TableCell>Activa</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rules.map((rule) => (
                    <TableRow key={rule.id}>
                    <TableCell>{processes.find((p) => p.id === rule.monitored_process_id)?.name ?? "-"}</TableCell>
                    <TableCell>{rule.alert_type}</TableCell>
                    <TableCell>{rule.threshold_value ?? "-"}</TableCell>
                    <TableCell>{rule.is_active ? "Si" : "No"}</TableCell>
                    <TableCell>
                      <Button size="small" onClick={() => setForm(rule)}>
                        Editar
                      </Button>
                      <Button size="small" color="error" onClick={() => handleDelete(rule.id)}>
                        Eliminar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default AlertsPage;
