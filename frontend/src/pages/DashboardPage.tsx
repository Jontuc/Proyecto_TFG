import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, Grid, MenuItem, TextField, Typography } from "@mui/material";
import LoadingState from "../components/LoadingState";
import ProcessStatusChip from "../components/ProcessStatusChip";
import SimpleBarChart from "../components/SimpleBarChart";
import { DashboardProcessSummary, ExecutionStatus } from "../types";
import { fetchDashboardSummary, fetchTimeline } from "../services/api";

const DashboardPage = () => {
  const [summary, setSummary] = useState<DashboardProcessSummary[]>([]);
  const [timeline, setTimeline] = useState<{ label: string; value: number }[]>([]);
  const [statusFilter, setStatusFilter] = useState<ExecutionStatus | "">("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchDashboardSummary(statusFilter ? { status: statusFilter } : undefined)
      .then(setSummary)
      .finally(() => setLoading(false));
    fetchTimeline().then((points) =>
      setTimeline(points.map((point) => ({ label: `${point.date_bucket} (${point.status})`, value: point.total })))
    );
  }, [statusFilter]);

  const totals = useMemo(
    () =>
      summary.reduce(
        (acc, item) => ({
          ok: acc.ok + item.success_count,
          errors: acc.errors + item.failure_count,
          running: acc.running + item.running_count
        }),
        { ok: 0, errors: 0, running: 0 }
      ),
    [summary]
  );

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Dashboard de monitoreo
      </Typography>
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Ejecuciones OK</Typography>
              <Typography variant="h3">{totals.ok}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Ejecuciones con error</Typography>
              <Typography variant="h3">{totals.errors}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Ejecuciones en curso</Typography>
              <Typography variant="h3">{totals.running}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TextField
        select
        label="Estado"
        sx={{ mb: 2 }}
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value as ExecutionStatus | "")}
      >
        <MenuItem value="">Todos</MenuItem>
        {["SUCCESS", "FAILED", "RUNNING", "PENDING"].map((status) => (
          <MenuItem key={status} value={status}>
            {status}
          </MenuItem>
        ))}
      </TextField>

      {loading ? (
        <LoadingState />
      ) : (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SimpleBarChart title="Ejecuciones recientes" data={timeline} />
          </Grid>
          <Grid item xs={12} md={6}>
            {summary.map((item) => (
              <Card key={item.process_id} sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6">{item.process_name}</Typography>
                  {item.last_execution && <ProcessStatusChip status={item.last_execution.status} />}
                  <Typography variant="body2">Criticidad: {item.criticality}</Typography>
                  <Typography variant="body2">Owner: {item.owner_email ?? "-"}</Typography>
                  <Typography variant="body2">
                    Ultima ejecucion:{" "}
                    {item.last_execution ? new Date(item.last_execution.start_time).toLocaleString() : "Sin datos"}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default DashboardPage;
