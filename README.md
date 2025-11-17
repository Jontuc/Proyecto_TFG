# BI Refresh Monitoring Prototype

Prototipo tecnologico para monitorear, auditar y orquestar procesos de actualizacion de datasets/dataflows (Power BI u otras fuentes).

## Estructura

```
Proyecto_TFG/
|- backend/
|  |- app/
|     |- main.py               # FastAPI + routers
|     |- config.py             # Variables de entorno y CORS
|     |- database.py           # Sesiones SQLAlchemy
|     |- dependencies.py
|     |- models/               # SQLAlchemy models (HU-001 a HU-005)
|     |- schemas/              # Pydantic (requests/responses)
|     |- services/             # Logica de alertas, dashboard y orquestacion
|     |- routers/              # Endpoints por dominio
|- frontend/
|  |- src/
|     |- services/api.ts       # Cliente Axios
|     |- components/           # Formularios, graficos, estados de carga
|     |- pages/                # Dashboard, Procesos, Ejecuciones, Alertas, Orquestacion
```

## Backend

1. Instalar dependencias:
   ```bash
   cd backend
   pip install fastapi uvicorn sqlalchemy pydantic
   ```
2. Variables opcionales (`.env`):
   ```
   DATABASE_URL=sqlite:///./monitoring.db
   CORS_ORIGINS=["http://localhost:5173"]
   ```
3. Ejecutar:
   ```bash
   uvicorn app.main:app --reload
   ```

### Ejemplos de requests/responses

**Crear proceso (`POST /processes`)**
```json
{
  "name": "Ventas Diarias",
  "workspace_name": "Ventas",
  "dataset_name": "DatasetVentas",
  "criticality": "HIGH",
  "max_expected_duration_seconds": 600,
  "owner_email": "analista@empresa.com",
  "is_active": true
}
```
```json
{
  "id": 1,
  "name": "Ventas Diarias",
  "workspace_name": "Ventas",
  "dataset_name": "DatasetVentas",
  "criticality": "HIGH",
  "max_expected_duration_seconds": 600,
  "owner_email": "analista@empresa.com",
  "is_active": true,
  "created_at": "2024-05-20T10:00:00Z",
  "updated_at": "2024-05-20T10:00:00Z"
}
```

**Registrar ejecucion (`POST /executions`)**
```json
{
  "monitored_process_id": 1,
  "start_time": "2024-05-21T04:00:00Z",
  "end_time": "2024-05-21T04:05:00Z",
  "status": "FAILED",
  "error_code": "PBI-500",
  "error_message": "Timeout en Power BI"
}
```
Respuesta (`ExecutionOut`) + alertas registradas en consola.

**Alert rules (`POST /alerts/rules`)**
```json
{
  "monitored_process_id": 1,
  "alert_type": "ON_CONSECUTIVE_ERRORS",
  "threshold_value": 3,
  "is_active": true
}
```

**Dashboard summary (`GET /dashboard/summary?status=FAILED`)**
```json
[
  {
    "process_id": 1,
    "process_name": "Ventas Diarias",
    "criticality": "HIGH",
    "owner_email": "analista@empresa.com",
    "last_execution": {
      "execution_id": 42,
      "start_time": "2024-05-21T04:00:00Z",
      "end_time": "2024-05-21T04:07:00Z",
      "duration_seconds": 420.0,
      "status": "FAILED"
    },
    "success_count": 10,
    "failure_count": 2,
    "running_count": 0
  }
]
```

## Frontend

1. Instalar dependencias:
   ```bash
   cd frontend
   npm install
   ```
2. Ejecutar Vite dev server:
   ```bash
   npm run dev
   ```
3. Configurar `VITE_API_URL` si la API corre en otra URL/puerto.

Las paginas consumen los endpoints requeridos para HU-001 a HU-005 usando Axios, hooks (`useState`, `useEffect`), componentes MUI para tablas, formularios y graficos simples. Los formularios controlados validan campos requeridos antes de enviar.
