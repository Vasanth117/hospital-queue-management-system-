# 🏥 HEAL QUEUE: Intelligent Hospital Queue Management System

**"Wait Less, Care More — A Real-Time Intelligent Hospital Flow Management System"**

HEAL QUEUE is a high-performance, industry-level platform designed to optimize hospital operations, reduce patient waiting times, and improve the overall healthcare experience through real-time synchronization, smart queue algorithms, and patient engagement modules.

---

## 🚀 Core Mission
To eliminate chaotic hospital waiting rooms by providing a seamless, transparent, and intelligent flow management system that benefits administrators, doctors, and patients alike.

---

## 🔐 1. Advanced Authentication System (Role-Based)
*A secure, industry-standard multi-role access control system.*

- **👥 Roles:** Admin, Doctor, and Patient.
- **🔑 Key Features:**
  - **Email + Password Login:** Secure entry for all roles.
  - **OTP Login:** (Advanced feature) Multi-factor authentication for enhanced security.
  - **Role-Based Redirects:** Instant dashboard routing based on user status.
  - **Session Management:** Using JWT (JSON Web Tokens) for secure, stateless authentication.
  - **Forgot Password:** Automated email reset links.
  - **Secure Logout:** Graceful session termination.

---

## 👑 2. Admin Dashboard (The Control Center)
*The brain of the system, providing a high-level overview and granular control.*

### 📊 Real-Time Monitoring Panel
- **Live Stats:** Total patients today, currently waiting, active doctors, and completed consultations.
- **Efficiency Metrics:** Average waiting time and doctor performance tracking.

### 📡 Live Queue Visualization
- **Token Tracker:** View current token being served and the next 5 tokens in the pipeline.
- **Doctor-Wise Views:** Monitor specific queues for each department/doctor.

### 👨‍⚕️ Doctor & Department Management
- **Onboarding:** Add/remove doctors and assign to departments (Cardiology, ENT, Pediatrics, etc.).
- **Scheduling:** Set availability time slots and track "Patients Handled" vs. "Avg Consultation Time."

### 🧑‍🤝‍🧑 Patient Management
- **Search & Filter:** Find patients by name or token number.
- **Emergency Override:** **(CRITICAL)** Manually push emergency cases to the front of the queue.
- **Blacklist System:** Flag or restrict users misusing the system.

### 📈 Analytics & Reports
- **Dynamic Graphs:** Peak hours analysis and waiting time trends.
- **Exports:** Generate Daily/Weekly performance reports in PDF/Excel.

---

## 🧑‍⚕️ 3. Doctor Dashboard (Smart Work Panel)
*A streamlined interface focused on patient care and efficiency.*

- **📋 Patient Queue View:** See waiting lists with Name, Token, Age Group, and Condition.
- **🔘 Control Center:**
  - **NEXT PATIENT:** One-click to update the entire system (DB + Sockets for Admin/Patient/Display).
  - **BREAK BUTTON:** Temporarily pause the queue and mark status as "Unavailable."
- **🧠 Smart Tools:** 
  - **Consultation Timer:** Tracks time spent per patient to improve future predictions.
  - **Patient History:** Quick access to returning patient records.
  - **Notes Section:** Digital jotting for prescriptions and follow-ups.
- **📢 Calling System:** Integrated voice announcements ("Token 5, please proceed to Room 1").

---

## 🧑‍💻 4. Patient Dashboard (User-Centric UX)
*Empowering patients with transparency and engagement.*

- **📝 Smart Registration:** Quick onboarding with Age Category selection (Kids, Adult, Senior).
- **🎟️ Token Generation:**
  - Auto-assigns the best doctor based on department and load.
  - Shows: Token Number, Estimated Wait Time, and "Patients Ahead."
- **📊 Live Tracking:** Progress bars and real-time position updates via Socket.IO.
- **📱 Utility Features:** Download Token (PDF/QR), Reschedule, or Cancel appointments.

---

## 🎮 5. Engagement Zone (Waiting Room UX)
*Keeping patients calm and entertained while they wait.*

- **👶 Kids Section:** Endless Runner (Micro-Doctor), Organ Match games, and Virtual Coloring.
- **🧑 Adult Section:** 5-Minute Crosswords, Healthy Recipe Scramblers, and Breathing Bubble (Meditation).
- **👴 Senior Section:** Memory Card Match, Word Search, and Relaxing Music/Guided Meditation.

---

## ⚙️ 6. The Engine: Smart Queue Algorithm
*Moving beyond simple FIFO (First-In, First-Out).*

### 🧠 Priority Logic
1. **Emergency:** Highest priority, immediate skip.
2. **Senior Citizens:** Tier 2 priority.
3. **Regular Patients:** Tier 3 (Chronological).

### ⏱️ Estimated Waiting Time (EWT) Formula
`EWT = (Patients Ahead) × (Avg. Consultation Time of Assigned Doctor)`
*Dynamics: If a doctor is fast, time reduces; if a doctor takes a break, time increases in real-time.*

---

## 🛠️ Tech Stack
- **Frontend:** React.js + Tailwind CSS (Aesthetics) + Framer Motion (Animations).
- **Backend:** Node.js + Express.js.
- **Database:** MongoDB (Flexible document storage).
- **Real-Time:** Socket.IO (Crucial for live queue updates across all dashboards).
- **Security:** JWT (Authentication) + Bcrypt (Password Hashing).

---

## 📡 7. Real-Time System Flow
1. **Doctor clicks "NEXT"**
2. **Backend updates DB** (Current patient -> Completed; Next -> Active).
3. **Socket.IO broadcasts** to Admin (Stats update), Patient (Queue update), and Display Screen (Voice announcement).

---

## 🧠 8. Advanced AI Features
- **Predictive Analytics:** ML models to predict busy hours and suggest optimal staffing.
- **Sentiment Analysis:** AI-driven analysis of patient feedback to detect dissatisfaction.
- **Smart Assignment:** Logic to assign patients to the doctor with the lowest current load.

---

## 🎨 Design Principles
- **Medical Theme:** Clean whites, soft blues, and healing greens.
- **Accessibility:** Large fonts and high contrast for seniors.
- **Interactive:** Micro-animations for feedback on every action.

---

## 🏗️ Getting Started
*(Instructions will be added once implementation begins)*
1. Clone the repository.
2. `npm install` in both `/frontend` and `/backend`.
3. Set up `.env` for MongoDB and JWT Secret.
4. `npm start`.

---

**MediFlow — Transforming the Hospital Waiting Experience.**
"# hospital-queue-management-system-" 
