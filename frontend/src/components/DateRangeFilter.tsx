import { Grid, TextField } from "@mui/material";

interface Props {
  fromDate?: string;
  toDate?: string;
  onChange: (field: "fromDate" | "toDate", value: string) => void;
}

const DateRangeFilter = ({ fromDate, toDate, onChange }: Props) => (
  <Grid container spacing={2}>
    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        type="date"
        label="Desde"
        InputLabelProps={{ shrink: true }}
        value={fromDate ?? ""}
        onChange={(event) => onChange("fromDate", event.target.value)}
      />
    </Grid>
    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        type="date"
        label="Hasta"
        InputLabelProps={{ shrink: true }}
        value={toDate ?? ""}
        onChange={(event) => onChange("toDate", event.target.value)}
      />
    </Grid>
  </Grid>
);

export default DateRangeFilter;
