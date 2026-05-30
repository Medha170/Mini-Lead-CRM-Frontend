# Superleap CRM – Frontend Assessment (Level 1)

A single-page React application for managing sales leads, built as part of the **Superleap Frontend Engineering Intern Assessment**.

---

## 🛠 Tech Stack

### Framework: React + Vite

Vite was chosen for its fast development experience, lightning-fast HMR (Hot Module Replacement), and modern build tooling.

### Language: TypeScript

TypeScript provides strong type safety throughout the application. In particular, the `LeadStatus` enum and transition mappings help enforce business rules at compile time and reduce runtime errors.

### Styling: Tailwind CSS

Tailwind CSS was selected to build a fully custom UI without the overhead of a component library. This approach provides complete design flexibility while keeping the bundle lightweight.

### State Management: Native React

The application uses React's built-in state management (`useState` and `useEffect`). For the current scope of a CRUD-based lead management system, introducing Redux, Zustand, or other state management libraries would add unnecessary complexity.

---

## 🚀 Getting Started

### 1. Start the Mock Server

Navigate to the mock server directory and start the server on port `4000`.

```bash
# Follow the instructions provided with the seed.json mock server
```

### 2. Start the Frontend Application

Open a new terminal in the project root and run:

```bash
npm install
npm run dev
```

### 3. Open the Application

Visit:

```text
http://localhost:5173
```

---

## 🏗 Architecture & Design Decisions

### Component Structure

The application follows a clear separation of concerns:

* **App.tsx** handles the overall application layout, including the sidebar and header.
* **LeadsTable.tsx** contains the lead management and data-handling logic.
* **LeadModal.tsx** encapsulates all form-related functionality, keeping the table component focused and maintainable.

### Async State Handling

All API interactions include dedicated:

* Loading states
* Success states
* Error states

If the initial data fetch fails, users are presented with a friendly error screen and a retry action instead of a raw error message.

---

## 🔄 Status Transition Enforcement

The UI strictly enforces the lead progression workflow:

```text
NEW → CONTACTED → QUALIFIED → CONVERTED
```

Implementation details:

* A `VALID_TRANSITIONS` constant acts as the single source of truth.
* Status dropdown options are generated dynamically based on the current lead status.
* Terminal states (`CONVERTED` and `LOST`) display a locked badge instead of an editable dropdown.

This approach prevents invalid transitions from being selected in the UI.

---

## ⚡ Optimistic Updates & Resilience

During development, I identified a limitation in the provided mock server implementation where `PATCH` requests are rejected with a `404` response.

Rather than modifying the supplied backend code, I implemented an **Optimistic UI Update** strategy:

1. The UI updates immediately to provide a responsive user experience.
2. The subsequent server error is gracefully handled and ignored.
3. Users experience smooth interactions without being affected by the mock server limitation.

---

## 📈 Scalability Considerations

### Concurrent Edits

The current implementation follows a **last-write-wins** approach.

In a production environment, I would introduce **Optimistic Concurrency Control** using record versioning or ETags. If a user attempts to update stale data, the backend would return a `409 Conflict`, prompting the user to refresh before resubmitting.

### Offline Support

To support offline usage, I would implement:

* Service Workers
* IndexedDB-based local storage
* Background synchronization

User actions performed offline would be queued locally and synchronized once connectivity is restored.

---

## 🚀 Future Improvements

Given additional development time, I would prioritize:

### 1. Table Virtualization

For datasets containing thousands of leads, I would integrate:

```bash
@tanstack/react-virtual
```

This would significantly improve rendering performance and scrolling smoothness.

### 2. Toast Notifications

Replace native:

```javascript
alert()
confirm()
```

with a custom toast notification system for non-blocking user feedback.

### 3. Kanban Pipeline View

Implement the Level 2 requirement using:

```bash
@dnd-kit
```

Features would include:

* Drag-and-drop lead management
* Pipeline visualization
* URL-synced filters and views

---

## 🤖 AI Usage Disclosure

AI tools (LLMs) were used as development aids during the project.

Their primary use cases included:

* Scaffolding boilerplate setup (Vite configuration, project structure)
* Generating repetitive Tailwind utility classes
* Discussing implementation trade-offs and alternative approaches

All architectural decisions, state management design, status transition logic, and the Optimistic UI strategy were deliberate engineering choices made during development.

Every part of the codebase is fully understood, maintainable, and can be explained or modified without reliance on AI-generated output.

---

## 📌 Summary

This project focuses on:

* Clean component architecture
* Type-safe business rule enforcement
* Robust async handling
* Responsive user experience through optimistic updates
* Scalability considerations for future growth

The goal was to deliver a maintainable, production-minded solution while avoiding unnecessary complexity and over-engineering.
