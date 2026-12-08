# SmartPay

![CI](https://github.com/JeromeChallet/smartpay/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest)

## Live Demo

[Launch SmartPay](https://smartpay-xi-nine.vercel.app/)

## Overview

SmartPay is a mobile-first payment application proof of concept
designed to explore the architectural, technical and user
experience challenges associated with modern digital payment
applications.

The project demonstrates Clean Architecture, dependency
inversion, reactive state management, frontend performance
optimisation, automated testing and continuous integration.

All transactions are simulated. No real money or financial
services are involved.

## Screenshots

| Dashboard                           | Successful Payment                        |
| ----------------------------------- | ----------------------------------------- |
| ![](docs/screenshots/dashboard.png) | ![](docs/screenshots/payment-success.png) |

| Network Failure                           | Transaction History                           |
| ----------------------------------------- | --------------------------------------------- |
| ![](docs/screenshots/network-failure.png) | ![](docs/screenshots/transaction-history.png) |

### Continuous Integration

![CI Pipeline](docs/screenshots/ci-pipeline.png)

## Objectives

- Apply Clean Architecture to a modern frontend application.
- Maintain separation between business logic and UI.
- Explore payment reliability and transaction recovery.
- Prevent duplicate payments through idempotency.
- Implement responsive and accessible user interfaces.
- Demonstrate automated testing and CI practices.
- Explore frontend performance optimisation techniques.

## Technology Stack

| Technology            | Purpose                            |
| --------------------- | ---------------------------------- |
| Next.js               | Application framework and REST API |
| React                 | Component-based user interface     |
| TypeScript            | Static typing                      |
| Tailwind CSS          | Responsive styling                 |
| Zustand               | Global state management            |
| Lucide React          | UI icons                           |
| Jest                  | Unit testing                       |
| React Testing Library | Component testing                  |
| GitHub Actions        | Continuous integration             |
| ESLint                | Static code analysis               |

## Features

- Wallet balance management
- Simulated payment processing
- Transaction history
- Merchant search and transaction filtering
- Payment amount validation
- Insufficient balance handling
- Duplicate submission prevention
- Idempotent payment requests
- Network failure simulation
- Safe transaction retry
- Dynamic component loading
- Responsive mobile-first interface

## Architecture

The application follows Clean Architecture principles,
with dependencies directed towards the core business logic.

```mermaid
flowchart TD
    P["Presentation Layer<br/>React, Hooks, Zustand"]
    A["Application Layer<br/>Payment Use Cases"]
    D["Domain Layer<br/>Entities and Interfaces"]
    I["Infrastructure Layer<br/>Repository Implementations"]

    P --> A
    A --> D
    I --> D
```

### Domain Layer

Contains business entities and repository contracts.

This layer is independent of React, Next.js,
Zustand and external services.

### Application Layer

Contains application use cases responsible for
validating payment requests and coordinating operations.

### Infrastructure Layer

Provides concrete implementations of repository
interfaces, HTTP communication and simulated payment
processing.

### Presentation Layer

Contains React components, custom hooks, Zustand
stores and user interaction logic.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── payments/
│   │       └── route.ts
│   ├── layout.tsx
│   └── page.tsx
├── domain/
│   ├── entities/
│   │   └── Transaction.ts
│   └── repositories/
│       └── PaymentRepository.ts
├── application/
│   └── useCases/
│       └── ProcessPayment.ts
├── infrastructure/
│   └── repositories/
│       ├── ApiPaymentRepository.ts
│       └── MockPaymentRepository.ts
└── presentation/
    ├── components/
    ├── hooks/
    │   └── usePayment.ts
    └── stores/
        └── paymentStore.ts

tests/
.github/workflows/
```

## Design Principles

### Dependency Inversion

The application use case depends on the PaymentRepository
interface rather than a concrete implementation.

This allows repository implementations to be replaced
without modifying the application use case.

### Dependency Injection

Repository implementations are injected into the
ProcessPayment use case through its constructor.

This improves maintainability and enables isolated
unit testing.

### Separation of Concerns

Business rules, infrastructure, application workflows
and presentation logic have distinct responsibilities.

### Repository Pattern

The PaymentRepository interface abstracts payment
processing and data retrieval.

Two implementations are provided:

- ApiPaymentRepository
- MockPaymentRepository

## Payment Workflow

```mermaid
sequenceDiagram
    participant UI as React UI
    participant Hook as usePayment
    participant UC as ProcessPayment
    participant Repo as API Repository
    participant API as Next.js API
    participant DB as Mock Repository

    UI->>Hook: Submit payment
    Hook->>UC: Execute request
    UC->>UC: Validate request
    UC->>Repo: Process payment
    Repo->>API: POST /api/payments
    API->>DB: Validate and process
    DB-->>API: Transaction result
    API-->>Repo: JSON response
    Repo-->>UC: Transaction
    UC-->>Hook: Result
    Hook-->>UI: Update payment state
```

## Payment Reliability and Idempotency

Payment requests contain a unique idempotency key.

When a payment request is repeated with the same key
and payload, the backend returns the previously
recorded transaction instead of creating another one.

This prevents duplicate payment processing within the
lifetime of the simulated backend.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: Payment request, Key A
    Server->>Server: Process payment once
    Server--xClient: Response lost
    Note over Client: Transaction status unknown
    Client->>Server: Retry using Key A
    Server->>Server: Retrieve existing transaction
    Server-->>Client: Original transaction result
    Note over Client,Server: No duplicate charge
```

### Network Failure Simulation

The application includes a developer testing option
that simulates losing a successful payment response.

The user can retry the original transaction using
the same idempotency key.

This demonstrates how uncertain payment outcomes
can be handled without immediately creating a
new payment request.

## Frontend Performance

The application demonstrates the following techniques:

| Technique               | Implementation                    |
| ----------------------- | --------------------------------- |
| Memoization             | useMemo for transaction filtering |
| Stable callbacks        | useCallback in custom hooks       |
| Component memoization   | React.memo for transaction items  |
| Code splitting          | Next.js dynamic imports           |
| Lazy loading            | On-demand transaction history     |
| Selective subscriptions | Zustand state selectors           |

These techniques demonstrate performance optimisation
patterns. Their benefit should be validated through
profiling before applying them extensively in production.

## User Experience

The interface follows a mobile-first approach and
provides feedback throughout the payment lifecycle.

- Loading indicators
- Payment confirmation
- Error messages
- Disabled controls during processing
- Transaction recovery
- Semantic HTML
- Accessible form labels
- Keyboard-accessible controls
- ARIA status notifications

## REST API

### GET /api/payments

Retrieves the current wallet balance and transaction history.

### POST /api/payments

Processes a simulated payment.

Example request:

```json
{
  "amount": 1500,
  "merchant": "Coffee Shop",
  "idempotencyKey": "payment-001"
}
```

Example response:

```json
{
  "id": "transaction-001",
  "amount": 1500,
  "merchant": "Coffee Shop",
  "status": "success",
  "createdAt": "2026-12-08T10:00:00Z"
}
```

## Automated Testing

The project includes unit and component tests covering:

- Valid payment processing
- Invalid payment amounts
- Missing merchant information
- Missing idempotency keys
- Insufficient balance
- Duplicate payment prevention
- Idempotency key conflicts
- Payment form validation
- Processing states
- Error message rendering
- Retry interactions

Run tests:

```bash
npm test
```

Generate coverage:

```bash
npm run test:coverage
```

The current test suite focuses on business logic,
repository behaviour and payment form interactions.

## Continuous Integration

GitHub Actions automatically performs:

1. Dependency installation
2. Next.js type generation
3. TypeScript validation
4. ESLint analysis
5. Automated testing
6. Coverage generation
7. Production build

```mermaid
flowchart LR
    A[Git Push] --> B[Install]
    B --> C[Type Check]
    C --> D[Lint]
    D --> E[Tests]
    E --> F[Build]
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/JeromeChallet/smartpay.git
cd smartpay
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000

## Development Workflow

The project uses a simplified feature-branch workflow:

- main: stable releases
- develop: development integration
- feature/\*: individual features

Conventional commit messages are used to communicate
the purpose of changes.

## Known Limitations

SmartPay is an educational proof of concept and is
not intended for production financial transactions.

Current limitations include:

- In-memory backend storage
- No authentication or user accounts
- No real payment provider integration
- No persistent database
- Idempotency limited to a single backend instance
- Pending transaction recovery is session-dependent
- Simulated rather than actual network interruption
- No complete end-to-end test suite

## Future Improvements

- Persistent database storage
- Transactional payment processing
- Durable idempotency records
- Authentication and authorisation
- WebView and native communication bridge
- Playwright end-to-end testing
- Extended automated test coverage
- Performance benchmarking
- Internationalisation
- Progressive Web App support

## Author

Jerome Challet

Software Engineering | Frontend Development |
React | Next.js | TypeScript

This project was developed as an independent
technical proof of concept exploring modern
payment application engineering.

SmartPay is not affiliated with Rakuten or any
financial service provider.
