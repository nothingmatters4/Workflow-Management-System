<!-- Header Banner -->

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:3b82f6,100:9333ea&height=200&section=header&text=⚙️%20Workflow%20Management%20System&fontSize=42&fontAlign=50&fontColor=ffffff" />
</p>

<h2 align="center">🚀 Workflow Management & SDLC Automation Platform</h2>

<p align="center">
  <img src="https://img.shields.io/badge/Stack-MERN-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-purple?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Database-MongoDB-green?style=for-the-badge&logo=mongodb" />
  <img src="https://img.shields.io/badge/Use%20Case-Enterprise%20SDLC-orange?style=for-the-badge" />
</p>

---

## 📌 Overview

The **Workflow Management System** is a full-stack MERN application designed to enforce and automate structured **Software Development Life Cycle (SDLC)** processes.

It replaces unorganized communication (emails, chats, scattered tools) with a **centralized, role-based workflow engine** that ensures:

* Controlled stage transitions
* Clear responsibilities
* Real-time tracking
* Strong accountability

This system is ideal for enterprise teams, agencies, and large-scale projects.

---

## 🎯 Key Objectives

* Centralize project workflows
* Enforce SDLC discipline
* Enable parallel team execution
* Improve transparency and accountability
* Automate reporting and monitoring

---

## 🔥 Features

| Feature                     | Description                                      |
| --------------------------- | ------------------------------------------------ |
| ⚙️ Parallel Workflow Engine | Teams can work simultaneously in the same phase  |
| 👨‍💼 RBAC                  | Only authorized roles can access specific stages |
| 🤖 AI Executive Auditor     | Generates PDF reports using Google Gemini        |
| 💬 Real-Time Chat           | Socket.io chat with mentions                     |
| ⏰ Deadline Monitoring       | Cron jobs send automated alerts                  |
| 📂 Artifact Storage         | Central storage for submissions                  |
| 🕵️ Audit Logs              | Tracks every important action                    |

---

## 🧠 Workflow Explanation

1. Admin creates project and defines stages
2. Teams work in parallel within same stage
3. Users submit work
4. Admin approves/rejects
5. System moves to next stage
6. Final AI report generated

---

## 📸 Screenshots

### 🛠️ Admin Dashboard

<p align="center">
  <img src="screenshots/admin-dashboard.jpeg" width="800"/>
</p>

---

### 🧑‍💻 Create Project

<p align="center">
  <img src="screenshots/create-project.jpeg" width="800"/>
</p>

---

### 📊 Project Dashboard

<p align="center">
  <img src="screenshots/project-dashboard.jpeg" width="800"/>
</p>

---

### 💬 Live Team Chat

<p align="center">
  <img src="screenshots/live-chat.jpeg" width="800"/>
</p>

---

### 🤖 AI Generated PDF Report

<p align="center">
  <img src="screenshots/ai-report.png" width="800"/>
</p>

---

## 🛠️ Tech Stack

Frontend:

* React.js
* Tailwind CSS
* Axios

Backend:

* Node.js
* Express.js

Database:

* MongoDB

Auth & Security:

* JWT
* Bcrypt

Other:

* Socket.io
* Node-cron
* Google Gemini AI
* PDFKit

---

## 📁 Project Structure

```
root/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── App.jsx
│   └── index.html
│
└── README.md
```

---

## 💻 Local Setup & Installation

### Prerequisites

* Node.js (v18+)
* MongoDB (Local or Atlas)
* Gemini API Key

---

### Step 1: Clone Repository

git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

---

### Step 2: Install Dependencies

Backend:
cd backend
npm install

Frontend:
cd ../frontend
npm install

---

### Step 3: Create .env File

Inside backend folder:

PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

GEMINI_API_KEY=your_api_key

EMAIL_USER=[your_email@gmail.com](mailto:your_email@gmail.com)

EMAIL_PASS=your_app_password

---

### Step 4: Run Project

Terminal 1:
cd backend
npm run dev

Terminal 2:
cd frontend
npm run dev

---

### Step 5: Open App

Frontend: http://localhost:5173

Backend: http://localhost:5000

---

## ⚠️ Important Notes

* Make sure MongoDB is running
* Do not commit .env file
* Use app password for email

---

## 🚀 Future Improvements

* Docker support
* Kubernetes deployment
* Analytics dashboard
* Multi-project management

---

## 👤 Author

Praneet Poojary
Full-Stack MERN Developer

Email: [prince4praneet@gmail.com](mailto:prince4praneet@gmail.com)

LinkedIn: https://www.linkedin.com/in/p-praneet/

---

## ⭐ Support

If you like this project, give it a star ⭐ on GitHub!
