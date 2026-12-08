# Real-Time Chat Support Widget

A full-stack real-time customer support application that enables customers to communicate instantly with support agents. The application uses Socket.IO for real-time messaging and provides an agent dashboard to manage customer conversations efficiently.

## Live Demo

- **Frontend:** https://real-time-chat-support-widget.vercel.app/
- **Backend:** https://real-time-chat-support-widget.onrender.com
- **Agent Login:** https://real-time-chat-support-widget.vercel.app/login

## Features

### Customer Features
- Real-time messaging with support agents using Socket.IO.
- Live typing indicators.
- Online user tracking.
- Automatic message scrolling.
- Persistent conversation history using MongoDB.

### Agent Features
- Secure agent authentication using JWT.
- Protected agent dashboard.
- View and manage customer conversations.
- Filter conversations by All, Open, Pending, and Closed status.
- Update conversation status.
- Receive real-time conversation updates.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Real-Time Communication | Socket.IO |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only Cookies |
| API Communication | Axios, REST APIs |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Project Structure

```text
real-time-chat-support-widget/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/priyansumuduli03-lang/real-time-chat-support-widget.git

cd real-time-chat-support-widget
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development

CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend:

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

## Authentication Setup

Create an agent account using the backend script:

```bash
cd server
npm run create-admin
```

Use the configured agent credentials to log in through the agent login page.

## Real-Time Communication

Socket.IO enables bidirectional communication between customers and support agents.

The application uses WebSocket events to support:

- Sending and receiving messages.
- Joining customer chat rooms.
- Displaying typing indicators.
- Tracking online users.
- Broadcasting conversation updates.

## Database

MongoDB is used to store application data.

Main data models include:

- **Conversation:** Stores customer conversation details and status.
- **Message:** Stores messages associated with conversations.

Mongoose is used for database schema definition and data operations.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Production environment variables are configured separately on the hosting platforms.

## Future Improvements

- File and image sharing.
- Customer feedback and ratings.
- Chat history search.
- Agent performance analytics.
- Multiple-agent assignment.

## Author

**Priyansu Muduli**

B.Tech Computer Science Graduate

- GitHub: https://github.com/priyansumuduli03-lang
- LinkedIn: https://www.linkedin.com/in/priyansu-muduli-b68a47248

---

*Developed as a full-stack project to demonstrate real-time communication, backend development, database management, authentication, and deployment skills.*