# My School Website and CMS

A complete MERN school website and multilingual content-management system for fictional My School.

## Technology
- React, Vite, Tailwind CSS, React Router, Axios, Lucide React
- Node.js, Express, MongoDB, Mongoose
- JWT, bcryptjs, express-validator, rate limiting
- Cloudinary and Multer for validated media uploads

## Structure
- `school-cms-frontend/` public website and administration dashboard
- `school-cms-backend/` REST API, database models, authentication and media services
- `docs/` API and testing documentation

## Requirements
- Node.js 20+
- MongoDB running locally or a MongoDB connection string
- Cloudinary account for real media uploads

## Backend setup
```powershell
cd school-cms-backend
cp .env.example .env
npm install
npm run seed:admin
npm run seed:data
npm run dev
```

Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and Cloudinary credentials in `.env`. Never commit `.env`.

## Frontend setup
```powershell
cd school-cms-frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000/api`.

## API
See [API documentation](docs/API_DOCUMENTATION.md).

## Testing
- Frontend: `npm run build`
- Backend syntax: `node --check server.js`
- API: import `docs/My-School-CMS.postman_collection.json` into Postman and test against the running API.

## Deployment
Set production environment variables, use MongoDB Atlas, configure Cloudinary, enable HTTPS, and build the frontend with `npm run build`. Serve `dist/` through Vite preview or a static host, and configure the host rewrite for React Router paths.
