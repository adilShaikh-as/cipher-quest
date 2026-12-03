# Cipher Quest — Gamified Competitive Coding Platform

Cipher Quest is a story-driven, competitive coding game built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). Students solve real-world engineering missions in an embedded Monaco code editor, get judged automatically against hidden backend test cases, earn XP and achievements, and climb 6 competitive ranks with dynamic rank-specific UI themes.

## Key Features
- **6 Competitive Ranks & Dynamic UI Themes:** Bronze, Silver, Gold, Diamond, Master, and Arcane—each with 5 Rank Stars, Promotion Challenges, and an automatic UI theme shift.
- **5 Database-Driven Real-World Missions:** Cybersecurity, Banking & Fraud Detection, Hospital Emergency Management, Space Navigation & Rescue, and Advanced Security.
- **Monaco Code Editor:** Supports Python, JavaScript, C, C++, and Java with syntax highlighting and starter templates.
- **Automated Sandbox Judging:** Live code execution with hidden backend test cases, anti-farming protection, and rate limiting.
- **Global Leaderboard, Profiles & Achievements:** Verified backend rankings, public agent dossiers, and automatic trophy unlocking.
- **Centralized Branding:** Easily rename or rebrand the platform via `client/src/config/brandConfig.js`.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, Monaco Editor
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-rate-limit
- **Database:** MongoDB Atlas
- **Code Execution:** OnlineCompiler.io / Judge0-compatible runner

## Local Setup

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd cipher-quest