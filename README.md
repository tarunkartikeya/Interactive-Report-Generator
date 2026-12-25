# Interactive-Report-Generator

![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.2-6DB33F?logo=springboot&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Gateway-009688?logo=fastapi&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-JPA-4169E1?logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)

**Live Deployment:** [https://interactive-ui-report-generator.vercel.app](https://interactive-ui-report-generator.vercel.app) *(repository homepage metadata; not live-probed during this audit)*

Interactive-Report-Generator is a polyglot multi-service web application for creating, previewing, exporting, and searching structured reports with feedback annotations. It combines a Spring Boot 3.3.2 core API (PostgreSQL + MongoDB), a Node.js/Express feedback microservice (MongoDB), a FastAPI reverse-proxy gateway, and a React 18 + Vite 5 frontend with Recharts visualizations.

---

## Key Features

- **Report & Template Management (`report_backend`):** Spring Boot CRUD APIs for report templates, generated reports, dashboard configuration, analytics summaries, and user/control-profile management stored in PostgreSQL.
- **Polyglot MongoDB Persistence:** Stores report logs, search query history, and term-frequency representations (`report_embeddings`) in MongoDB from Spring Boot, plus report feedback annotations (`report_feedbacks`) via the Express/Mongoose service.
- **Keyword Cosine-Similarity Search (`EmbeddingUtility.java`):** In-memory bag-of-words term-frequency cosine similarity search across stored reports *(not neural embeddings or TF-IDF — see limitations)*.
- **Interactive React Dashboard (`report_frontend`):** Report builder, preview screen with Recharts visualizations, CSV/JSON client-side download, report history, feedback form, analytics view, control profile manager, and login/signup pages.
- **FastAPI Proxy Gateway (`fastapi_service`):** Routes `/api/feedback*` requests to the Node.js feedback service and `/api/*` requests to the Spring Boot core service.
- **OpenAPI Docs:** `springdoc-openapi-starter-webmvc-ui` 2.6.0 enabled in `report_backend`.

---

## Technology Stack

| Service | Technologies |
|---|---|
| `report_backend` | Java 17, Spring Boot 3.3.2 (`web`, `data-jpa`, `data-mongodb`, `security`, `test`), PostgreSQL driver, Lombok, `jjwt` 0.11.5, `springdoc-openapi` 2.6.0 |
| `fastapi_service` | Python 3, FastAPI 0.109+, Uvicorn 0.24+, Pydantic 2.8+, `httpx`, `pytest` |
| `node_service` | Node.js, Express 4.19, Mongoose 8.4, `cors`, `dotenv` |
| `report_frontend` | React 18.3, Vite 5.2, Tailwind CSS 3.4, Axios, React Router 6.23, Recharts 2.12, Lucide React |

---

## System Architecture

```mermaid
flowchart LR
    UI["React 18 Frontend (:5174)"]
    GW["FastAPI Gateway (:8765)"]
    SB["Spring Boot Core API (:8005*)"]
    NS["Node.js / Express Feedback Service (:5000)"]
    PG[("PostgreSQL (ReportGenerator)")]
    MG[("MongoDB Atlas")]

    UI -->|"/api/* (via Vite proxy)"| GW
    GW -->|"/api/*"| SB
    GW -->|"/api/feedback*"| NS
    SB --> PG
    SB --> MG
    NS --> MG
```

*\*Note: Port values differ across local scripts/configs (`application.properties`: `8005`, `run_backend.ps1` / `vite.config.js` / `.env`: `8000`, `app.py` hardcodes external Railway service URLs).*

### Service Endpoint Summary

- **FastAPI Gateway:** `GET /health`, `ALL /api/feedback{path}`, `ALL /api/{path}`
- **Node.js Feedback Service:** `GET /health`, `GET /api/feedback`, `GET /api/feedback/report/:reportId`, `POST /api/feedback`, `DELETE /api/feedback/:id`
- **Spring Boot Core Service:** `GET /health`, `POST /api/auth/{login,signup}`, `GET /api/dashboard/config`, `GET /api/reports/templates`, `POST /api/reports/create`, `GET /api/reports/history`, `GET|DELETE /api/reports/{id}`, `GET /api/analytics/summary`, `GET /api/logs`, `GET /internal/reports/search-source`, `POST /api/search/semantic`, `GET|DELETE /api/search/history`, `/api/users/**`

---

## Project Structure

```text
Interactive-Report-Generator/
├── fastapi_service/           # Python reverse-proxy gateway & stale pytest suite
│   ├── app.py
│   ├── requirements.txt
│   ├── run_fastapi.ps1
│   └── tests/test_app.py
├── node_service/              # Express + Mongoose feedback microservice
│   ├── package.json
│   └── server.js
├── report_backend/            # Spring Boot 3.3.2 core API
│   ├── src/main/java/com/evaluation/springboot/
│   │   ├── config/            # CorsConfig, SecurityConfig, JwtAuthenticationFilter
│   │   ├── controller/        # Auth, CoreReport, SemanticSearch, User
│   │   ├── dto/
│   │   ├── entity/            # JPA + MongoDB entities
│   │   ├── repository/
│   │   └── util/              # DataSeedInitializer, EmbeddingUtility, JwtUtils
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── report_frontend/           # React 18 + Vite 5 UI + RBAC documentation
│   ├── src/
│   │   ├── components/
│   │   ├── config/accessLevels.js
│   │   ├── context/AuthContext.jsx
│   │   ├── layouts/MainLayout.jsx
│   │   ├── pages/
│   │   ├── services/api.js
│   │   └── utils/accessControl.js
│   ├── RBAC_*.md / IMPLEMENTATION_SUMMARY.md
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Java 17** and **Maven**
- **Python 3** and `pip`
- **Node.js 18+** and `npm`
- **PostgreSQL** (`ReportGenerator` database) and **MongoDB** (local or Atlas)

---

## Installation and Setup

> **Security Warning:** Do not run with the committed credentials. Rotate exposed database/MongoDB Atlas credentials and replace configuration values with environment variables before deploying.

### 1. Start Spring Boot core API

```bash
cd report_backend
mvn spring-boot:run
```

### 2. Start Node.js feedback service

```bash
cd node_service
npm install
npm start
```

### 3. Start FastAPI gateway

```bash
cd fastapi_service
pip install -r requirements.txt
python -m uvicorn app:app --port 8765 --reload
```

### 4. Start React frontend

```bash
cd report_frontend
npm install
npm run dev
```

*(Note: Services were **not executed** during this audit because local PostgreSQL/MongoDB instances were unavailable and committed credentials/ports require cleanup first.)*

---

## Environment Variables

Replace committed `.env` files with safe local configuration:

| Service | Variable | Purpose |
|---|---|---|
| `node_service` | `PORT` | HTTP listen port (default `5000`) |
| `node_service` | `MONGO_URI` | MongoDB connection URI (`mongodb+srv://<user>:<pass>@<cluster>/<db>`) |
| `report_frontend` | `VITE_API_GATEWAY_URL` | Target URL for Vite dev proxy |
| `report_frontend` | `VITE_API_BASE_URL` | Referenced in `src/services/api.js` (unset in `.env`; defaults to `''`) |

---

## Testing and Validation

- **Spring Boot:** No tests (`src/test/` absent).
- **React Frontend:** No tests configured.
- **FastAPI:** `fastapi_service/tests/test_app.py` is **outdated and broken** — it asserts against `/`, `/items`, and `/items/1` from an earlier CRUD scaffold (`Sec913_AcademicProject`) that no longer exists in `fastapi_service/app.py`.

---

## Known Security Issues, Bugs, and Repository Hygiene

1. **Exposed Credentials:** Committed credentials exist in `report_backend/src/main/resources/application.properties`, `node_service/.env`, `node_service/server.js`, `report_backend/README.md`, and compiled copies in `report_backend/target/unpacked/` and `report_frontend/.tmp-jar/`. Rotate all exposed passwords/URIs and remove them from version control.
2. **Hardcoded JWT Secret & Plaintext Passwords:** `JwtUtils.java` hardcodes the HS256 secret; `AuthController.java` and `UserController.java` store and compare passwords in plaintext without `BCryptPasswordEncoder`.
3. **Broken Authorization / RBAC:** Zero `@PreAuthorize`/`@Secured` annotations exist despite `@EnableMethodSecurity`. Signup permits arbitrary `role=ADMIN` / `accessLevel=ELEVATED`. `SecurityConfig.java` exposes `/internal/**` via `permitAll()`. `node_service` has zero authentication and wide-open CORS.
4. **Misleading Search Label:** `EmbeddingUtility.java` performs bag-of-words term-frequency cosine similarity; `AdminAnalytics.jsx` inaccurately refers to "Precomputed TF-IDF vector matrices."
5. **Configuration Mismatches & Dead Code:** Service port mismatches across `application.properties` (`8005`), scripts/Vite (`8000`), and hardcoded Railway URLs in `app.py`. `api.js` reads `VITE_API_BASE_URL` while `.env` sets `VITE_API_GATEWAY_URL`. `accessControl.js` contains a broken relative import (`./accessLevels`). Frontend and backend role/access-level enum strings do not match. `PermissionGuard.jsx`, `AccessLevelComparison.jsx`, and `localAuth.js` are unused.
6. **Severe Git Bloat (No `.gitignore`):** Over 10,700 `node_modules` files, ~118 MB `report_backend/target/`, `dist/`, `.tmp-*` JAR extracts, `.env` files, `__pycache__/`, and `uvicorn.*.log` are committed to git.

---

## Future Improvements

- Add a root `.gitignore`, purge committed `node_modules/`, `target/`, `dist/`, `.tmp-*`, logs, and `.env` files, and rotate all exposed credentials.
- Implement BCrypt hashing, environment-injected JWT secrets, method-level `@PreAuthorize` reading from `SecurityContextHolder`, and authenticated service-to-service calls for `/internal/**` and `node_service`.
- Unify service ports/URLs via environment variables and provide a `docker-compose.yml` for one-command local startup.
- Fix `accessControl.js`, align role/access-level enums, and update `fastapi_service/tests/test_app.py` to test the gateway proxy.
- Note relationship: [Sec913_AcademicProject](https://github.com/tarunkartikeya/Sec913_AcademicProject) is an earlier v1 snapshot of this codebase.

---

## Contributors

- **Bhavana Tarun Bala Anjani Kartikeya** (`tarunkartikeya` / `klu-2500030890`) — sole contributor in git history (2 commits).

---

## License

No `LICENSE` file is currently present in this repository. All rights reserved by the author until a license is added.
