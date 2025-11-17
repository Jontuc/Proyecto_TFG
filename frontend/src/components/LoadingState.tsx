import { Box, CircularProgress, Typography } from "@mui/material";

const LoadingState = ({ label = "Cargando..." }: { label?: string }) => (
  <Box display="flex" alignItems="center" gap={1.5} mt={2}>
    <CircularProgress size={20} />
    <Typography variant="body2">{label}</Typography>
  </Box>
);

export default LoadingState;
