# ReleaseRadar

ReleaseRadar is a MERN-stack release management application that helps teams organize, track and monitor software releases in one place. It provides authenticated access for administrators and members, with role-based permissions for managing release information.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Session persistence across browser refreshes.

### Release Management
- Create, view, update and delete releases.
- Store release title, version, description, status and release date.
- Filter releases by status.
- Search releases by title or version.
- Track planned, in-progress and released items.

### Role-Based Access
- **Admin:** Create, edit and delete releases.
- **Member:** View releases with read-only access.
- New registrations receive the member role by default.
- Unauthorized management requests are rejected by the backend.

## Screenshots

### 1. Login Page

![ReleaseRadar Login Page](docs/screenshots/login.png)

### 2. Admin Dashboard

The admin dashboard displays release statistics and provides controls to create, edit and delete releases.

![ReleaseRadar Admin Dashboard](docs/screenshots/admin-dashboard.png)

### 3. Member Dashboard

The member dashboard allows users to browse and track releases with read-only access.

![ReleaseRadar Member Dashboard](docs/screenshots/member-dashboard.png)

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, JavaScript, CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JWT, bcryptjs |
| Testing | Node.js test runner, Supertest |

## Project Structure

```text
ReleaseRadar/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Auth.jsx
│   │   ├── Dashboard.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── admin-dashboard.png
│       └── member-dashboard.png
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 20.19 or later.
- npm.
- MongoDB database (local MongoDB or MongoDB Atlas).
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Sindhuja-1208/ReleaseRadar.git
cd ReleaseRadar
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=your_secure_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1h
```

Do not commit the `.env` file or expose database credentials and JWT secrets.

### 3. Start the backend

From the `server` directory:

```bash
npm start
```

The API runs at:

`http://localhost:3000`

### 4. Configure and start the frontend

Open another terminal from the repository root:

```bash
cd client
npm install
npm run dev
```

Open:

`http://localhost:5173`

The frontend uses `http://localhost:3000/api` by default. To configure another API URL, set `VITE_API_URL` in the frontend environment.

## API Endpoints

All release endpoints require a valid JWT token.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a member account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the authenticated user |
| GET | `/api/auth/admin` | Admin-only authorization endpoint |

### Releases

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| GET | `/api/releases` | Member/Admin | List releases |
| GET | `/api/releases/:id` | Member/Admin | Get a release |
| POST | `/api/releases` | Admin | Create a release |
| PUT | `/api/releases/:id` | Admin | Update a release |
| DELETE | `/api/releases/:id` | Admin | Delete a release |

Release listing supports `status` and `search` query parameters.

## Testing

### Backend automated tests

From the `server` directory:

```bash
npm test
```

The current automated test suite contains 12 tests covering:

- Registration and password hashing.
- Login and invalid credentials.
- Authentication and authorization.
- Health endpoint behavior.
- Release CRUD operations.
- Input validation and status filtering.

**Latest verification:** 12 tests passed, 0 failed.

### Manual integration testing

The application was also tested with a connected MongoDB database and browser workflows.

Verified workflows include:

- Admin and member login.
- Creating, viewing, editing and deleting releases.
- Searching and filtering releases.
- Member read-only access.
- Rejection of unauthorized member management requests.
- Session persistence after refreshing the browser.

### Frontend production build

From the `client` directory:

```bash
npm run build
```

The production build completed successfully.

## Code0 Development Activities

The following activities describe the Code0-assisted development workflow. Code0 assistance was used alongside manual implementation review and verification.

### 1. Project planning and architecture
- Used Code0 to support planning the MERN application structure and development workflow.
- Reviewed the proposed organization of frontend, backend, database and API responsibilities.
- Independently checked the resulting project structure and application requirements.

### 2. Backend API development
- Used Code0 assistance during backend implementation involving authentication, protected routes, role-based access and release management.
- Reviewed API structure, request validation and error handling.
- Independently verified API behavior and MongoDB operations.

### 3. React frontend development
- Used Code0 assistance during implementation of authentication screens, dashboard functionality and API integration.
- Reviewed the admin and member interfaces.
- Independently tested browser workflows and the production build.

### 4. Debugging and testing
- Used Code0 assistance during troubleshooting and development validation.
- Reviewed backend test results and application behavior.
- Independently verified all 12 automated backend tests and manually tested the main browser workflows.

## Limitations

- The application currently provides basic release management rather than automated deployment or release monitoring.
- Administrator accounts must be provisioned through a trusted database operation; public registration cannot assign administrator privileges.
- Automated backend tests use test doubles for application services. Live MongoDB integration was additionally checked manually.

## Future Improvements

- Release notifications and reminders.
- Release history and audit logs.
- Team and project management.
- Automated deployment integrations.
- More comprehensive frontend automated tests.

## Author

Developed as a MERN-stack software development assessment project.