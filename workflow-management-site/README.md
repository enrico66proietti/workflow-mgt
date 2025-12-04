# Workflow Management Site

A full-stack web application for managing workflow items with Auth0 authentication and comprehensive CRUD operations.

## Project Structure

```
workflow-management-site/
├── backend/              # FastAPI backend
│   ├── auth/            # Authentication modules
│   ├── models/          # Database models
│   ├── routers/         # API route handlers
│   ├── schemas/         # Pydantic schemas
│   ├── config.py        # Configuration settings
│   ├── database.py      # Database setup
│   ├── main.py          # FastAPI application entry point
│   └── requirements.txt # Python dependencies
│
└── frontend/            # React frontend
    ├── public/          # Static files
    ├── src/
    │   ├── components/  # React components
    │   ├── services/    # API service layer
    │   ├── utils/       # Utility functions
    │   ├── App.js       # Main application component
    │   └── index.js     # Application entry point
    └── package.json     # Node dependencies
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment:
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file from `.env.example` and configure Auth0 credentials

5. Run the development server:
```bash
uvicorn main:app --reload
```

Backend will be available at http://localhost:8000

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from `.env.example` and configure Auth0 credentials

4. Start the development server:
```bash
npm start
```

Frontend will be available at http://localhost:3000

## Technology Stack

**Backend:**
- FastAPI - Modern Python web framework
- SQLAlchemy - SQL toolkit and ORM
- Auth0 - Authentication service
- SQLite - Database

**Frontend:**
- React 18 - UI library
- React Router - Navigation
- Auth0 React SDK - Authentication
- Axios - HTTP client

## Features

- Auth0 authentication (login/logout)
- Create workflow items
- Read workflow item details
- Update workflow items
- Delete workflow items
- List all workflow items
- Run workflow execution

## API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
