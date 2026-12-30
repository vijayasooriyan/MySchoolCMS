# My School Website and CMS

My School is a fictional school website with an administrator CMS. The public website displays school information and published content in English, Tamil, and Sinhala. Administrators can manage content, media, school settings, and admission enquiries.

All school names, people, events, and documents included in the repository are demonstration material. Replace them with approved school content before using this project as a real school website.

## Technology

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express, Mongoose, MongoDB
- **Authentication:** JWT and bcryptjs
- **Media:** Multer and Cloudinary

## Repository layout

- `school-cms-frontend/` — public website and admin interface
- `school-cms-backend/` — REST API, authentication, database models, and media services
- `docs/` — API reference, testing notes, project audits, and sample Postman collection

## Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally or a MongoDB connection string
- Cloudinary account and credentials for real media uploads (optional for running the website)

## First-time setup

### 1. Configure the backend

From the repository root, open a PowerShell terminal:

```powershell
Set-Location .\school-cms-backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `school-cms-backend\.env` and set:

- `MONGO_URI` — MongoDB connection string.
- `JWT_SECRET` — a private, randomly generated secret with at least 32 characters.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` — credentials for the initial administrator.
- `CLIENT_ORIGIN` — comma-separated frontend origins. The example includes the local Vite development and preview origins.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` — required only for media uploads.

Keep `.env` private and do not commit it. The example values are not production credentials.

Install backend dependencies:

```powershell
npm install
```

Create the initial admin account and, if desired, populate the database with fictional demo content:

```powershell
npm run seed:admin
npm run seed:data
```

`seed:admin` requires `ADMIN_EMAIL` and `ADMIN_PASSWORD`. If that email already exists, it leaves the existing account unchanged. `seed:data` inserts or updates the sample settings, media records, and content; it does not clear the database.

### 2. Configure the frontend

Open a second PowerShell terminal from the repository root:

```powershell
Set-Location .\school-cms-frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
```

The default `VITE_API_URL` in `school-cms-frontend\.env.example` points to `http://localhost:5000/api`. Change it if the backend uses another URL. Frontend environment variables are included in the browser build; do not put secrets in them.

## Run locally

Start MongoDB before starting the API. Run the backend and frontend in separate terminals, and leave both terminals open.

**Terminal 1 — backend**, from the repository root:

```powershell
Set-Location .\school-cms-backend
npm run dev
```

**Terminal 2 — frontend**, from the repository root:

```powershell
Set-Location .\school-cms-frontend
npm run dev
```

Open the public website at <http://localhost:5173>.

The administrator sign-in page is <http://localhost:5173/admin/login>. Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in the backend `.env`.

The backend API base URL is <http://localhost:5000/api>; its health endpoint is <http://localhost:5000/api/health>.

Run only one frontend dev server for this project at a time. `npm start` in the frontend folder is an alias for Vite as well, so do not run it alongside `npm run dev`. If Vite reports a command-lock error, an existing Vite server may already be available at <http://localhost:5173>; reuse it or stop it in the terminal that started it before launching another.

## Useful commands

Run each command from its corresponding project folder.

### Backend (`school-cms-backend`)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with automatic restart during development |
| `npm start` | Start the API |
| `npm test` | Run backend API integration tests |
| `node --check server.js` | Check server JavaScript syntax |
| `npm run seed:admin` | Create the configured administrator if it does not already exist |
| `npm run seed:data` | Insert or update fictional demonstration content |
| `npm run generate:pdf` | Generate the sample PDFs in the frontend public documents folder |

### Frontend (`school-cms-frontend`)

| Command | Purpose |
| --- | --- |
| `npm run dev` or `npm start` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally, normally at <http://localhost:4173> |

The backend API tests use the separate MongoDB database `school-cms-audit` and clear their test collections before running. Do not change the test connection to a database containing data you need to preserve.

## Media uploads

Real image and PDF uploads require valid Cloudinary credentials in the backend `.env`. The API accepts JPEG, PNG, WebP, and PDF files. Images are limited to 5 MB; PDFs are limited to 10 MB. Without Cloudinary configuration, the rest of the site and CMS can run, but uploads will return a configuration error.

## API and project documentation

- [API documentation](docs/API_DOCUMENTATION.md)
- [Postman collection](docs/My-School-CMS.postman_collection.json)
- [Testing report](docs/TESTING_REPORT.md)
- [Project audit](docs/PROJECT_AUDIT.md)
- [Requirement audit](docs/REQUIREMENT_AUDIT.md)
- [Image assets](docs/IMAGE_ASSETS.md)

## Deployment notes

1. Set production backend environment variables, including a strong `JWT_SECRET`, MongoDB URI, and the exact trusted frontend origins in `CLIENT_ORIGIN`.
2. Set `VITE_API_URL` to the deployed API base URL before building the frontend.
3. Build the frontend with `npm run build` from `school-cms-frontend`.
4. Serve the generated `dist/` directory from a static host and configure a history fallback so React Router routes load directly.
5. Use HTTPS and configure Cloudinary for production media uploads.

For local Vite preview, allow `http://localhost:4173` (or the selected preview origin) in the backend `CLIENT_ORIGIN`.
