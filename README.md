# NEMESIS-X: High-Fidelity SOC & Security Command Center

**NEMESIS-X** is an elite, full-stack Security Operations Center (SOC) platform designed for real-time threat intelligence, session monitoring, and automated defense. It features a premium, glassmorphism-inspired dashboard that visualizes global attack patterns and system health through live telemetry.

---

## 🛡️ Enterprise-Grade Security Architecture

### 1. Hardened Data Layer
* **SQLite Persistence**: High-performance local storage for users, sessions, and audit trails.
* **Intelligent Redis Mock**: An in-memory, state-persistent simulation of Redis for low-latency session management and rate limiting.
* **Absolute Pathing**: Enforced database connectivity to ensure zero-collision multi-process initialization.

---

### 2. Advanced Security Command Center (SOC)
* **Real-Time Threat Map**: Visual tracking of global attack vectors and heat zones.
* **Live Attack Feed**: Timestamped, geographic-aware monitoring of intrusion attempts and MFA failures.
* **Anomaly Detection Engine**: Real-time behavioral analysis to detect sudden geographic shifts or unusual login patterns.
* **System Health Monitor**: Live telemetry for database, cache, and API server performance with resource usage metrics (CPU/RAM).

---

### 3. Authentication & Integrity
* **JWT & bcrypt**: Industry-standard cryptographic hashing and session signing.
* **Intelligent Auth Middleware**: Context-aware verification using the persistent in-memory session store.
* **Global Panic Mode**: One-click system-wide lockdown that invalidates all sessions and freezes access.

---

## 🛠️ Technology Stack

**Frontend**
* **React 19**: Modern UI architecture.
* **Tailwind CSS**: Premium glassmorphism design system.
* **Lucide Icons**: High-fidelity iconography.
* **Recharts**: Advanced data visualization.

**Backend**
* **Node.js & Express**: High-concurrency server architecture.
* **Socket.io**: Real-time bi-directional telemetry.
* **Better-SQLite3**: Blazing-fast local persistence.

---

## ⚙️ Quick Start (Stable Local Deployment)

### 1. Configure Environment
Create a `.env` file in the root:
```env
JWT_SECRET=your_secret_key_here
PORT=3000
FRONTEND_URL=http://localhost:5173
```

### 2. Setup & Launch
```bash
# Install dependencies
npm install

# Build & Start in Dev Mode (Concurrent Frontend/Backend)
npm run dev
```

### 3. Administrative Access
* **Username**: `admin`
* **Password**: `password123`

---

## 🏢 Key Features & Modules

| Module | Description | Status |
| :--- | :--- | :--- |
| **Dashboard** | Real-time overview of security environment | ✅ ACTIVE |
| **Threat Map** | Global visualization of attack vectors | ✅ ACTIVE |
| **Sessions** | Granular control over active user sessions | ✅ ACTIVE |
| **Anomaly** | Behavioral threat detection logic | ✅ ACTIVE |
| **Audit Logs** | Tamper-evident forensic activity tracking | ✅ ACTIVE |

---

## 📌 Conclusion
NEMESIS-X serves as a comprehensive demonstration of modern security engineering, combining aesthetic UI design with robust backend logic. It is optimized for cybersecurity simulation and high-stakes administrative monitoring.
