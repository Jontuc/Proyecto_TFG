# BI Refresh Monitoring Prototype

Prototipo tecnologico para monitorear, auditar y orquestar procesos de actualizacion de datasets/dataflows (Power BI u otras fuentes). El proyecto ya esta versionado con Git (`git init` y primer commit listos) para que solo tengas que agregar tu remoto de GitHub y publicar.

## Requerimientos

- **Sistema operativo:** Windows 10/11, macOS o Linux.
- **Git** 2.30+ para versionado y despliegue en GitHub.
- **Python** 3.11+ con `pip`.
- **Node.js** 18+ y `npm` 9+.
- Opcional: entorno virtual (`python -m venv .venv`) y gestor de paquetes como `pipx` o `poetry`.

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

## Puesta en marcha

1. **Clonar o descargar el repositorio**
   ```bash
   git clone <tu-remote.git> bi-monitor
   cd bi-monitor
   ```
   > Si estas trabajando en este directorio ya inicializado, solo agrega tu remoto de GitHub:
   > ```bash
   > git remote add origin https://github.com/<usuario>/<repo>.git
   > git push -u origin master
   > ```

2. **Configurar variables de entorno**
   - Copiar un archivo `.env` (en `backend/`) con:
     ```
     DATABASE_URL=sqlite:///./monitoring.db
     CORS_ORIGINS=["http://localhost:5173"]
     ```
   - Para SQL Server reemplaza `DATABASE_URL` por la cadena correspondiente (por ejemplo `mssql+pyodbc://user:pwd@host/db?driver=ODBC+Driver+18+for+SQL+Server`).

3. **Instalar dependencias del backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate  # Linux/macOS: source .venv/bin/activate
   pip install fastapi uvicorn sqlalchemy pydantic
   ```
   (Agrega otras dependencias como `alembic`, `python-dotenv`, etc., segun necesidades).

4. **Inicializar la base de datos y lanzar FastAPI**
   ```bash
   uvicorn app.main:app --reload
   ```
   - El `startup` del proyecto crea las tablas automaticamente; para entornos productivos agrega Alembic y corre `alembic upgrade head`.
   - API disponible en `http://localhost:8000`.

5. **Instalar dependencias del frontend**
   ```bash
   cd ../frontend
   npm install
   ```

6. **Levantar Vite + React**
   ```bash
   npm run dev
   ```
   - Interfaz disponible en `http://localhost:5173`.
   - Configura `VITE_API_URL` en `.env` (frontend) si la API corre en otro host/puerto.

7. **Workflow de versionado habitual**
   ```bash
   git status
   git add <archivos>
   git commit -m "feat: descripcion"
   git push origin master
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

## Resumen Frontend

Las paginas consumen los endpoints requeridos para HU-001 a HU-005 usando Axios, hooks (`useState`, `useEffect`), componentes MUI para tablas, formularios y graficos simples. Los formularios controlados validan campos requeridos antes de enviar.
