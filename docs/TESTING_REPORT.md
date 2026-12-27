# Testing Report

## Final acceptance audit

| Requirement | Implementation status | Test performed | Actual result | Remaining issue |
|---|---|---|---|---|
| Public website routes | Implemented | Browser navigation across `/`, `/about`, `/academics`, `/staff`, `/news`, `/announcements`, `/events`, `/achievements`, `/gallery`, `/admissions`, `/downloads`, `/contact` | Routes rendered and navigation links resolved | Real school-approved content must be supplied |
| Dynamic settings and branding | Implemented | Browser settings save and public settings API test | Settings loaded from MongoDB; 127.0.0.1 CORS fixed; phone/settings update persisted | Cloudinary logo upload requires credentials |
| English/Tamil/Sinhala | Implemented | Browser language switch and localized seed content | English, Tamil and Sinhala settings/content rendered; fallback code active | Official translated copy must be supplied by administrator |
| Admin authentication | Implemented | Valid login, invalid login, missing token, forged token | Valid JWT login passed; invalid and forged/missing tokens rejected | Use a deployment-generated JWT secret |
| Protected admin routes | Implemented | Browser admin navigation and API unauthorized requests | Protected routes redirected to login; API returned 401 | None |
| Content CRUD | Implemented | Browser create/list/edit; Supertest create/update/delete | Browser created and listed published content; API CRUD paths passed | Browser delete confirmation not automated |
| Draft/publish/unpublish | Implemented | Browser publish and unpublish; public detail request | Published content appeared; unpublish immediately hid public detail | None |
| Duplicate slug/type rejection | Implemented | Supertest duplicate news/audit-news | Returned HTTP 409 | None |
| Invalid content rejection | Implemented | Supertest invalid type and invalid media ID | Returned HTTP 400 | None |
| Admission enquiries | Implemented | Browser submit and status update; Supertest privacy test | Submitted successfully; private admin list and reviewed status passed | None |
| Enquiry privacy | Implemented | Public route inventory and unauthenticated admin enquiry request | `/api/public/enquiries` only supports submission; admin list returned 401 | None |
| Media upload/signature/size | Implemented | Supertest text/plain upload; file signatures and size checks | Invalid MIME/signature rejected; limits implemented | Real Cloudinary upload not testable without credentials |
| Referenced media protection | Implemented | Supertest media referenced by content delete | Returned HTTP 409 | None |
| Mobile responsiveness | Implemented | Production preview at 390x844 | Body width 375 at 390 viewport; no detected horizontal overflow | Visual image and tablet review is manual |
| Frontend production build | Implemented | `npm run build` | Passed | None |
| Backend API suite | Implemented | `npm test` | 9 tests passed, 0 failed | None |
| Production dependency audit | Implemented | `npm audit --omit=dev` | 0 production vulnerabilities | Root/dev tool audit may still report nodemon minimatch advisories |
| Submission documentation | Implemented | README/API/Postman/testing report review | Deliverables present | Postman collection should be expanded with all protected CRUD operations |

## Live verification summary
- Backend syntax: passed.
- Backend health endpoint: passed.
- Frontend production build: passed.
- 9 Supertest audit workflows: passed.
- Browser admin login: passed.
- Browser content creation/listing/publish/unpublish: passed.
- Browser public admission enquiry: passed.
- Browser settings save and enquiry status update: passed.
- Browser mobile viewport: passed without horizontal overflow.

## Actual populated database counts
- Published content: 36
- Draft content: 1
- News: 6
- Announcements: 5
- Events: 5
- Staff profiles: 5
- Achievements: 4
- Gallery categories: 4
- Documents: 4
- Media records: 20
- Enquiries: 2

## Screenshots
- Desktop: `docs/screenshots/desktop/homepage.png`
- Mobile: `docs/screenshots/mobile/homepage.png`
- Admin desktop: `docs/screenshots/admin/dashboard.png`
- Admin mobile: `docs/screenshots/mobile/admin-dashboard.png`
