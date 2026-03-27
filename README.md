# 🏨 HostelHub: Smart University Housing Management

Welcome to **HostelHub**, an all-in-one ecosystem designed to transform the university living experience. This project was built for the **Smart Campus Hackathon 2026** to solve the real-world inefficiencies of manual hostel administration.

---

## 🚀 Why HostelHub?

Traditional hostel management relies on fragmented systems, manual registers, and paper-based gate passes. This leads to **data silos**, **security gaps**, and a massive **administrative burden** on wardens and staff.

**HostelHub** centralizes everything—from attendance and room allocation to complaint resolution and fee tracking—into a sleek, AI-driven dashboard.

### 🧠 The AI Edge: Facial Recognition
Our standout feature is the **AI-powered Facial Recognition** system. It provides:
- **Contactless Attendance:** No more manual signing; students are verified via a quick scan.
- **High-Security Gate Passes:** Ensures that only authorized students enter or exit, with real-time logs for the administration.
- **Privacy-First:** We don't store raw images. Instead, we convert faces into **128-d mathematical encodings**, ensuring 100% student privacy.

---

## ✨ Key Features

- **📊 Admin/Warden Dashboard:** Real-time stats on occupancy, pending complaints, and student movements.
- **📜 Digital Gate Pass:** Students can request leave or gate passes through the app, with instant notifications and one-click approvals for wardens.
- **🛠️ Swift Complaint Resolution:** A centralized ticketing system where students can track the status of their issues (e.g., plumbing, WiFi) in real-time.
- **💰 Financial Integration:** Secure payment portal for fees with automated receipt generation.
- **🏠 Smart Room Allocation:** Vacancy tracking and automated floor management.

---

## 🛠️ Tech Stack

- **Frontend:** [React.js](https://reactjs.org/) (Vite) + [Tailwind CSS](https://tailwindcss.com/)
- **Backend:** [Python Flask](https://flask.palletsprojects.com/) + [SQLAlchemy](https://www.sqlalchemy.org/)
- **Database:** [PostgreSQL](https://www.postgresql.org/)
- **AI Core:** [OpenCV](https://opencv.org/) + [Face_recognition library](https://github.com/ageitgey/face_recognition)
- **Security:** JWT (JSON Web Tokens) & BCrypt hashing

---

## 🚦 Getting Started

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed_db.py         # Seed the database with initial data
python app.py             # Start the Flask server on port 5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev               # Start the Vite dev server on port 5173
```

---

## 📁 Project Structure

- `/frontend`: Responsive UI components, state management (JWT), and dashboard layouts.
- `/backend`: RESTful API routes, SQLAlchemy models, and the AI facial recognition service.
- `/docs`: Detailed planning and architectural diagrams.

---

## 🔮 Future Roadmap

- **Mobile App:** React Native integration for push notifications and on-the-go gate passes.
- **IoT Integration:** Smart locks for rooms synced directly with the HostelHub database.
- **Predictive AI:** Using usage patterns to predict facility maintenance needs before a complaint is even filed.

---

## 🤝 The Team: **Algo_Storm**

- **Syed Afzal Hussain** - Lead Developer (Frontend & Backend)
- **Shayan Siddique** - Backend Support & Database Management
- **Zayana Khan** - Documentation & QA
- **Umra Sayeed** - Documentation & QA

Built with Passion for the **Smart Campus Hackathon 2026**.

**HostelHub** - *Redefining University Living.*
