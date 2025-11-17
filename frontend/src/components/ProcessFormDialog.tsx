import { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { MonitoredProcess, ProcessCriticality } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: Partial<MonitoredProcess>) => Promise<void> | void;
  initial?: Partial<MonitoredProcess>;
}

const criticalities: ProcessCriticality[] = ["LOW", "MEDIUM", "HIGH"];

const ProcessFormDialog = ({ open, onClose, onSave, initial }: Props) => {
  const [form, setForm] = useState<Partial<MonitoredProcess>>({});

  useEffect(() => {
    setForm(initial ?? {});
  }, [initial]);

  const updateField = (field: keyof MonitoredProcess, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.workspace_name || !form.dataset_name) {
      return;
    }
    await onSave(form);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initial ? "Editar proceso" : "Nuevo proceso"}</DialogTitle>
      <DialogContent dividers>
        <TextField
          label="Nombre"
          fullWidth
          margin="dense"
          required
          value={form.name ?? ""}
          onChange={(event) => updateField("name", event.target.value)}
        />
        <TextField
          label="Workspace"
          fullWidth
          margin="dense"
          required
          value={form.workspace_name ?? ""}
          onChange={(event) => updateField("workspace_name", event.target.value)}
        />
        <TextField
          label="Dataset / Flow"
          fullWidth
          margin="dense"
          required
          value={form.dataset_name ?? ""}
          onChange={(event) => updateField("dataset_name", event.target.value)}
        />
        <TextField
          select
          label="Criticidad"
          fullWidth
          margin="dense"
          value={form.criticality ?? "MEDIUM"}
          onChange={(event) => updateField("criticality", event.target.value)}
        >
          {criticalities.map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Umbral duracion (seg)"
          type="number"
          fullWidth
          margin="dense"
          value={form.max_expected_duration_seconds ?? ""}
          onChange={(event) => updateField("max_expected_duration_seconds", Number(event.target.value))}
        />
        <TextField
          label="Owner email"
          fullWidth
          margin="dense"
          value={form.owner_email ?? ""}
          onChange={(event) => updateField("owner_email", event.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSubmit} variant="contained">
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProcessFormDialog;
