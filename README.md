# 🚀 Maintenance Hub — AI-Powered Issue Tracking System

A full-stack **maintenance issue logging and tracking system** built using **Next.js + Supabase**, designed as a real-world internal operations tool.

---

# 🧠 Project Overview

This system allows users to:

- Submit maintenance issues with structured details
- Automatically generate unique ticket IDs (e.g., MNT-0001)
- Upload and store issue photos
- Track issues via a live dashboard
- Update status in real-time
- Filter and search issues efficiently
- Export data as CSV

Built with a focus on **system integration, usability, and real-world workflows**.

---

# ⚙️ Tech Stack

- **Frontend:** Next.js (App Router)
- **Backend / DB:** Supabase (PostgreSQL)
- **Storage:** Supabase Storage (image uploads)
- **Deployment:** Vercel
- **Language:** TypeScript

---

# 🏗️ System Architecture

User → Next.js App → Supabase (DB + Storage)

- Form submissions → stored in Supabase DB  
- Images → stored in Supabase Storage  
- Dashboard → fetches live data via Supabase client  

---

# ✨ Features

## 📝 Issue Submission
- Property selection (dropdown)
- Category selection
- Urgency level (Low / Medium / High)
- Description validation
- Optional photo upload
- Auto-generated ticket ID

---

## 📊 Dashboard
- View all submitted issues
- Status tracking (Open / In Progress / Resolved)
- Real-time updates
- Persistent data storage

---

## 🎯 Filtering & Search
- Filter by:
  - Property
  - Urgency
  - Status
- Search across:
  - Ticket ID
  - Property
  - Category
  - Description

---

## 🎨 UI/UX Enhancements
- Clean, modern interface
- Dark mode toggle
- Responsive layout
- Status color indicators
- Image previews

---

## 📁 Export
- Export filtered data to CSV

---

# 🔐 Data Design

## Issues Table

| Field        | Type      |
|-------------|----------|
| id          | UUID      |
| ticket_id   | TEXT      |
| property    | TEXT      |
| category    | TEXT      |
| urgency     | TEXT      |
| description | TEXT      |
| status      | TEXT      |
| photo_url   | TEXT      |
| created_at  | TIMESTAMP |

---

# 🧩 Key Logic

## 🎟 Ticket Generation
- Fetch latest ticket
- Increment number safely
- Format: MNT-0001

## 🔄 Status Update
- Updates database instantly
- UI reflects changes without reload

## 🖼 Image Upload
- Stored in Supabase Storage
- Public URL generated dynamically

---

# 🧪 How to Run Locally

git clone https://github.com/SyedHussain23/maintenance-logger.git  
cd maintenance-logger  
npm install  
npm run dev  

---

## 🔑 Environment Variables

Create a `.env.local` file:

NEXT_PUBLIC_SUPABASE_URL=your_url  
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key  

---

# 🚀 Deployment

Deployed using **Vercel**:

- Connected GitHub repo
- Environment variables configured
- Automatic CI/CD

---

# 💡 Engineering Focus

This project demonstrates:

- System-level thinking (not just UI)
- Real-world integration (DB + storage + frontend)
- Clean architecture and modular code
- AI-assisted development workflow
- Debugging and production-ready logic

---

# 📌 Notes

- No authentication required (internal tool)
- Designed for operational efficiency
- Built with scalability in mind

---

# 👨‍💻 Author

**Syed Hussain Abdul Hakeem**

LinkedIn:
[https://www.linkedin.com/in/syed-hussain-abdul-hakeem](https://www.linkedin.com/in/syed-hussain-abdul-hakeem)

GitHub:
[https://github.com/SyedHussain23](https://github.com/SyedHussain23)
 
Passionate about building real-world AI systems and scalable applications  

---

# ⭐ Final Thought

This project is not just a demo —  
it represents a **production-style internal tool** built with real-world constraints and usability in mind.
