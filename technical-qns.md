# 🎓 Project Immortal — College Interview Technical Q&A Guide

This guide is specifically tailored for **College Viva, Campus Placement, and Project Viva Interviews**. Questions are kept at a **surface-level and clear conceptual depth**, focused on what interviewers actually ask during college project evaluations.

---

## 📌 Section 1: The 1-Minute Project Pitch (Mandatory Start)

### Q1: "Tell me about your project in 1 minute."
> **Answer**: 
> "My project, **Project Immortal**, is a full-stack project workflow management platform designed for engineering students, admins, and employees. 
> 
> * **Students** can submit project ideas, track their project progress across 6 visual stages, and download uploaded project documentation (report, PPT, viva questions, notes).
> * **Admins** can review submissions, approve/reject projects, schedule customer meetings, update project progress, and view analytics.
> * **Employees** have a dedicated workspace to upload and manage documentation files for assigned projects.
> 
> Technically, it is built with **Next.js 16 (App Router)** and **React 19** on the frontend, **Node.js Serverless APIs** and **Spring Boot (Java 21)** on the backend, with **InsForge BaaS and Supabase PostgreSQL** for database and file storage."

---

## 🛠️ Section 2: Core Features & Architecture (Surface Level)

### Q2: "What are the different user roles in your application?"
> **Answer**:
> "There are 3 main roles:
> 1. **Student**: Submits project requests, views project status, accesses scheduled meeting links, and downloads project files.
> 2. **Admin**: Approves submissions, manages users, schedules meetings, updates project stages, and monitors system analytics.
> 3. **Employee**: Accesses assigned student projects and manages file uploads for project documentation slots."

### Q3: "What happens when a student submits a project request?"
> **Answer**:
> 1. The student fills out the project submission form on the website (`/start-project`).
> 2. The data is sent via an API (`POST /api/submit`) and saved in the database with status set to `'Pending'`.
> 3. The submission appears on the **Admin Dashboard** under pending submissions.
> 4. Once the Admin clicks **Approve**, the system generates student credentials and sends an automated email notification to the student."

---

## 💻 Section 3: Tech Stack Questions

### Q4: "Why did you use Next.js instead of plain React?"
> **Answer**:
> "React is a frontend library for building user interfaces, while **Next.js** is a full-stack framework built on top of React. We chose Next.js because:
> * It supports **Serverless API Routes** (`/api/...`), so we don't need a separate Express server.
> * It provides **Server-Side Rendering (SSR)** and static page pre-rendering for fast load times.
> * It includes built-in file-based routing and middleware protection."

### Q5: "What is Spring Boot and why do you have a Java backend folder?"
> **Answer**:
> "**Spring Boot** is a Java framework used to build enterprise-grade backend microservices. In our project:
> * Next.js handles frontend pages and fast serverless API endpoints.
> * The **Spring Boot Java backend** (in `/backend`) provides relational data management using **Spring Data JPA** and **Hibernate ORM**, showing how Java microservices can be integrated into the architecture."

### Q6: "What database did you use and why?"
> **Answer**:
> "We used **PostgreSQL** hosted on **InsForge BaaS** and **Supabase**. We chose PostgreSQL because it is a reliable relational SQL database that enforces structured schema relationships between students, projects, submissions, and document files."

---

## 🔐 Section 4: Authentication & Security

### Q7: "How did you secure your routes so students can't access admin pages?"
> **Answer**:
> "We implemented route protection using **Next.js Middleware** (`middleware.ts`). When a user requests a protected path like `/admin/*` or `/employee/*`:
> 1. Middleware intercepts the request before rendering the page.
> 2. It checks for authentication tokens in cookies or headers.
> 3. If invalid or unauthorized, it immediately redirects the user to the login page."

### Q8: "What is JWT (JSON Web Token)?"
> **Answer**:
> "JWT is a compact, URL-safe standard token used for authenticating users. After a user logs in, the server generates a signed token. The client sends this token with subsequent requests to prove their identity without needing to log in again on every page."

---

## 📜 Section 5: Common Surface-Level Code Snippets (For Whiteboard / Viva)

### 1. Basic Next.js API Route Handler (`src/app/api/submit/route.ts`)
```typescript
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, domain, studentEmail } = body;

        if (!title || !studentEmail) {
            return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
        }

        // Save to Database (Mock/Supabase)
        return NextResponse.json({ success: true, message: 'Submission received!' });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
    }
}
```

### 2. Basic Spring Boot Controller Example (`/backend`)
```java
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @GetMapping
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }
}
```

### 3. Middleware Route Guard Logic (`src/middleware.ts`)
```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value;

    if (request.nextUrl.pathname.startsWith('/admin') && !token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
}
```

---

## 🗄️ Section 6: Database & File Storage Questions

### Q9: "How are uploaded project files stored?"
> **Answer**:
> "Files like PDFs and PPTs are **not** stored directly inside the database as raw binary text. Instead:
> 1. The document file is uploaded to an **InsForge Cloud Storage Bucket**.
> 2. The bucket generates a secure file URL.
> 3. That file URL is saved in the PostgreSQL database under the project's document record."

---

## ⚡ Section 7: Load Testing & Performance Questions

### Q10: "Did you test if your application can handle multiple users at once?"
> **Answer**:
> "Yes, we wrote an automated load testing script (`load-test.mjs`) that simulated 50 to 500 concurrent virtual users sending requests to our API endpoints. The system successfully handled over 1,200 requests per second with fast response times under 120 milliseconds."

---

## 🎯 Section 8: Quick HR / Project Viva Closing Questions

### Q11: "What was the biggest challenge you faced while building this project?"
> **Answer**:
> "The biggest challenge was coordinating authentication state and role-based access across three different portals (Student, Admin, Employee) while ensuring file upload slots (Record, PPT, Viva, Notes) updated in real-time."

### Q12: "What future enhancements can be added to this project?"
> **Answer**:
> "Future improvements include:
> 1. Integrating real-time WebSocket chat between students and assigned employees.
> 2. Adding an automated AI project topic generator for students.
> 3. Expanding push notifications for mobile browsers."

---

*Good luck with your interview! Keep your answers clear, confident, and focused on your project flow.*
