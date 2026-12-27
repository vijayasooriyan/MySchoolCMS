# My School CMS API

Base URL: `http://localhost:5000/api`

## Authentication
- `POST /auth/login`
- Body: `{ "email": "admin@example.com", "password": "..." }`
- Admin routes require `Authorization: Bearer <token>`.

## Public
- `GET /public/settings`
- `GET /public/content?type=news&lang=en`
- `GET /public/content/:type/:slug?lang=en`
- `POST /public/enquiries`

Enquiry body:
```json
{"guardianName":"Guardian","contact":"guardian@example.com","grade":"Grade 6","message":"Please provide admission information."}
```

## Admin
- `GET /admin/content`
- `POST /admin/content`
- `PUT /admin/content/:id`
- `PATCH /admin/content/:id/status`
- `DELETE /admin/content/:id`
- `GET /admin/settings`
- `PUT /admin/settings`
- `GET /admin/media`
- `POST /admin/media` with multipart field `file` and optional `altText` JSON string
- `DELETE /admin/media/:id`
- `GET /admin/enquiries`
- `PATCH /admin/enquiries/:id/status`

Responses use:
```json
{"success":true,"data":{}}
```

Errors use:
```json
{"success":false,"message":"Description"}
```
