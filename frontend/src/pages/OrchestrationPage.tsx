import { useEffect, useState } from "react";
import {
  Button,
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
import LoadingState from "../components/LoadingState";
import { MonitoredProcess, OrchestrationCondition, OrchestrationRule } from "../types";
import { createOrchestrationRule, deleteOrchestrationRule, fetchOrchestrationRules, fetchProcesses } from "../services/api";

const conditions: OrchestrationCondition[] = ["SUCCESS_ONLY", "ALWAYS"];

const OrchestrationPage = () => {
  const [rules, setRules] = useState<OrchestrationRule[]>([]);
  const [processes, setProcesses] = useState<MonitoredProcess[]>([]);
  const [form, setForm] = useState<Partial<OrchestrationRule>>({ condition: "SUCCESS_ONLY" });
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([fetchOrchestrationRules(), fetchProcesses()])
      .then(([rulesResp, processesResp]) => {
        setRules(rulesResp);
        setProcesses(processesResp);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async () => {
    if (!form.predecessor_process_id || !form.successor_process_id) return;
    await createOrchestrationRule(form);
    setForm({ condition: "SUCCESS_ONLY" });
    load();
  };

  const handleDelete = async (id: number) => {
    await deleteOrchestrationRule(id);
    load();
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Orquestacion basica
      </Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Crear regla</Typography>
        <TextField
          select
          label="Proceso predecesor"
          sx={{ mr: 2, minWidth: 220 }}
          value={form.predecessor_process_id ?? ""}
          onChange={(event) => setForm((prev) => ({ ...prev, predecessor_process_id: Number(event.target.value) }))}
        >
          {processes.map((process) => (
            <MenuItem key={process.id} value={process.id}>
              {process.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Proceso sucesor"
          sx={{ mr: 2, minWidth: 220 }}
          value={form.successor_process_id ?? ""}
          onChange={(event) => setForm((prev) => ({ ...prev, successor_process_id: Number(event.target.value) }))}
        >
          {processes.map((process) => (
            <MenuItem key={process.id} value={process.id}>
              {process.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Condicion"
          sx={{ mr: 2, minWidth: 220 }}
          value={form.condition ?? "SUCCESS_ONLY"}
          onChange={(event) => setForm((prev) => ({ ...prev, condition: event.target.value as OrchestrationCondition }))}
        >
          {conditions.map((condition) => (
            <MenuItem key={condition} value={condition}>
              {condition}
            </MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={handleSubmit}>
          Guardar
        </Button>
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Predecesor</TableCell>
              <TableCell>Sucesor</TableCell>
              <TableCell>Condicion</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell>{processes.find((p) => p.id === rule.predecessor_process_id)?.name ?? "-"}</TableCell>
                <TableCell>{processes.find((p) => p.id === rule.successor_process_id)?.name ?? "-"}</TableCell>
                <TableCell>{rule.condition}</TableCell>
                <TableCell>
                  <Button color="error" onClick={() => handleDelete(rule.id)}>
                    Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
};

export default OrchestrationPage;
