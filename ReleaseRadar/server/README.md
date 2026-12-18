# ReleaseRadar Backend

## Overview

The ReleaseRadar backend is a REST API built with Node.js, Express, and MongoDB. It provides authentication, role-based access control, and release management functionality.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

## Installation

From the repository root, install the backend dependencies:

```sh
cd server
npm install
```

## Environment Configuration

Copy `.env.example` to `.env` inside the `server/` directory, then configure:

- `MONGODB_URI`: MongoDB connection string for the backend.
- `PORT`: API port; defaults to `3000`.
- `CORS_ORIGIN`: Comma-separated allowed browser origins; defaults to `http://localhost:5173`.
- `JWT_SECRET`: Random secret of at least 32 characters used to sign tokens.
- `JWT_EXPIRES_IN`: Token lifetime accepted by the JWT library; defaults to `1h`.

The example environment file contains placeholders only. Never commit `server/.env` or expose database credentials and JWT secrets.

## Development

Start the API from the `server/` directory:

```sh
npm start
```

For development with automatic restart on file changes:

```sh
npm run dev
```

The API listens on port `3000` unless `PORT` is set.

## Health Endpoint

```http
GET /api/health
```

Reports API and database status.

- Returns HTTP `200` when MongoDB is connected.
- Returns HTTP `503` when the API is running but the database is unavailable.

The response does not include credentials or internal connection details.

## API Endpoints

Protected endpoints require a JWT in the request header:

```http
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new member |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Get the current user's details |
| GET | `/api/auth/admin` | Admin | Verify administrator access |

- Registration accepts an email and password and always creates a `member` account.
- Login validates credentials and returns a signed JWT.
- Both endpoints return a public user object containing only the user's ID, email, and role.
- Passwords are hashed using bcrypt before storage.
- New registrations cannot assign or change their roles.
- Administrator accounts must be provisioned through a trusted database operation.

### Release Management

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/releases` | Member / Admin | Get all releases |
| GET | `/api/releases/:id` | Member / Admin | Get a release by ID |
| POST | `/api/releases` | Admin | Create a release |
| PUT | `/api/releases/:id` | Admin | Update a release |
| DELETE | `/api/releases/:id` | Admin | Delete a release |

Release listing supports:

- Filtering by status using `?status=planned`, `?status=in-progress`, or `?status=released`.
- Searching by title or version using the `?search=` query parameter.

Each release contains:

- Title
- Version
- Description
- Status
- Release date
- Creator reference
- Creation and update timestamps

Supported release statuses:

- `planned`
- `in-progress`
- `released`

Members can view releases, while administrators can create, update, and delete them.

## Validation and Error Handling

The backend includes request validation and centralized error handling.

- Validates authentication credentials and release request data.
- Rejects invalid release statuses and dates.
- Checks release IDs and handles records that do not exist.
- Prevents members from accessing administrator-only operations.
- Returns appropriate HTTP error responses for invalid requests and unauthorized operations.

## Tests

Run the backend test suite from the `server/` directory:

```sh
npm test
```

The automated test suite contains 12 tests covering authentication, authorization, release operations, and related validation and error-handling behavior.

Tests use in-memory test doubles for application services and do not require a live MongoDB instance. MongoDB connectivity and the main release workflows were also verified manually against the database.

## Limitations

- Administrator accounts must be provisioned through a trusted database operation.
- Automated tests use test doubles rather than a dedicated MongoDB integration-test database.
- The application currently provides basic release management rather than automated deployment or release monitoring.

## Future Improvements

- Release notifications and reminders.
- Release history and audit logs.
- Team and project management.
- Automated deployment integrations.
- More comprehensive integration and frontend tests.