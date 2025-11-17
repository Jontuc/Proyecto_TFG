import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { MonitoredProcess } from "../types";
import { createProcess, deleteProcess, fetchProcesses, updateProcess } from "../services/api";
import LoadingState from "../components/LoadingState";
import ProcessFormDialog from "../components/ProcessFormDialog";

const ProcessesPage = () => {
  const [processes, setProcesses] = useState<MonitoredProcess[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<MonitoredProcess | null>(null);

  const load = () => {
    setLoading(true);
    fetchProcesses()
      .then(setProcesses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (payload: Partial<MonitoredProcess>) => {
    if (selected) {
      await updateProcess(selected.id, payload);
    } else {
      await createProcess(payload);
    }
    setDialogOpen(false);
    setSelected(null);
    load();
  };

  const handleDelete = async (id: number) => {
    await deleteProcess(id);
    load();
  };

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Procesos monitoreados
      </Typography>
      <Button variant="contained" onClick={() => setDialogOpen(true)}>
        Nuevo proceso
      </Button>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingState />
      ) : (
        <Paper sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Workspace</TableCell>
                <TableCell>Dataset</TableCell>
                <TableCell>Criticidad</TableCell>
                <TableCell>Owner</TableCell>
                <TableCell>Activo</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {processes.map((process) => (
                <TableRow key={process.id}>
                  <TableCell>{process.name}</TableCell>
                  <TableCell>{process.workspace_name}</TableCell>
                  <TableCell>{process.dataset_name}</TableCell>
                  <TableCell>{process.criticality}</TableCell>
                  <TableCell>{process.owner_email ?? "-"}</TableCell>
                  <TableCell>{process.is_active ? "Si" : "No"}</TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelected(process);
                        setDialogOpen(true);
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(process.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      <ProcessFormDialog
        open={dialogOpen}
        initial={selected ?? undefined}
        onClose={() => {
          setDialogOpen(false);
          setSelected(null);
        }}
        onSave={handleSave}
      />
    </>
  );
};

export default ProcessesPage;
