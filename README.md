# 🏐 VolleyStats - Sistema de Estadísticas de Vóley

Sistema web para registrar y analizar estadísticas de partidos de vóley en tiempo real.

## 📋 Características

- **Gestión de temporadas**: Organizá tus datos por temporada
- **Gestión de equipos**: Creá y administrá tus equipos
- **Gestión de jugadores**: Registrá jugadores con posición y número
- **Registro en vivo**: Registrá acciones durante el partido con botones táctiles optimizados
- **Estadísticas automáticas**: Cálculo automático de stats individuales y grupales
- **Dashboard con gráficos**: Visualizá el rendimiento con gráficos interactivos
- **Responsive y Mobile-First**: Funciona en notebook, tablet y celular

## 🛠️ Tecnologías

### Backend
- Node.js
- Express.js
- TypeScript
- SQLite3 (better-sqlite3)

### Frontend
- React 18
- TypeScript
- Bootstrap 5 + React-Bootstrap
- React Router v6
- Recharts (gráficos)
- Axios (HTTP client)
- Vite (bundler)

## 🚀 Instalación

### Requisitos previos
- Node.js 18 o superior
- npm 9 o superior

### Pasos

1. **Clonar/descargar el proyecto**

2. **Instalar todas las dependencias:**
```bash
npm run install:all
```

3. **Ejecutar en modo desarrollo:**
```bash
npm run dev
```

Esto inicia ambos servidores:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173

## 📁 Estructura del Proyecto

```
├── server/                  # Backend (Express + SQLite)
│   └── src/
│       ├── controllers/     # Lógica de negocio
│       ├── db/              # Base de datos y migraciones
│       ├── middleware/       # Middleware de Express
│       ├── routes/          # Definición de rutas API
│       ├── types/           # Tipos TypeScript
│       ├── app.ts           # Configuración de Express
│       └── server.ts        # Punto de entrada
│
├── client/                  # Frontend (React + Bootstrap)
│   └── src/
│       ├── components/      # Componentes reutilizables
│       │   ├── common/      # Navbar, Loading, etc.
│       │   ├── teams/       # Componentes de equipos
│       │   ├── players/     # Componentes de jugadores
│       │   ├── matches/     # Componentes de partidos
│       │   ├── tracker/     # Registro en vivo
│       │   ├── stats/       # Estadísticas
│       │   └── dashboard/   # Dashboard
│       ├── pages/           # Vistas/Páginas
│       ├── services/        # Servicios API
│       ├── hooks/           # Hooks personalizados
│       └── types/           # Tipos TypeScript
│
└── package.json             # Scripts globales
```

## 🏗️ API REST

### Endpoints principales

| Recurso | Base URL | Operaciones |
|---------|----------|-------------|
| Temporadas | `/api/seasons` | CRUD |
| Equipos | `/api/teams` | CRUD + jugadores |
| Jugadores | `/api/players` | CRUD + stats |
| Partidos | `/api/matches` | CRUD + estado + lineup |
| Acciones | `/api/actions` | Crear, listar, deshacer |
| Estadísticas | `/api/stats` | Dashboard, equipo, jugador |

## 🏐 Registro en Vivo

El sistema de registro en vivo está optimizado para uso táctil durante los partidos:

1. **Seleccionar jugador** → Botones con número y nombre
2. **Seleccionar acción** → Saque, Recepción, Ataque, Bloqueo, Defensa
3. **Seleccionar resultado** → Según la acción seleccionada

### Acciones y resultados

| Acción | Resultados posibles |
|--------|-------------------|
| Saque | Ace, Positivo, Error |
| Recepción | Excelente, Positiva, Regular, Error |
| Ataque | Punto, Continúa, Error |
| Bloqueo | Punto, Toque, Error |
| Defensa | Positiva, Negativa |

## 📊 Estadísticas

El sistema calcula automáticamente:
- Efectividad de saque (% de aces)
- Efectividad de ataque (% de puntos)
- Recepción positiva (% excelente + positiva)
- Puntos de bloqueo
- Errores por categoría
- Rankings de jugadores

## 🗺️ Roadmap

- [x] V1: CRUD + Registro + Estadísticas básicas
- [ ] V2: Gráficos avanzados + Exportar Excel/PDF
- [ ] V3: Usuarios + Login + Roles
- [ ] V4: Sincronización en la nube
- [ ] V5: Aplicación Android nativa

## 📄 Licencia

Uso privado.
