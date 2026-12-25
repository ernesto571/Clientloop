# ✦ Clientloop

**Clientloop** is a client portal built for freelancers. It gives freelancers one organized place to manage clients, projects, deliverables, and invoices, and gives clients a clean, simple view of everything being done for them.

Instead of scattered emails, shared drives, and spreadsheets, freelancers and clients work in the same space: tracking project progress, reviewing files, talking in comments, and keeping invoices clear and up to date.

🔗 **Live demo:** [https://clientpool.vercel.app/](https://clientpool.vercel.app/)

---

## 🚀 Features

### For Freelancers

- 🧑‍🤝‍🧑 **Client Management**  
  Invite clients and keep track of who is active.

- 📁 **Project Board**  
  Organize projects across Draft, In Progress, In Review, and Completed stages, with progress shown from milestones.

- ✅ **Milestones**  
  Break each project into milestones, tick them off, and let clients see the progress.

- 📤 **Deliverables**  
  Upload files for client review and see whether each one is pending, approved, or needs changes, along with the client's feedback.

- 🧾 **Invoicing**  
  Create invoices with line items, save them as drafts, send them, and mark them as paid or cancelled. Totals for paid, sent, and overdue amounts appear on the overview dashboard.

- 💬 **Project Comments**  
  Talk to the client directly inside each project.

### For Clients

- 📊 **Project Progress**  
  Follow each project's stage and milestone progress at a glance.

- 🔍 **Deliverable Review**  
  Download files, approve them, or request changes with written feedback.

- 💵 **Invoices**  
  See invoices with clear statuses (Due, Overdue, Paid, Cancelled) and tell the freelancer when a payment has been made with the **I've Paid** button.

- 💬 **Comments**  
  Ask questions and leave notes on any project.

### For Everyone

- 🔔 **Notifications**  
  In-app notifications for invoices, files, and comments, grouped by date (Today, Yesterday, This Week, Earlier) and filterable by All, Unread, Billing, Files, and Comments.

- 🔎 **Global Search**  
  Search across projects, clients, and invoices from anywhere in the app.

- 🔐 **Role-Based Access**  
  Freelancers and clients each get their own side of the app and only see their own data.

- 📱 **Responsive Design**  
  Works across desktop, tablet, and mobile, with light and dark themes.

---

## 🔒 How Access and Payments Work

- **Row-level security** on every table, so users can only read the records that belong to them.
- **Invoice status is controlled by the freelancer.** Only the freelancer who owns an invoice can mark it as paid or cancelled, and clients cannot change it.
- **Payments happen outside the app** (bank transfer, cash, etc.). Clients tap **I've Paid** to notify the freelancer, who confirms the payment and marks the invoice as paid.
- **Notifications are created by database triggers**, not by the client app, so nobody can send fake notifications.
- **Deliverable files** live in private Supabase Storage, readable only by the project's freelancer and its client.

---

## 🧰 Tech Stack

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- Zustand (State Management)
- React Router
- Lucide React
- React Hot Toast

### Backend & Services
- Supabase (Authentication, Database, Storage, and Realtime)
- PostgreSQL (Row-Level Security policies and triggers)

---

## ⚡️ Getting Started

### Prerequisites
- Node.js (v18+)
- npm
- Supabase account ([Sign up here](https://supabase.com/))

---

### 🔧 Installation

#### 1. Clone the repository

```bash
git clone https://github.com/AdesemoyeRaphael/clientloop
cd clientloop
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

#### 4. Set up Supabase

In your Supabase project, create:

- The tables the app uses: `users`, `clients`, `projects`, `milestones`, `deliverables`, `comments`, `invoices`, `invoice_items`, and `notifications`
- A private storage bucket named `deliverables`
- Row-level security policies for each table and for the storage bucket
- The database triggers that create notifications and sync new sign-ups from `auth.users` into `public.users`

---

### ▶️ Run the App

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

**http://localhost:5173**

---

## 🌍 Deployment

- **Frontend** → Vercel
- **Database, Authentication & Storage** → Supabase

### Deployment Tips
- Add your production Supabase URL and publishable key as environment variables in Vercel.
- Add your deployed domain to the authentication redirect URLs in Supabase.
- Confirm row-level security is enabled on every table and on the storage bucket.
- Test both a freelancer account and a client account end to end before sharing the link.

---

## 💡 Future Enhancements

- ⚡ Realtime notifications that update without refreshing
- 📧 Email notifications for new invoices, payments, and feedback
- 📅 Invoice due dates with automatic overdue status
- 💳 Online payments (Paystack, Flutterwave, or Stripe)
- 🚩 Invoice disputes with a reason
- 📥 Downloadable PDF invoices
- 🔔 Notification preferences per user
- 📈 Earnings reports and analytics

---

## 🧑‍💻 Author

**Emmanuel Cruz**  
Full-Stack Developer | Lagos, Nigeria