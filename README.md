# Event Ticket Booking System

An end-to-end event ticket booking application developed as part of the Incubyte TDD Kata Assessment.

The application allows users to discover upcoming events, search and filter events, book tickets, manage bookings, and cancel reservations. Administrators can create, update, and delete eligible events and manage ticket availability.

## Features

### User Features

- User registration and login
- JWT-based authentication
- Browse upcoming events
- Search events by name, venue, and category
- Filter events by date and ticket price
- Book multiple tickets
- Automatic seat availability updates
- View personal booking history
- Cancel eligible bookings
- Automatic restoration of seats after cancellation

### Administrator Features

- Role-based access control
- Admin dashboard
- Create new events
- Update event details
- Delete events without booking history
- Increase available ticket inventory
- Monitor upcoming events and seat availability

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, HTML5, CSS3, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Hashing | Argon2 |
| API Communication | Axios |
| Backend Testing | Pytest, HTTPX |
| Frontend Testing | Vitest, React Testing Library |
| Build Tool | Vite |
| Version Control | Git |

## Application Architecture

```text
React Frontend
      |
      | HTTP Requests / JWT Authentication
      |
FastAPI Backend
      |
      | SQLAlchemy ORM
      |
SQLite Database
```

The frontend handles user interaction and presentation. The backend manages authentication, authorization, validation, event management, and booking business rules. SQLite provides persistent storage.

## Project Structure

```text
Incubyte-Event-Ticket-Booking/
|
|-- backend/
|   |-- app/
|   |   |-- main.py
|   |   |-- database.py
|   |   |-- models.py
|   |   |-- schemas.py
|   |   |-- security.py
|   |   |-- dependencies.py
|   |   |-- booking_routes.py
|   |-- tests/
|   |-- create_admin.py
|   |-- requirements.txt
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- tests/
|   |   |-- api.js
|   |   |-- App.jsx
|   |-- package.json
|   |-- vite.config.js
|
|-- prompts/
|-- screenshots/
|-- test-reports/
|-- .gitignore
|-- README.md
```

## Local Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

Clone this repository using its GitHub clone URL and open the project directory in a terminal.

### 2. Backend Setup

The following commands are intended for Windows PowerShell and should be executed from the project root.

```powershell
python -m venv venv
```

Install backend dependencies:

```powershell
.\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Start the backend server:

```powershell
cd backend
..\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

The SQLite database is initialized automatically by the application.

For persistent JWT sessions across backend restarts, configure a secure `JWT_SECRET_KEY` environment variable before starting the server. Never commit the secret to version control.

### 3. Create an Administrator

Open another terminal in the backend directory and execute:

```powershell
..\venv\Scripts\python.exe create_admin.py
```

Enter the administrator name, email address, and password when prompted.

Normal users can register directly through the application.

### 4. Frontend Setup

Open another terminal from the project root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the application at:

http://localhost:5173

The Vite development server proxies API requests to the FastAPI backend.

On macOS and Linux, use the corresponding virtual environment executable and `npm` instead of `npm.cmd`.

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/events | Authenticated |
| GET | /api/events/search | Authenticated |
| POST | /api/events | Admin |
| PUT | /api/events/{id} | Admin |
| DELETE | /api/events/{id} | Admin |
| POST | /api/events/{id}/add-seats | Admin |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/events/{id}/book | Authenticated |
| GET | /api/bookings/me | Authenticated |
| POST | /api/bookings/{id}/cancel | Booking owner |

## Business Rules

- Every event must have a unique event code.
- Ticket quantities must be positive integers.
- Users cannot book more tickets than the available inventory.
- Past events cannot be booked.
- Successful bookings reduce available seats.
- Booking prices are recorded at the time of purchase.
- Only the booking owner can cancel a booking.
- Cancellation is permitted only before the event begins.
- Cancelled bookings cannot be cancelled again.
- Successful cancellations restore available seats.
- Administrative operations require administrator privileges.
- Events with booking history cannot be deleted.

## Test-Driven Development

Backend development followed the Red-Green-Refactor approach.

### Red

Write tests describing the expected behavior before implementing the corresponding functionality.

### Green

Implement the functionality required to satisfy the tests.

### Refactor

Improve code readability and maintainability while preserving existing behavior.

The backend Git history records incremental development and testing milestones. Frontend component tests were primarily added after implementation to verify behavior and improve regression coverage.

## Testing

### Backend Tests

From the backend directory:

```powershell
..\venv\Scripts\python.exe -m pytest -q
```

### Frontend Tests

From the frontend directory:

```powershell
npx.cmd vitest run
```

### Frontend Coverage

```powershell
npx.cmd vitest run --coverage
```

### Production Build

```powershell
npm.cmd run build
```

## Test Results

| Testing Metric | Result |
|---|---|
| Backend automated tests | 68 passed |
| Frontend automated tests | 42 passed |
| Total automated tests | 110 passed |
| Manual integration checks | 20 passed |
| Backend statement coverage | 95% |
| Frontend statement coverage | 55.87% |
| Frontend branch coverage | 52% |
| Frontend line coverage | 56.52% |
| Production build | Successful |

### Manual Integration Testing

The application was manually tested for registration, login, invalid credentials, session restoration, logout, event creation, event editing, event deletion, seat management, event filtering, ticket booking, cancellation, inventory restoration, and role-based access restrictions.

### Test Reports

- [Backend Test Results](test-reports/results.xml)
- [Frontend Test Results](test-reports/frontend-results.xml)
- [Frontend Coverage Summary](test-reports/frontend-coverage.json)

## Screenshots

Application screenshots are maintained in the `screenshots/` directory.

## Current Limitations

- Frontend automated coverage is lower than backend coverage.
- Some administrative operations are verified through manual integration testing rather than comprehensive frontend automated tests.
- The administrator dashboard currently lists upcoming events.
- Historical bookings may display an event ID when event details are unavailable from the upcoming-events API.
- Historical bookings may still display a cancellation control, but the backend rejects cancellation after the event begins.
- The application uses SQLite and is intended primarily for local development and assessment demonstration.

## Future Improvements

- Increase frontend automated test coverage.
- Improve historical booking information.
- Improve session expiration handling.
- Add pagination for large event collections.
- Introduce continuous integration for automated testing.
- Configure production hosting and deployment.

## My AI Usage

I used ChatGPT as an AI-assisted learning and development tool throughout this project.

### How AI Was Used

- Understanding the assessment requirements.
- Learning FastAPI, React, SQLAlchemy, and JWT authentication.
- Planning the project architecture and development sequence.
- Generating and explaining code and automated tests.
- Debugging implementation and environment-related issues.
- Understanding Git branches, commits, and test-driven development.
- Improving documentation and preparing the project for submission.

### My Contribution

I worked through the implementation step by step, created and updated project files, executed development commands, ran automated tests, reviewed terminal outputs, performed manual integration testing, and maintained the Git repository.

### Reflection

This project helped me understand how a full-stack application connects frontend components, backend APIs, authentication, persistent storage, and business logic.

AI assistance accelerated development and helped me understand unfamiliar concepts. However, AI-generated suggestions required validation through automated testing, manual testing, and review.

AI assistance is acknowledged in relevant Git commits using co-author trailers. The AI conversation records are maintained in the `prompts/` directory for transparency.

## Author

**Akshat Jain**

B.Tech — Computer Science and Engineering

Developed for the Incubyte TDD Kata Assessment.