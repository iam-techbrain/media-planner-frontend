# MediaPlanner Frontend (React + Vite)

## Setup & Run

```powershell
cd e:\MediaPlanner\media-planner-frontend
npm install
npm run dev
```

- App URL: `http://localhost:5173`
- Backend API URL: `http://127.0.0.1:8000`

## Main Routes

- **User / Admin Login:** `/login`
- **Register (Client):** `/register`
- **Developer Console Login:** `/developer/login`
- **Developer Console Dashboard:** `/developer`

## Seeded Login Credentials

| Account Type | Role | Name | Email | Password | Login Page |
| --- | --- | --- | --- | --- | --- |
| Developer | `developer` | `Developer Admin` | `dev@mediaplanner.com` | `dev12345` | `/developer/login` |
| Admin | `2` (Admin) | `admin` | `admin@gmail.com` | `admin` | `/login` |
| Client | `1` (Client) | `user` | `user@gmail.com` | `user` | `/login` |

## Roles

- `role = 1`: **Client** → Opens `ClientDashboard`
- `role = 2`: **Admin** → Opens `AdminDashboard` (can select clients, manage approvals, delete assets)
- **Developer** → Separate `developer` table login for managing all 5 database tables in `src/developer/`
