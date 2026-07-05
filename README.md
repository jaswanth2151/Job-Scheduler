# Distributed Job Scheduler Platform

A production-grade, distributed job scheduler built with React 19, Express, TypeScript, Node.js, and PostgreSQL.

## Features

- **Multi-tenant Architecture:** Organizations, Projects, and Queues.
- **Robust Scheduling Engine:** Atomic job claiming using `FOR UPDATE SKIP LOCKED`.
- **Retry Strategies:** Fixed delay, Linear Backoff, and Exponential Backoff.
- **Dead Letter Queue (DLQ):** Automatic routing of permanently failed jobs to a DLQ.
- **Worker Scaling:** Horizontal scaling with heartbeats and status monitoring.
- **Real-time UI:** Socket.IO integrated dashboard for instant updates on jobs and queues.
- **Premium SaaS UI:** Built with Tailwind CSS, shadcn/ui, and Framer Motion.

## Folder Structure

- `/frontend` - Vite + React 19 + Tailwind CSS + shadcn/ui
- `/backend` - Express.js API, JWT Auth, Socket.IO Server, Prisma Schema
- `/worker` - Decoupled polling engine that executes jobs and handles retries

## Getting Started

### Prerequisites
- Node.js (v20+)
- PostgreSQL (v15+)

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Create `.env` files in `backend/` and `worker/`. (Refer to existing `.env` files for keys).

3. **Database Migration:**
   ```bash
   cd backend
   npx prisma migrate dev
   ```

4. **Start the Services:**
   You can start the workspace concurrently using:
   ```bash
   npm run dev:backend
   npm run dev:worker
   npm run dev:frontend
   ```
