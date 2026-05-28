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
| **Anomaly** | AI-powered behavioral & anomaly detection (Python microservice, scikit-learn) | ✅ ACTIVE |
| **Alerts** | Real-time Email, SMS, WhatsApp alerts (mocked, ready for Twilio/Fast2SMS/Nodemailer) | ✅ ACTIVE |
| **Compliance** | DPDP checklist, audit export, compliance dashboard (React) | ✅ ACTIVE |
| **Alert Settings** | User-configurable alert channels (UI + backend API) | ✅ ACTIVE |
| **Audit Logs** | Tamper-evident forensic activity tracking | ✅ ACTIVE |

---

---

## 🧠 AI & Anomaly Detection
- **Python microservice** (Flask + scikit-learn) for user behavior baseline and anomaly scoring
- **Node.js integration** for real-time risk assessment during login and activity

## 🚨 Real-Time Alerts
- **Email, SMS, WhatsApp**: Alerts sent to admins on high-risk/anomalous activity (mocked, ready for production APIs)
- **User alert settings**: Admins/users can set their preferred alert channels in the UI

## 📝 Compliance & Reporting
- **Compliance Dashboard**: React component for DPDP checklist, audit export, and compliance reporting
- **API endpoints** for compliance features and audit log export

## 🖥️ Frontend UI Modules
- **AlertBanner**: Real-time alert display
- **AnomalyStatus**: Visual risk/anomaly indicator
- **AlertSettings**: User/admin alert channel configuration
- **ComplianceDashboard**: Full compliance/reporting UI

## 📌 Conclusion
NEMESIS-X serves as a comprehensive demonstration of modern security engineering, combining aesthetic UI design with robust backend logic, AI-driven anomaly detection, real-time alerting, and compliance automation. It is optimized for cybersecurity simulation and high-stakes administrative monitoring.
