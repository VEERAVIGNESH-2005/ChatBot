# Environment Setup

## Backend Configuration

1. Copy `application.properties.template` to `application.properties`:
   ```bash
   cp backend/src/main/resources/application.properties.template backend/src/main/resources/application.properties
   ```

2. Update `application.properties` with your actual values:
   - Replace `your_groq_api_key_here` with your actual Groq API key

## Required Environment Variables

- `groq.api.key`: Your Groq API key for AI responses

## MongoDB Setup

Make sure MongoDB is running on `localhost:27017` before starting the application.