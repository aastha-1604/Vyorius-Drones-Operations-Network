<h1 align="center">
  <strong>Vyorius | DroneConnect | Drone Operations & Collaboration Platform</strong>
</h1>

A full-stack B2B drone operations and collaboration platform designed to streamline cross-company partnerships, mission management and data-driven fleet intelligence.

Built using React.js, TypeScript, Node.js and Express.js, DroneConnect integrates operational analytics with an interactive workspace for drone companies and operators.

## Business Problem

The drone industry faces several operational challenges:

- Fragmented drone operations across manufacturers and service providers.
- Limited visibility into potential collaboration opportunities.
- Inefficient mission planning and operational coordination.
- Difficulty monitoring fleet performance and operational KPIs.
- Lack of centralized, data-driven decision-making systems.

DroneConnect addresses these challenges through a unified operations and collaboration platform.

## Key Features

### Operations Overview

- Centralized operational dashboard.
- Interactive KPI cards and performance visualizations.
- Overview of partner companies, fleet capacity and mission activity.

### Partner Discovery & Collaboration

- Searchable directory of drone service providers.
- Sector-based filtering and capability discovery.
- Company profiles with fleet size, location and operational expertise.
- Collaboration request management and persistent local storage.

### Mission Management

- Create, update and delete operational missions.
- Monitor mission progress and execution status.
- Filter missions based on operational requirements.
- Manage mission assignments across partner companies.

### Fleet Intelligence & Analytics

- Analysis of 15,000+ simulated mission records across 680 drones.
- Historical operational analysis covering 2021–2026.
- Revenue trends and gross margin analysis.
- Mission delay and failure analysis.
- Manufacturer-wise performance comparison.
- Maintenance requirement monitoring.
- Interactive charts and year-based filtering.

## Technology Stack

| Technology | Application |
|---|---|
| React.js | Component-based frontend development |
| TypeScript | Type safety and structured data models |
| Node.js | Server-side JavaScript runtime |
| Express.js | REST API development |
| Vite | Frontend development and build tooling |
| CSS | Responsive user interface |
| Python | Data processing and analytics |
| SQL | Data querying and operational analysis |
| JSON | Persistent workspace storage |
| CSV | Historical operational datasets |
| HTML | Original interactive analytics dashboard |
| Git & GitHub | Version control |

## System Architecture

```text
User / Drone Operator
          |
          v
React.js + TypeScript Frontend
          |
          | HTTP Requests / JSON Responses
          v
Node.js + Express.js Backend
          |
          +----------------------+
          |                      |
          v                      v
JSON Workspace Storage    Historical CSV Data
          |                      |
          v                      v
Partners & Missions       Operational Analytics
```

The application follows a modular client-server architecture, separating frontend presentation, backend business logic and data storage.

## Core Technical Concepts

- Component-based architecture
- React Hooks: useState and useEffect
- TypeScript interfaces and type safety
- RESTful API development
- CRUD operations
- Asynchronous programming
- Client-server communication
- State management
- Dynamic rendering and conditional filtering
- Persistent file-based storage
- Data aggregation and KPI computation
- Backend unit testing

## Project Structure

```text
DroneConnect/
|
|-- frontend/
|   |-- src/
|   |   |-- App.tsx
|   |   |-- Charts.tsx
|   |   |-- main.tsx
|   |   |-- types.ts
|   |   |-- api.ts
|   |   |-- style.css
|   |-- index.html
|   |-- tsconfig.json
|   |-- vite.config.ts
|
|-- backend/
|   |-- server.js
|   |-- store.js
|   |-- analytics.js
|   |-- seed.json
|   |-- store.test.js
|
|-- dashboard/
|-- data/
|-- python/
|-- notebooks/
|-- sql/
|-- sql_outputs/
|-- images/
|-- docs/
|-- scripts/
|-- package.json
|-- README.md
```

## Installation & Setup

### Prerequisites

- Node.js 22.12 or newer
- npm
- Git
- VS Code or another code editor

### Clone the Repository

```bash
git clone https://github.com/Aastha-1605/Vyorius-drone-operations-analytics.git
```

### Navigate to the Project Directory

```bash
cd Vyorius-drone-operations-analytics
```

### Install Dependencies

```bash
npm install
```

### Run the Application

```bash
npm run dev
```

The frontend and backend services will start simultaneously.

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health Check | http://localhost:5000/api/health |
| Analytics API | http://localhost:5000/api/analytics |

## Business Value

DroneConnect explores how a unified digital platform can help drone businesses:

- Discover relevant operational partners.
- Coordinate cross-company missions.
- Improve visibility into operational performance.
- Identify maintenance and operational inefficiencies.
- Support data-driven resource allocation.
- Reduce fragmentation across the drone ecosystem.

## Future Enhancements

- User authentication and role-based access control.
- PostgreSQL or MongoDB database integration.
- Real-time drone telemetry integration.
- AI-powered partner recommendations.
- Predictive maintenance using machine learning.
- Automated mission scheduling.
- Live GPS tracking and geospatial visualization.
- Cloud deployment and scalable infrastructure.

## Project Context

DroneConnect is an independent full-stack portfolio extension of the Vyorius Drone Operations Analytics project. The platform uses synthetic historical operational data and illustrative company profiles. Collaboration requests and mission records are stored locally, and the application does not directly control physical drones.

## Author

**Aastha Singh**

B.Tech – Electronics and Communication Engineering (IoT)

Netaji Subhas University of Technology (NSUT)

[GitHub Profile](https://github.com/Aastha-1605)
