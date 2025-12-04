# Workflow Management Site - Project Structure

## Overview
This project consists of a FastAPI backend and React frontend for managing workflow items with Auth0 authentication.

## Backend Structure
```
backend/
├── auth/               # Authentication modules
│   └── __init__.py
├── models/             # SQLAlchemy database models
│   └── __init__.py
├── routers/            # API route handlers
│   └── __init__.py
├── schemas/            # Pydantic schemas for validation
│   └── __init__.py
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore rules
├── config.py           # Application configuration
├── database.py         # Database connection setup
├── main.py             # FastAPI application entry point
├── README.md           # Backend documentation
└── requirements.txt    # Python dependencies
```

## Frontend Structure
```
frontend/
├── public/             # Static files
│   └── index.html
├── src/
│   ├── components/     # Reusable React components
│   ├── pages/          # Page components for routes
│   ├── services/       # API service layer
│   ├── utils/          # Utility functions
│   ├── App.css         # Application styles
│   ├── App.js          # Main application component with Auth0 & Router
│   ├── index.css       # Global styles
│   └── index.js        # Application entry point
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore rules
├── package.json        # Node dependencies and scripts
└── README.md           # Frontend documentation
```

## Dependencies Installed

### Backend (Python)
- fastapi==0.104.1
- uvicorn[standard]==0.24.0
- sqlalchemy==2.0.23
- python-jose[cryptography]==3.3.0
- python-multipart==0.0.6
- pydantic==2.5.0
- pydantic-settings==2.1.0
- python-dotenv==1.0.0
- auth0-python==4.7.1

### Frontend (Node.js)
- @auth0/auth0-react@^2.2.3
- axios@^1.6.2
- react@^18.2.0
- react-dom@^18.2.0
- react-router-dom@^6.20.0
- react-scripts@5.0.1

## Configuration

### Backend (.env)
Copy `.env.example` to `.env` and configure:
- AUTH0_DOMAIN
- AUTH0_AUDIENCE
- AUTH0_ALGORITHMS
- DATABASE_URL

### Frontend (.env)
Copy `.env.example` to `.env` and configure:
- REACT_APP_AUTH0_DOMAIN
- REACT_APP_AUTH0_CLIENT_ID
- REACT_APP_AUTH0_AUDIENCE
- REACT_APP_API_URL

## Running the Application

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
API available at: http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm start
```
Application available at: http://localhost:3000

## Next Steps
The project structure is now complete. You can begin implementing the tasks from the implementation plan:
1. Database models and setup
2. Auth0 authentication for backend
3. Workflow CRUD API endpoints
4. Frontend components and pages
