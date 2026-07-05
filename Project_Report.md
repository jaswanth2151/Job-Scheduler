# Project Report: Distributed Job Scheduler Platform

## 1. Abstract
The Distributed Job Scheduler Platform is a robust, production-grade system designed to execute asynchronous jobs reliably across distributed worker nodes. The system provides multi-tenancy, real-time monitoring, various retry strategies (Fixed, Linear, Exponential), and a Dead Letter Queue for gracefully handling failures.

## 2. Problem Statement
Modern web applications require executing long-running or delayed tasks in the background without blocking the main application thread. Managing these tasks at scale requires fault tolerance, idempotency, strict concurrency control, and retries. This platform solves these issues by decoupling job scheduling from job execution.

## 3. Technology Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui.
- **Backend:** Node.js, Express, TypeScript, Socket.IO.
- **Worker Node:** Node.js, TypeScript.
- **Database:** PostgreSQL (with Prisma ORM).

## 4. System Architecture
The platform follows a microservices-inspired architecture:
- **API Server:** Handles REST traffic, JWT authentication, and serves as the source of truth for Queue and Job definitions. It emits Socket.IO events on state changes.
- **Worker Service:** A completely decoupled engine that continuously polls the PostgreSQL database for `QUEUED` or `SCHEDULED` jobs. It claims jobs using atomic transactions.
- **PostgreSQL Database:** The central state store.

## 5. Job Lifecycle & Atomic Locking
Jobs transition through: `QUEUED` -> `SCHEDULED` -> `CLAIMED` -> `RUNNING` -> `COMPLETED` or `FAILED`.
To ensure no two workers claim the same job simultaneously, the system leverages PostgreSQL's row-level locking:
```sql
SELECT ... FOR UPDATE SKIP LOCKED
```
This guarantees strictly exactly-once delivery semantics for active jobs.

## 6. Retry Strategies and Dead Letter Queue
When a job fails, the worker examines the Queue's `RetryPolicy`. Based on the policy (Fixed, Linear, Exponential) and the `maxRetries` configuration, the job is rescheduled into the future. If it exhausts its retries, it is permanently moved to the `DeadLetterQueue`.

## 7. Future Scope
- Event-driven execution via Kafka/RabbitMQ instead of polling.
- Sharding the PostgreSQL database to support massive scale.
- Workflow dependencies (DAG-based job execution).
