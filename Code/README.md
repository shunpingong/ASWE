# JobHub - Full Stack Job Application Management Platform

## Technology Stack and Features

- ⚡ [**FastAPI**](https://fastapi.tiangolo.com) for the Python backend API.
  - 🧰 [SQLModel](https://sqlmodel.tiangolo.com) for the Python SQL database interactions (ORM).
  - 🔍 [Pydantic](https://docs.pydantic.dev), used by FastAPI, for the data validation and settings management.
  - 💾 [PostgreSQL](https://www.postgresql.org) as the SQL database.
- 🚀 [React](https://react.dev) for the frontend.
  - 💃 Using TypeScript, hooks, Vite, and other parts of a modern frontend stack.
  - 🎨 [Chakra UI](https://chakra-ui.com) for the frontend components.
  - 🤖 An automatically generated frontend client.
  - 🦇 Dark mode support.
- 🐋 [Docker Compose](https://www.docker.com) for development and production.
- 🔒 Secure password hashing by default.
- 🔑 JWT (JSON Web Token) authentication.
- 📫 Email based password recovery.
- 🔍 **Automated Job Scraping** from multiple platforms (JobsPy, MyCareersFuture, JobStreet).
- 📄 **Resume Builder** with dynamic form creation and PDF export.
- 🤖 **AI Job Suitability Analyzer** and personalized recommendations.
- 📊 **Job Analytics Dashboard** with application tracking and statistics.
- 🔄 **Real-time Data Synchronization** across all platforms.
- 📱 **Responsive Design** optimized for desktop and mobile devices.

### Login

![Login Interface](img/login.png)

### Register

![Register Interface](img/register.png)

### Dashboard

![Dashboard](img/dashboard.png)

### Dashboard - Job Listings

![Job Listings](img/job_listings.png)

### Job Listings - Additional Details

![Additional Job Details](img/additional_details.png)

### Dashboard - Applied Jobs

![Applied Jobs Tracking](img/applied_jobs.png)

### Dashboard - Saved Jobs

![Saved Jobs Management](img/saved_jobs.png)

### Dashboard - AI Job Analyzer

![AI Job Suitability Analyzer](img/ai_analyzer.png)

### Dashboard - Resume Builder

![Resume Builder Interface](img/resume_builder.png)

### Dashboard - User Settings

![User Settings](img/user_settings.png)

### User Settings - Edit Profile

![Edit User Profile](img/edit_profile.png)

### User Settings - Change Password

![Change Password Interface](img/change_password.png)

### Dashboard - Admin

![Admin Panel](img/admin.png)

### Admin Panel - Add User

![Admin Add User Interface](img/add_user.png)

### Dashboard - Dark Mode

![Dark Mode Interface](img/dark_mode.png)

### Interactive API Documentation

![API Documentation](img/docs.png)

### Configure

You can then update configs in the `.env` files to customize your configurations.

Before deploying JobHub, make sure you change at least the values for:

- `SECRET_KEY`
- `FIRST_SUPERUSER_PASSWORD`
- `POSTGRES_PASSWORD`

### Generate Secret Keys

Some environment variables in the `.env` file have a default value of `changethis`.

You have to change them with a secret key, to generate secret keys you can run the following command:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Copy the content and use that as password / secret key. And run that again to generate another secure key.

## Backend Development

Backend docs: [backend/README.md](./backend/README.md).

## Frontend Development

Frontend docs: [frontend/README.md](./frontend/README.md).

## Development

General development docs: [development.md](./development.md).

This includes using Docker Compose, custom local domains, `.env` configurations, etc.
