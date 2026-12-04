# Aether - Backend

**Intelligence beyond conversation.**

REST API and real-time communication server for **Aether**, an
AI-powered chatbot platform featuring six specialized AI assistants. The
backend manages authentication, assistant-specific domain guardrails,
Gemini-powered response generation, conversation history, message
persistence, user preferences, and real-time message delivery.

**Live Backend:** https://aether-ai-chatbot-backend-oregon.onrender.com\
**Frontend Application:** https://aether-ai-chatbot-flax.vercel.app\
**GitHub Repository:**
https://github.com/ishitaverma-cse/AI-Chatbot-Backend

------------------------------------------------------------------------

## 1. Introduction --- Backend

Aether's backend is responsible for application data, business logic,
authentication, AI integration, and communication between the frontend
and database.

It is built with Node.js and Express, uses MongoDB through Mongoose,
integrates Google's Gemini API through the Google Gen AI SDK, and uses
Socket.IO for real-time communication.

The backend acts as the bridge between the frontend, AI service, and
database. It ensures that user accounts, conversations, messages,
assistant selection, and preferences are handled through authenticated
and validated API operations.

------------------------------------------------------------------------

## 2. Research & Problem Understanding

A general-purpose chatbot may provide responses across many subjects,
but users often need a more focused experience with clear areas of
expertise, consistent response styles, and conversation continuity.

Aether addresses this by organizing the chatbot into six specialized
assistants. Each assistant has its own purpose, personality, system
instructions, and domain boundaries.

The backend supports this experience through:

-   User registration, login, and authenticated sessions.
-   Six specialized AI assistants with separate instructions.
-   AI-based message classification before response generation.
-   Domain redirection when a request belongs to another assistant.
-   Safety handling for requests classified as unsafe.
-   Conversation creation, retrieval, and deletion.
-   Persistent message history.
-   Context-aware Gemini responses using conversation history.
-   Real-time message broadcasting through Socket.IO.
-   User preferences for theme and chatbot display name.
-   Casual, professional, and creative response categories.
-   Feedback on AI responses.
-   User-specific response caching.
-   Request validation, rate limiting, and protected resources.

The API is organized around users, conversations, and messages so that
the frontend can manage chat sessions through focused endpoints.

------------------------------------------------------------------------

## 3. Tech Stack & Why

  -----------------------------------------------------------------------
  Technology                          Why it is used
  ----------------------------------- -----------------------------------
  **Node.js**                         JavaScript runtime for asynchronous
                                      server-side operations.

  **Express.js**                      Defines REST API routes,
                                      middleware, and request/response
                                      handling.

  **MongoDB**                         Stores user accounts, preferences,
                                      conversations, and messages.

  **Mongoose**                        Defines schemas, validation,
                                      references, timestamps, indexes,
                                      and database queries.

  **Google Gemini API**               Generates AI responses and
                                      classifies messages for
                                      assistant-domain guardrails.

  **Socket.IO**                       Provides authenticated real-time
                                      communication and message
                                      broadcasting.

  **JSON Web Token (JWT)**            Provides token-based authentication
                                      for protected API and socket
                                      connections.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Libraries & Their Roles

  -----------------------------------------------------------------------
  Library                             Purpose in Aether
  ----------------------------------- -----------------------------------
  `express`                           Creates the backend server and REST
                                      API routing layer.

  `mongoose`                          Defines MongoDB models and manages
                                      database connections and queries.

  `@google/genai`                     Connects the application to
                                      Google's Gemini models for
                                      classification and response
                                      generation.

  `socket.io`                         Enables real-time server-side
                                      events and conversation-room
                                      broadcasting.

  `jsonwebtoken`                      Signs and verifies authentication
                                      tokens.

  `bcryptjs`                          Hashes passwords during
                                      registration and compares password
                                      hashes during login.

  `cors`                              Controls which frontend origin can
                                      access the backend.

  `dotenv`                            Loads environment variables from a
                                      local `.env` file.

  `express-rate-limit`                Limits repeated chat requests from
                                      an authenticated user.

  `node-cache`                        Stores generated AI responses
                                      temporarily to avoid repeated
                                      generation for identical request
                                      contexts.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Functionality --- API Screenshots

The following screenshots document API development and testing. The
images are included in the repository under `docs/`.

### 5.1 Authentication

Aether supports user registration, login, and retrieval of the currently
authenticated user.

Registration validates the user's name, email, and password, checks for
an existing account, hashes the password using bcrypt, creates the user,
and returns a JWT.

Login validates the supplied credentials and returns a JWT after
successful password verification. Protected endpoints use the token to
identify the current user.

**Register API --- Postman**

![Register API test](docs/day-2/Day-02-Register-API-Test-Postman.png)

**Login API --- Postman**

![Login API test](docs/day-2/Day-02-Login-API-Test-Postman.png)

**Get Current User API**

![Get current user API](docs/day-2/Day-02-GET-Current-User-API.png)

### 5.2 Conversation Management

Authenticated users can create conversations for a selected assistant,
retrieve their conversation list, open an individual conversation, and
delete conversations.

Each conversation stores its owner, title, selected assistant type, and
response category. Conversation ownership is checked before private
conversation data is returned or modified.

**Conversation API Creation**

![Conversation API creation](docs/day-2/Day-02-Convo-API-Creation.png)

**Conversation History**

![Conversation history](docs/day-3/Day-03-Conversation_History.png)

### 5.3 AI Chat & Response Generation

When a user sends a message, the backend validates the request and
verifies conversation ownership. It then checks the message against the
selected assistant's domain guardrail.

For accepted in-domain messages, the backend retrieves the conversation
history and sends it to Gemini along with the selected assistant's
system instructions and response-style category.

The generated response is saved in MongoDB and returned to the frontend.

**AI Chat Response**

![AI chat response](docs/day-3/Day-03-AI-Chat-Response.png)

**Context-Aware Chats**

![Context-aware chats](docs/day-3/Day-03-Context-Aware-Chats.png)

### 5.4 Assistant Domain Guardrails

Before generating an answer, the backend classifies the user's message
into one of three categories:

-   `in_domain` --- the request belongs to the selected assistant.
-   `out_of_domain` --- the request is outside the selected assistant's
    scope and may be redirected to another Aether assistant.
-   `unsafe` --- the request is not suitable for the assistant to
    answer.

For out-of-domain requests, the backend can identify the appropriate
assistant and return a redirect message. Unsafe requests receive a
refusal-style response. These handled guardrail responses are returned
without proceeding to normal AI response generation.

### 5.5 Real-Time Communication

Socket.IO provides real-time communication between authenticated clients
and the backend.

The socket connection is authenticated using the user's JWT. When a
client requests to join a conversation room, the backend verifies that
the conversation belongs to that user before allowing access.

After a chat response is generated and saved, the backend broadcasts the
user and assistant messages to the corresponding conversation room using
the `new_messages` event.

The server also supports joining and leaving conversation rooms and
emits socket errors when access or room operations fail.

### 5.6 User Preferences & Response Feedback

The backend stores user preferences, including:

-   Theme: `light` or `dark`.
-   Chatbot display name.

Users can update their preferences through a protected endpoint.

The backend also supports feedback on assistant messages using
`helpful`, `not_helpful`, or `null` to remove a previous rating.

------------------------------------------------------------------------

## 6. API Overview

All endpoints are relative to the deployed backend base URL:

``` text
https://aether-ai-chatbot-backend-oregon.onrender.com
```

The API prefix is `/api`.

Protected endpoints require the JWT returned by registration or login:

``` http
Authorization: Bearer <JWT_TOKEN>
```

### 6.1 Authentication

  -------------------------------------------------------------------------------
  Method            Endpoint                  Description       Access
  ----------------- ------------------------- ----------------- -----------------
  `POST`            `/api/auth/register`      Register a new    Public
                                              user              

  `POST`            `/api/auth/login`         Log in an         Public
                                              existing user     

  `GET`             `/api/auth/me`            Get the current   Private
                                              authenticated     
                                              user              

  `PATCH`           `/api/auth/preferences`   Update theme or   Private
                                              chatbot name      
  -------------------------------------------------------------------------------

### 6.2 Conversations

  --------------------------------------------------------------------------------
  Method            Endpoint                   Description       Access
  ----------------- -------------------------- ----------------- -----------------
  `POST`            `/api/conversations`       Create a          Private
                                               conversation for  
                                               an assistant      

  `GET`             `/api/conversations`       Get the current   Private
                                               user's            
                                               conversations     

  `GET`             `/api/conversations/:id`   Get one           Private
                                               conversation      

  `DELETE`          `/api/conversations/:id`   Delete a          Private
                                               conversation and  
                                               its messages      
  --------------------------------------------------------------------------------

Conversation creation accepts a `botType` and an optional `category`.

Valid assistant types:

-   `fitness`
-   `health`
-   `career`
-   `entertainment`
-   `diet`
-   `books`

Valid categories:

-   `casual`
-   `professional`
-   `creative`

### 6.3 Messages

  -----------------------------------------------------------------------------------------------------
  Method            Endpoint                                        Description       Access
  ----------------- ----------------------------------------------- ----------------- -----------------
  `POST`            `/api/conversations/:conversationId/messages`   Save a message    Private

  `GET`             `/api/conversations/:conversationId/messages`   Retrieve          Private
                                                                    conversation      
                                                                    messages          
  -----------------------------------------------------------------------------------------------------

### 6.4 AI Chat

  -------------------------------------------------------------------------------------------------
  Method            Endpoint                                    Description       Access
  ----------------- ------------------------------------------- ----------------- -----------------
  `POST`            `/api/conversations/:conversationId/chat`   Validate a        Private
                                                                message, run      
                                                                guardrails, and   
                                                                generate an AI    
                                                                response          

  -------------------------------------------------------------------------------------------------

Example request body:

``` json
{
  "message": "Can you suggest a beginner-friendly workout?"
}
```

The response includes the saved user message and generated assistant
message when generation succeeds. Guardrail-handled responses are
returned with a classification and message.

### 6.5 AI Response Feedback

  -------------------------------------------------------------------------------------------------------------------------
  Method            Endpoint                                                            Description       Access
  ----------------- ------------------------------------------------------------------- ----------------- -----------------
  `PATCH`           `/api/conversations/:conversationId/messages/:messageId/feedback`   Rate or remove    Private
                                                                                        feedback on an    
                                                                                        assistant         
                                                                                        response          

  -------------------------------------------------------------------------------------------------------------------------

Accepted feedback values:

-   `helpful`
-   `not_helpful`
-   `null` --- remove an existing rating.

### 6.6 Socket.IO Events

  -----------------------------------------------------------------------
  Event                   Direction               Description
  ----------------------- ----------------------- -----------------------
  Connection handshake    Client → Server         Authenticates the
                                                  socket using the user's
                                                  JWT.

  `join_conversation`     Client → Server         Requests access to a
                                                  conversation room;
                                                  ownership is verified.

  `leave_conversation`    Client → Server         Leaves a conversation
                                                  room.

  `new_messages`          Server → Room           Broadcasts the saved
                                                  user and assistant
                                                  messages.

  `socket_error`          Server → Client         Reports a
                                                  conversation-room or
                                                  socket access error.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Data Models

### 7.1 User

The User model stores account details and user preferences.

  -----------------------------------------------------------------------
  Field                               Description
  ----------------------------------- -----------------------------------
  `name`                              User's name; required, trimmed,
                                      2--50 characters.

  `email`                             Unique email address, normalized to
                                      lowercase.

  `password`                          Hashed password; excluded from
                                      query results by default.

  `preferences.theme`                 `light` or `dark`; defaults to
                                      `light`.

  `preferences.chatbotName`           Chatbot display name; defaults to
                                      `Aether`.

  `createdAt`, `updatedAt`            Mongoose timestamps.
  -----------------------------------------------------------------------

### 7.2 Conversation

The Conversation model stores each user's chat sessions.

  -----------------------------------------------------------------------
  Field                               Description
  ----------------------------------- -----------------------------------
  `userId`                            Reference to the owning User.

  `title`                             Conversation title; defaults to
                                      `New Chat`.

  `botType`                           Selected assistant: `fitness`,
                                      `health`, `career`,
                                      `entertainment`, `diet`, or
                                      `books`.

  `category`                          Response style: `casual`,
                                      `professional`, or `creative`.

  `createdAt`, `updatedAt`            Mongoose timestamps.
  -----------------------------------------------------------------------

The model includes a compound index on `userId` and `updatedAt` to
optimize retrieval of a user's conversations by latest activity.

### 7.3 Message

The Message model stores user and assistant messages.

  Field                      Description
  -------------------------- -------------------------------------------
  `conversationId`           Reference to the associated Conversation.
  `userId`                   Reference to the message owner.
  `role`                     `user` or `assistant`.
  `content`                  Message text.
  `feedback`                 `helpful`, `not_helpful`, or `null`.
  `createdAt`, `updatedAt`   Mongoose timestamps.

The model includes a compound index on `conversationId`, `userId`, and
`createdAt` to support chronological message retrieval.

------------------------------------------------------------------------

## 8. Local Setup

### Prerequisites

-   Node.js and npm.
-   MongoDB database (local MongoDB or MongoDB Atlas).
-   Google Gemini API key.
-   A frontend application or API client for testing.

### Installation

Clone the repository:

``` bash
git clone https://github.com/ishitaverma-cse/AI-Chatbot-Backend.git
cd AI-Chatbot-Backend
npm install
```

### Environment Variables

Create a `.env` file in the backend root:

``` env
PORT=5000
MONGODB_URI=<YOUR_MONGODB_CONNECTION_STRING>
JWT_SECRET=<YOUR_LONG_RANDOM_SECRET>
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
GEMINI_MODEL=<YOUR_CONFIGURED_GEMINI_MODEL>
CLIENT_URL=http://localhost:5173
```

Replace the placeholders with your own values. Use the Gemini model
configured for your deployment.

**Security notes:**

-   Never commit `.env` to GitHub.
-   Never expose `MONGODB_URI`, `JWT_SECRET`, or `GEMINI_API_KEY` in
    frontend code.
-   Configure production secrets through the Render environment
    settings.
-   `CLIENT_URL` must match the frontend origin allowed to access the
    backend.
-   Render supplies the production `PORT` automatically.

### Run in Development

``` bash
npm run dev
```

The development script uses Nodemon. The server listens on port `5000`
when no `PORT` environment variable is supplied.

### Run in Production Mode

``` bash
npm start
```

### Health Check

``` http
GET /
```

Deployed health-check URL:

https://aether-ai-chatbot-backend-oregon.onrender.com/

A successful response confirms that the backend server is running.

------------------------------------------------------------------------

## 9. Project Structure

``` text
AI-Chatbot-Backend/
├── assistants/
│   └── assistantConfig.js
├── config/
│   ├── db.js
│   └── gemini.js
├── controllers/
│   ├── authController.js
│   ├── chatController.js
│   ├── conversationController.js
│   └── messageController.js
├── docs/
│   ├── day-2/
│   └── day-3/
├── middleware/
│   ├── authMiddleware.js
│   ├── chatRateLimiter.js
│   └── socketAuthMiddleware.js
├── models/
│   ├── Conversation.js
│   ├── Message.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   └── conversationRoutes.js
├── services/
│   ├── aiService.js
│   ├── cacheService.js
│   └── guardrailService.js
├── utils/
│   └── generateToken.js
├── .gitignore
├── package.json
├── server.js
└── testAI.js
```

------------------------------------------------------------------------

## 10. Deployment

The backend is deployed on **Render**. The frontend is deployed
separately on **Vercel**.

### Production Deployment

  ---------------------------------------------------------------------------------------------
  Setting                             Value
  ----------------------------------- ---------------------------------------------------------
  Hosting platform                    Render

  Region                              Oregon (US West)

  Build command                       `npm install`

  Start command                       `npm start`

  Backend URL                         `https://aether-ai-chatbot-backend-oregon.onrender.com`
  ---------------------------------------------------------------------------------------------

### Production Environment Variables

Configure the following variables in the Render dashboard:

  -----------------------------------------------------------------------
  Variable                            Purpose
  ----------------------------------- -----------------------------------
  `MONGODB_URI`                       MongoDB connection string.

  `JWT_SECRET`                        Secret used to sign and verify
                                      authentication tokens.

  `GEMINI_API_KEY`                    Google Gemini API key.

  `GEMINI_MODEL`                      Gemini model identifier used by the
                                      application.

  `CLIENT_URL`                        Deployed frontend origin allowed by
                                      Express CORS and Socket.IO CORS.
  -----------------------------------------------------------------------

The production `CLIENT_URL` is:

``` text
https://aether-ai-chatbot-flax.vercel.app
```

Render provides the `PORT` environment variable for the running service.

### Frontend Connection

The frontend uses this environment variable to communicate with the
backend:

``` env
VITE_API_URL=https://aether-ai-chatbot-backend-oregon.onrender.com/api
```

------------------------------------------------------------------------

## 11. Conclusion

Aether's backend provides the foundation for a multi-assistant
conversational AI platform. It combines authenticated REST APIs, MongoDB
persistence, Gemini-powered message classification and response
generation, assistant-specific instructions, and Socket.IO
communication.

By separating routes, controllers, models, middleware, and services, the
backend keeps authentication, data handling, AI integration, and
real-time communication organized and maintainable.

The backend works with the Aether frontend to deliver a complete AI
chatbot experience with six specialized assistants, conversation
continuity, user preferences, and real-time message updates.

------------------------------------------------------------------------

**Frontend Repository:**
https://github.com/ishitaverma-cse/AI-Chatbot-Frontend

**Live Application:** https://aether-ai-chatbot-flax.vercel.app
