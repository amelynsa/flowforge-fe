
---

# 🎨 📌 FRONTEND README (flowforge-fe)

```md
# FlowForge Frontend 🎨

Real-Time Multi-Tenant Workflow Orchestration Engine (Frontend UI)

---

## 📌 Overview

FlowForge Frontend adalah antarmuka pengguna untuk sistem workflow orchestration berbasis DAG.

Frontend ini memungkinkan user untuk:
- Membuat workflow
- Mengelola workflow
- Menjalankan workflow
- Melihat execution status & history

---

## ⚙️ Tech Stack

- Next.js (App Router)
- React.js
- Tailwind CSS
- Axios
- React Flow (DAG visualization)

---

## ✨ Features

### ✅ Implemented

- Authentication UI (Login/Register)
- Workflow dashboard
- Create & manage workflow
- Visual DAG representation
- Workflow execution trigger
- Execution status tracking
- API integration with backend

---

### ⚠️ Limitations (MVP Scope)

- Real-time update belum WebSocket (masih polling)
- DAG editor masih basic (belum full drag-drop advanced)
- Belum ada CI/CD pipeline
- Belum ada testing UI automation
- UI masih fokus MVP (belum production polish)

---

## 🧠 UI Concept

Workflow direpresentasikan sebagai graph:
A → B → C

User dapat:
- Membuat node
- Menghubungkan edge
- Menjalankan workflow
- Melihat status execution

---

## 🚀 How to Run

```bash
git clone https://github.com/username/flowforge-fe.git
cd flowforge-fe

npm install
npm run dev

🌐 Environment Variables
NEXT_PUBLIC_API_URL=http://localhost:8000/api
🔗 Backend Integration

Frontend ini terhubung ke backend FlowForge melalui REST API.

Pastikan backend sudah berjalan sebelum menjalankan frontend.

📊 Example Workflow UI Flow
User login
Create workflow
Add nodes & edges
Submit workflow
Trigger execution

View execution status
🧪 Trade-offs & Design Decisions
Fokus ke usability dibanding visual polish
API-first architecture
React Flow digunakan untuk graph abstraction
Polling digunakan untuk status update