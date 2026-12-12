# AVA Project

AVA (Authenticity Validator & Analyzer) is a full-stack academic document validation system. It combines a React frontend, a Java/Spring Boot API, Python/FastAPI analysis services, and MongoDB to evaluate academic submissions.

## Features

- Upload PDF, DOCX, and text documents
- Analyze plagiarism and originality
- Estimate whether content may have been AI-generated
- Verify and evaluate citations
- Apply configurable scoring weights
- Generate and view analysis reports
- Manage corpus items used as reference content
- User authentication with JWT

## Architecture

```text
React/Vite Frontend
        |
        | HTTP / JWT
        v
Spring Boot Backend (Port 8080)
        |
        +--> MongoDB (Port 27017)
        |
        | HTTP
        v
Python/FastAPI AI Service (Port 8000)
```

## Technology Stack

- **Frontend:** React, Vite, Axios, Recharts
- **Core backend:** Java 17, Spring Boot, Spring Security, MongoDB
- **AI service:** Python, FastAPI, Uvicorn
- **Build tools:** Maven Wrapper, npm

## Prerequisites

Install the following before running the project:

- Java 17 or newer
- Maven-compatible Java environment
- Python 3.10 or newer
- Node.js 18 or newer
- npm
- MongoDB running locally on port `27017`

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/rishithdayadi-dg/AVA_Project.git
cd AVA_Project
```

### 2. Configure the backend secret

Set a secure JWT signing secret before starting the Java backend.

PowerShell:

```powershell
$env:JWT_SECRET="replace-with-a-long-random-secret"
```

Command Prompt:

```bat
set JWT_SECRET=replace-with-a-long-random-secret
```

For Linux/macOS:

```bash
export JWT_SECRET="replace-with-a-long-random-secret"
```

### 3. Install Python dependencies

```bash
cd ai-service
python -m pip install -r requirements.txt
cd ..
```

### 4. Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

## Running the Application

### Windows quick start

From the project root:

```bat
start-all.bat
```

This launches:

- Java backend: http://localhost:8080
- Python AI service: http://localhost:8000
- React frontend: http://localhost:5173

You can also start each service separately:

```bat
start-backend.bat
start-ai.bat
start-frontend.bat
```

### Manual start

Start MongoDB first, then run the services in separate terminals.

**AI service:**

```bash
cd ai-service
python main.py
```

**Core backend:**

```bash
cd core-backend
./mvnw spring-boot:run
```

On Windows, use:

```bat
cd core-backend
mvnw.cmd spring-boot:run
```

**Frontend:**

```bash
cd frontend
npm run dev
```

Open the frontend URL shown by Vite, normally http://localhost:5173.

## API Endpoints

### AI service

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check AI service health |
| POST | `/analyze` | Analyze document content |

### Core backend

The backend exposes APIs under `/api`, including authentication, corpus management, document processing, dashboard data, scoring configuration, and reports.

## Configuration

The Java backend reads these settings from `core-backend/src/main/resources/application.properties`:

| Setting | Default/Source | Purpose |
|---|---|---|
| `server.port` | `8080` | Backend server port |
| `spring.data.mongodb.uri` | `mongodb://localhost:27017/ava_db` | MongoDB connection |
| `ai.service.url` | `http://localhost:8000` | Python service URL |
| `JWT_SECRET` | Required environment variable | JWT signing secret |
| `jwt.expiration-ms` | `86400000` | JWT lifetime in milliseconds |

## Project Structure

```text
AVA_Project/
├── ai-service/                 # Python FastAPI analysis service
│   ├── engines/                # Plagiarism, AI, citation, and scoring engines
│   └── utils/                  # Text and document parsing utilities
├── core-backend/               # Java Spring Boot backend
│   ├── src/main/java/com/ava/  # Controllers, services, models, security
│   └── src/main/resources/     # Backend configuration
├── frontend/                   # React and Vite frontend
│   └── src/components/         # Dashboard and feature components
├── start-all.bat               # Start all services on Windows
├── start-ai.bat                # Start AI service
├── start-backend.bat           # Start Java backend
└── start-frontend.bat          # Start frontend
```

## Security

- Do not commit `.env` files or production secrets.
- Set `JWT_SECRET` in the environment or deployment platform.
- Use HTTPS and a strong secret in production.
- Replace the local MongoDB setup with secure credentials for production deployments.

## License

This project does not currently include a license file.
