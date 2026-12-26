# Real-Time Collaborative Checkbox Board

A real-time collaborative application where multiple clients interact with a shared board of 10,000 checkboxes. Changes made by one client are synchronized across connected clients using Socket.IO.

## Features

- 10,000 dynamically generated checkboxes.
- Real-time synchronization across connected clients.
- Persistent checkbox state using Valkey.
- Redis Pub/Sub for broadcasting updates across backend instances.
- Backend rate limiting for checkbox interactions.
- Input validation for incoming socket events.
- Existing board state loaded when a client connects.

## Tech Stack

- Node.js
- Express.js
- Socket.IO
- Valkey
- ioredis
- Docker Compose
- HTML, CSS, JavaScript

## Architecture

The application uses Valkey for persistent state storage and Redis Pub/Sub for distributing updates across backend instances.

### Update Flow

1. Client emits a checkbox update through Socket.IO.
2. Backend validates the payload and applies rate limiting.
3. Backend retrieves the current state from Valkey and updates it.
4. Updated state is persisted in Valkey.
5. Backend publishes the change through Redis Pub/Sub.
6. Subscribed backend instances receive the update and broadcast it to their connected clients.

### Client Connection Flow

1. Client establishes a Socket.IO connection.
2. Backend retrieves the existing checkbox state from Valkey.
3. Backend sends the state to the newly connected client.
4. Frontend restores the checkbox states.

## Setup

### Prerequisites

- Node.js
- npm
- Docker

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd checkboxes-websockets
```

Install dependencies:

```bash
npm install
```

Start Valkey:

```bash
docker compose up -d
```

Start the application:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## Testing

1. Open the application in multiple browser tabs.
2. Change checkbox states in one tab.
3. Verify that changes appear in the other tabs.
4. Restart the backend and reconnect to verify state persistence.
