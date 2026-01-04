# ChatBot Application

A full-stack chatbot application with React frontend and Spring Boot backend.

## Features

- Real-time chat interface
- Chat history persistence with MongoDB
- AI-powered responses using Groq API
- Responsive design
- Loading indicators and typing animations

## Prerequisites

- Node.js (v16 or higher)
- Java 17 or higher
- Maven
- MongoDB (running on localhost:27017)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies and run:
   ```bash
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend/chatbot-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will start on `http://localhost:5173`

## Usage

1. Make sure MongoDB is running
2. Start the backend server
3. Start the frontend development server
4. Open your browser and go to `http://localhost:5173`
5. Start chatting with the AI bot!

## API Endpoints

- `POST /api/chat` - Send a message to the chatbot
- `GET /api/history` - Get chat history

## Technologies Used

### Frontend
- React 19
- Vite
- Axios
- CSS3

### Backend
- Spring Boot
- MongoDB
- Groq API
- Maven