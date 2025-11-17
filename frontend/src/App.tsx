import { AppBar, Box, Button, Container, Toolbar } from "@mui/material";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import ProcessesPage from "./pages/ProcessesPage";
import ExecutionsPage from "./pages/ExecutionsPage";
import AlertsPage from "./pages/AlertsPage";
import OrchestrationPage from "./pages/OrchestrationPage";

const App = () => (
  <BrowserRouter>
    <AppBar position="static">
      <Toolbar>
        <Button color="inherit" component={Link} to="/">Dashboard</Button>
        <Button color="inherit" component={Link} to="/processes">Procesos</Button>
        <Button color="inherit" component={Link} to="/executions">Ejecuciones</Button>
        <Button color="inherit" component={Link} to="/alerts">Alertas</Button>
        <Button color="inherit" component={Link} to="/orchestration">Orquestacion</Button>
      </Toolbar>
    </AppBar>
    <Container maxWidth="xl">
      <Box my={4}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/processes" element={<ProcessesPage />} />
          <Route path="/executions" element={<ExecutionsPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/orchestration" element={<OrchestrationPage />} />
        </Routes>
      </Box>
    </Container>
  </BrowserRouter>
);

export default App;
