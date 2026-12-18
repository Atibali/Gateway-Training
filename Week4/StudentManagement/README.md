# Student Management

A React and TypeScript frontend with an Express API, MongoDB Atlas storage, and role-based authentication.

## Requirements

- Node.js and npm
- A MongoDB Atlas cluster and database user

## Configure MongoDB Atlas

1. Copy the backend environment template:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

2. Open `backend\.env` and set:
   - `MONGODB_URI` to your Atlas connection string. The template leaves this blank for you to fill in.
   - `JWT_SECRET` to a long, random secret.
3. In Atlas, ensure the cluster is running, the database user has read/write access, and your current IP is allowed under **Security → Network Access**.

Use your MongoDB **database user** in the connection string, not your Atlas website login. Keep `backend\.env` private; do not commit or share its contents.

## Run the application

Open two PowerShell terminals in this project folder.

Backend terminal:

```powershell
cd backend
npm install
npm run dev
```

Frontend terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the frontend URL printed by Vite, usually `http://localhost:5173`. The frontend connects to `http://localhost:5000/api` by default.

## Login credentials

This project does **not** ship with default or pre-seeded login credentials. Accounts are stored in your MongoDB `users` collection (`backend\models\User.ts`).

### Create the first admin account

After configuring `backend\.env` (`MONGODB_URI` and `JWT_SECRET`), run this in the `backend` folder:

```powershell
cd backend
npm run create-admin
```

The script (`backend\scripts\createAdmin.ts`) prompts for:
- **Admin name** (required)
- **Admin email** (required)
- **Admin password** (at least 8 characters)

Once created, sign in at `http://localhost:5173/login` with the email and password you entered.

### Teacher and student accounts

The login page accepts an email and password for an account that already exists in MongoDB. This project currently has no self-registration or CLI seed command for `Teacher` or `Student` accounts; `npm run create-admin` creates an `Admin` account only. To sign in as a `Teacher` or `Student`, insert a user document in MongoDB with a bcrypt-hashed `password` and `role` set to `"Teacher"` or `"Student"`.

Students can view the student list (and their own linked record via `GET /api/students/:id`). Admins and teachers can add students and manage student documents, and only admins can delete students through the API.

## Checks

```powershell
cd frontend
npm run build
npm run lint
npm run test:coverage
cd ..\backend
npm run build
npm run test:coverage
```

The backend tests use Supertest to check Express responses without connecting to MongoDB. The frontend tests use React Testing Library and a mocked async login request. Both packages use Vitest; coverage output is printed in the terminal and saved as an HTML report under `coverage/`.

## Playwright automation

From the StudentManagement project folder, install the automation dependencies and Chromium once:

```powershell
cd automation
npm install
npx playwright install chromium
```

Run the browser tests from the `automation` folder. Each run also writes JUnit XML to `automation\test-results\junit.xml`, which CI systems can consume. Generate/open the interactive Allure report with the following commands:

```powershell
npx playwright test
npm run allure:generate
npm run allure:open
```

Playwright starts the Vite frontend on `http://localhost:5173` for the tests and points it at the API base URL `http://localhost:5000/api`. Tests that exercise authenticated API operations require the backend, a configured MongoDB connection, and suitable test credentials. Set `PLAYWRIGHT_BASE_URL` to use a different frontend URL or `VITE_API_URL` to use a different API URL.

The login rejection test uses Faker to generate a fresh email and password on each run, then verifies that the frontend submits them and displays the expected error. Its API response is mocked, so this test does not require backend credentials or MongoDB.

### Playwright Test Agents (VS Code)

From the `automation` folder, generate Playwright's Planner, Generator, and Healer agent definitions:

```powershell
npm run agents:init
```

This creates agent files under the repository's `.github\agents` folder, where VS Code can discover them. In VS Code, try this workflow:

1. Ask the **Playwright planner**: “Plan a test for required-field validation on the login form. Use `Week4/StudentManagement/automation/tests/auth.spec.ts` as the seed and save the plan to `Week4/StudentManagement/specs/login-validation.md`.”
2. Ask the **Playwright generator**: “Generate a Playwright test from `Week4/StudentManagement/specs/login-validation.md` at `Week4/StudentManagement/automation/tests/login-validation.spec.ts`. Keep it independent of the backend.”
3. If the test fails, ask the **Playwright healer** to repair that test, then review and run the change with `npx playwright test`.

Regenerate the agent definitions after upgrading Playwright so they stay aligned with the installed version.

## Schemathesis API contract testing

The starter contract covers `GET /api/health`, an endpoint that does not query MongoDB or require authentication. Schemathesis generates requests from the OpenAPI document and checks that the live API response matches its documented status and JSON shape. The normal backend startup still requires its configured MongoDB connection.

Start the backend in one PowerShell terminal:

```powershell
cd Week4\StudentManagement\backend
npm run dev
```

In another terminal, install Schemathesis and run the contract check:

```powershell
cd Week4\StudentManagement\api-contract
python -m pip install -r requirements.txt
$env:PYTHONIOENCODING = "utf-8"
st run openapi.yaml --url http://localhost:5000/api --exclude-checks unsupported_method
```

The backend must have `JWT_SECRET` and MongoDB configured as usual. The sample excludes Schemathesis' `unsupported_method` check because the current Express fallback returns `404` (rather than `405`) for undocumented methods; remove that option to have Schemathesis report the difference. The contract is maintained in `api-contract\openapi.yaml`; add operations and their documented responses there as the API contract grows. The starter example intentionally excludes student, login, and student-document operations, which require authentication and/or database test data.

## Backend logging

The API uses Morgan's `tiny` format to log incoming HTTP requests. Pino handles application events such as startup, database connection, and errors; set `LOG_LEVEL` to adjust its log level (for example, `debug`).

## Backend errors and validation

The Express error middleware returns a consistent `{ success, message, statusCode }` response and includes field errors for invalid request bodies. `AppError` lets routes and middleware send expected errors, while unexpected errors are logged with Pino and return a generic 500 response. Zod schemas validate student creation and login requests through the shared `validateBody` middleware.

## Response models and service rules

Student creation accepts a Zod-validated `CreateStudentRequest`; list and create endpoints return the explicit `StudentResponse` shape, omitting database-only fields. `studentService` normalizes email addresses, rejects duplicates, and reports missing records. Its repository dependency is replaceable in unit tests, so these rules can be tested without MongoDB.

## MongoDB query optimization (learning example)

The student list now demonstrates query optimization in the running app: it loads ten records at a time, selects only displayed fields, uses lean documents, and sorts with an index. Use `cd backend; npm run explain:students` to inspect the query plan and execution statistics for the same database query.

## In-memory caching (learning example)

The paginated student list uses a bounded 30-second in-memory cache. Successful student creation or deletion invalidates cached pages; the TTL also expires old entries. The cache stores only paginated list results, not authentication or write responses, and is local to one API process. See `backend\utils\ttlCache.ts` and `backend\services\studentServiceInstance.ts`.

## JavaScript dates and testing (learning example)

Student responses include `createdAt` as a UTC ISO string. The list formats that timestamp and calculates elapsed days in `frontend\src\utils\studentDate.ts`; its tests use Vitest fake timers to verify the result as time advances.

## React error handling

The app is wrapped in an `ErrorBoundary` for render-time failures. `getFriendlyErrorMessage` converts API errors into user-facing messages without exposing server details, and `ToastProvider` displays dismissible success/error notifications (for example, after creating a student).

## Student documents: secure uploads (learning example)

Admins and teachers can expand a student's **Documents** panel to upload or download a PDF, JPEG, or PNG. Multer accepts one file at a time, caps it at 5 MB, and checks the extension and declared media type; the route also checks the file signature. The API stores random server-generated filenames in `backend\uploads`, outside the frontend's public assets, and stores the original name and other metadata in MongoDB. Authenticated admin/teacher-only API routes list and download documents; files are never served as static public assets.

The upload tests cover unauthenticated/unauthorized access, rejected types, invalid file signatures, and oversized files. Run them with `cd backend; npm test -- studentDocumentRoutes.test.ts`.

## React performance and server-state caching (learning example)

The student list uses TanStack React Query with a 30-second stale time. Creating a student invalidates the student-list queries, and uploading a document invalidates that student's document query so stale results are fetched again. `StudentList` uses `useMemo` to filter the current page, memoizes student rows with `React.memo`, and uses `useCallback` for stable event handlers. Dashboard and student-list routes are lazy-loaded; React Query's `QueryClientProvider` is set up in `frontend\src\main.tsx`.

## API security headers, rate limiting, and authorization (learning example)

- **Secure headers (`helmet`)**: `backend\app.ts` applies `helmet()` to set security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, etc.) and remove `X-Powered-By`.
- **Rate limiting (`express-rate-limit`)**: `backend\middleware\rateLimitMiddleware.ts` provides a general `/api` rate limiter (100 requests per 15 minutes, leaving `/api/health` exempt) and a stricter limiter on `/api/auth/login` (10 requests per 15 minutes) that return structured `429` JSON errors and `RateLimit` headers.
- **Role and ownership authorization (`403` vs `404`)**: `backend\middleware\authorizationMiddleware.ts` (`authorizeOwnerOrRole`) enforces coarse-grained roles before querying MongoDB (`403` for disallowed roles), checks resource existence (`404` when missing), allows configured bypass roles, and demonstrates both `403` vs `404` ownership failure behaviors:
  - `DELETE /api/students/:studentId/documents/:documentId` (`backend\routes\studentDocumentRoutes.ts`) allows `Admin` to delete any document and `Teacher` to delete only documents they uploaded (`403` if uploaded by someone else, `404` if missing or belonging to another student).
  - `GET /api/students/:id` (`backend\routes\studentRoutes.ts`) allows `Admin`/`Teacher` to read any student record and `Student` users to read only their own linked record (`userId`), returning `404` instead of `403` for other IDs to prevent ID enumeration.

## Input safety, dependency checks, and React security (learning example)

- **Input safety**:
  - **Preventing NoSQL injection**: `backend\middleware\sanitizeNoSql.ts` (`rejectNoSqlInjection`) is mounted in `backend\app.ts` to reject any request body or query object containing MongoDB operator keys (`$...`) or dot-notation keys (`.`) with `400`, alongside strict Mongoose/Zod string typing.
  - **Validating every input**: `backend\middleware\validateBody.ts` validates request bodies with Zod schemas (`createStudentRequestSchema`, `loginSchema`), while route handlers validate query parameters (`studentPaginationQuerySchema`) and ObjectId path parameters (`studentIdSchema`, `parseDocumentId`).
  - **Safe file handling**: `backend\utils\studentDocumentUpload.ts` and `backend\routes\studentDocumentRoutes.ts` enforce a 5 MB size cap, allow only `.pdf`/`.jpg`/`.png` extensions and MIME types, verify file magic bytes (`hasValidFileSignature`), sanitize `originalName`, generate random UUID filenames stored outside public static assets, and write with `{ flag: "wx" }`.
- **Dependency checks (`npm audit`)**:
  - Run `npm audit --omit=dev` in `backend` and `frontend` to check production dependencies for known vulnerabilities.
- **React security**:
  - **Built-in XSS escaping & avoiding `dangerouslySetInnerHTML`**: React escapes text interpolated in JSX (`{student.name}`, `{student.email}`) by default, and the frontend never uses `dangerouslySetInnerHTML`. `frontend\src\StudentList.test.tsx` verifies that `<script>` and `<img>` payloads in student fields render as plain text.
  - **Where to keep the token**: `frontend\src\auth\authStorage.ts` stores the JWT in `localStorage` for simplicity in this local SPA; for higher-security production apps, prefer an `HttpOnly; Secure; SameSite=Strict` cookie set by the backend so JavaScript cannot read the token if an XSS bug ever occurs.
