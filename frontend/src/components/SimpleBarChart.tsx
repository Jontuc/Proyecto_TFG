import { Box, Typography } from "@mui/material";

interface Props {
  title: string;
  data: { label: string; value: number }[];
}

const SimpleBarChart = ({ title, data }: Props) => (
  <Box>
    <Typography variant="subtitle1" gutterBottom>{title}</Typography>
    {data.map((item) => (
      <Box key={item.label} display="flex" alignItems="center" mb={1}>
        <Typography variant="body2" width={150}>{item.label}</Typography>
        <Box flexGrow={1} height={10} bgcolor="#e0e0e0" borderRadius={5}>
          <Box
            height="100%"
            borderRadius={5}
            bgcolor="#1976d2"
            width={`${item.value}%`}
          />
        </Box>
        <Typography variant="body2" ml={1}>{item.value}</Typography>
      </Box>
    ))}
  </Box>
);

export default SimpleBarChart;
