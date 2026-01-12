# 🏗️ Mora Chat - Architecture & Data Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Browser (User Interface)                    │
│  ┌───────────────────────────────────────────────────┐  │
│  │         React Application (TypeScript)             │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  App.tsx (Main Container)                  │  │  │
│  │  │  ├─ Landing View                           │  │  │
│  │  │  ├─ Auth Views (Login/Signup)             │  │  │
│  │  │  ├─ Chat App (Main Interface)             │  │  │
│  │  │  └─ Admin Dashboard                       │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  │                                                     │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  Components                                 │  │  │
│  │  │  ├─ ChatInterface.tsx       (Main Chat)    │  │  │
│  │  │  ├─ Sidebar.tsx             (Navigation)   │  │  │
│  │  │  ├─ ContactModal.tsx ✨     (Contact Form) │  │  │
│  │  │  └─ CodeGenerator.tsx ✨    (Code Gen)     │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  │                                                     │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  Services (API Calls)                       │  │  │
│  │  │  ├─ supabaseService.ts ✨                  │  │  │
│  │  │  │  ├─ Auth (signup, login, logout)       │  │  │
│  │  │  │  ├─ Users (profile, credits)           │  │  │
│  │  │  │  ├─ Chat (sessions, messages)          │  │  │
│  │  │  │  ├─ Plans (requests, approvals)        │  │  │
│  │  │  │  ├─ Code (requests, generation)        │  │  │
│  │  │  │  └─ Contact (submissions)              │  │  │
│  │  │  │                                         │  │  │
│  │  │  └─ geminiService.ts (AI Model)           │  │  │
│  │  │     └─ generateResponse()                 │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
           ↓                              ↓
    ┌──────────────────────┐    ┌────────────────────────┐
    │  Google Gemini API   │    │   Supabase Backend     │
    │  (AI Responses)      │    │  (Data & Auth)         │
    └──────────────────────┘    └────────────────────────┘
```

---

## Data Flow Diagram

### 1. User Registration Flow
```
┌─────────────┐
│ Signup Form │
└──────┬──────┘
       │
       ↓
┌────────────────────────────┐
│ Validate Input             │
│ - Check Password (8+ chars)│
│ - Check Gender             │
│ - Check Country            │
└──────┬─────────────────────┘
       │
       ↓
┌──────────────────────────────────┐
│ Create User Object               │
│ - Generate referral code         │
│ - Set credits (350 free)         │
│ - Create avatar                  │
└──────┬───────────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Save to Supabase Users Table │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────┐
│ Redirect to Chat App │
└──────────────────────┘
```

### 2. Chat Message Flow
```
┌─────────────────────────────┐
│ User Types Message          │
│ Sees Animated Placeholder   │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Press Enter / Click Button  │
│ - Check Credits             │
│ - Deduct Model Cost         │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Add User Message            │
│ - Display in Chat           │
│ - Save to DB                │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Show Typing Indicator       │
│ (3 bouncing dots)           │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Call Gemini API             │
│ - Send message              │
│ - Get streaming response    │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Stream Response             │
│ - Add to message gradually  │
│ - Play sound effect         │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Auto-detect Code?           │
│ - Parse code blocks         │
│ - Show code preview         │
└──────┬──────────────────────┘
       │
       ↓
┌─────────────────────────────┐
│ Save Final Message to DB    │
└─────────────────────────────┘
```

### 3. Contact Form Flow
```
┌──────────────────────┐
│ Click Contact Button │
└──────┬───────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Open ContactModal            │
│ - Pre-fill user name/email   │
│ - Show form fields           │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ User Fills Form              │
│ - Name, Email, Phone         │
│ - Type (general/support)     │
│ - Subject, Message           │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Click Send Button            │
│ - Validate all fields        │
│ - Check for empty inputs     │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Submit to Supabase           │
│ - Save to contact_submissions│
│ - Set status to 'new'        │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Show Success Message         │
│ - Checkmark icon             │
│ - "تم إرسال رسالتك بنجاح"     │
│ - Auto-close after 2 seconds │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Close Modal                  │
│ Return to Main Chat          │
└──────────────────────────────┘
```

### 4. Code Generation Flow
```
┌──────────────────────────────┐
│ User Asks for Code           │
│ "Build me a website"         │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ STAGE 1: INPUT               │
│ - User describes what        │
│ - Validate input             │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ STAGE 2: PLAN                │
│ - Show steps breakdown       │
│ - Show timeline              │
│ - Complexity level           │
│ - Approve / Edit buttons     │
└──────┬───────────────────────┘
       │ (Click Approve)
       ↓
┌──────────────────────────────┐
│ STAGE 3: CODE GENERATION     │
│ - Generate complete code     │
│ - Check credit               │
│ - Deduct credits             │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ STAGE 4: CODE DISPLAY        │
│ ┌─────────────────────────┐  │
│ │ Copy Button             │  │
│ │ 🔒 (Free plan locked)   │  │
│ ├─────────────────────────┤  │
│ │ Download Button         │  │
│ │ 🔒 (Free plan locked)   │  │
│ ├─────────────────────────┤  │
│ │ Preview Button          │  │
│ │ ✅ (Always available)   │  │
│ ├─────────────────────────┤  │
│ │ Code Display            │  │
│ │ (with syntax highlight) │  │
│ └─────────────────────────┘  │
└──────┬───────────────────────┘
       │ (Click Preview)
       ↓
┌──────────────────────────────┐
│ STAGE 5: PREVIEW             │
│ ┌─────────────────────────┐  │
│ │ Mobile / Desktop Toggle │  │
│ └─────────────────────────┘  │
│ ┌─────────────────────────┐  │
│ │ Live Code Preview       │  │
│ │ (in iframe)             │  │
│ └─────────────────────────┘  │
└──────────────────────────────┘
```

### 5. Plan Upgrade Flow
```
┌──────────────────────────┐
│ User Clicks "الخطط"      │
└──────┬───────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Show All 4 Plans             │
│ - Free (selected)            │
│ - Weekly                      │
│ - Monthly                     │
│ - Yearly                      │
└──────┬───────────────────────┘
       │ (Click Plan)
       ↓
┌──────────────────────────────┐
│ Show Pricing Details         │
│ - Price in USD/Local currency│
│ - Features list              │
│ - Subscribe button           │
└──────┬───────────────────────┘
       │ (Click Subscribe)
       ↓
┌──────────────────────────────┐
│ Show Payment Options         │
│ - InstaPay link              │
│ - WhatsApp payment           │
└──────┬───────────────────────┘
       │ (User completes payment)
       ↓
┌──────────────────────────────┐
│ Click "Confirm Payment"      │
│ - Create payment request     │
│ - Set status to 'pending'    │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Show "Under Review"          │
│ - Admin needs to approve     │
│ - Wait for confirmation      │
└──────┬───────────────────────┘
       │ (Admin approves)
       ↓
┌──────────────────────────────┐
│ Auto-Update User             │
│ - Change plan type           │
│ - Add credits                │
│ - Set plan_status to 'active'│
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Unlock Premium Features      │
│ - Copy button active         │
│ - Download button active     │
│ - More models available      │
└──────────────────────────────┘
```

---

## Database Schema

```
┌─────────────────────────────────────┐
│ users                               │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ username (TEXT, UNIQUE)             │
│ email (TEXT, UNIQUE)                │
│ role (TEXT) → 'user' | 'admin'     │
│ credits (INT)                       │
│ plan (TEXT)                         │
│ plan_status (TEXT)                  │
│ country (TEXT)                      │
│ referral_code (TEXT, UNIQUE)        │
│ gender (TEXT)                       │
│ avatar (TEXT)                       │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘
         ↓ 1:N
┌─────────────────────────────────────┐
│ chat_sessions                       │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ user_id (UUID, Foreign Key)         │
│ title (TEXT)                        │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘
         ↓ 1:N
┌─────────────────────────────────────┐
│ messages                            │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ session_id (UUID, Foreign Key)      │
│ role (TEXT) → 'user' | 'model'     │
│ content (TEXT)                      │
│ timestamp (BIGINT)                  │
│ liked (BOOLEAN)                     │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ plan_requests                       │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ user_id (UUID, Foreign Key)         │
│ plan_type (TEXT)                    │
│ amount (DECIMAL)                    │
│ status (TEXT)                       │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ code_requests                       │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ user_id (UUID, Foreign Key)         │
│ prompt (TEXT)                       │
│ plan (TEXT)                         │
│ code (TEXT)                         │
│ feedback (TEXT)                     │
│ status (TEXT)                       │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ contact_submissions                 │
├─────────────────────────────────────┤
│ id (UUID, Primary Key)              │
│ user_id (UUID, Foreign Key, NULL OK)│
│ name (TEXT)                         │
│ email (TEXT)                        │
│ phone (TEXT)                        │
│ subject (TEXT)                      │
│ message (TEXT)                      │
│ type (TEXT)                         │
│ status (TEXT)                       │
│ created_at (TIMESTAMP)              │
└─────────────────────────────────────┘
```

---

## Component Hierarchy

```
App
├── Landing (view)
│   └── Hero Section
│
├── Auth (view)
│   ├── Login Form
│   │   ├── Username Input
│   │   └── Password Input
│   │
│   └── Signup Form
│       ├── Username Input
│       ├── Email Input
│       ├── Avatar Upload
│       ├── Gender Select
│       ├── Country Select
│       └── Referral Code Input
│
├── Admin Dashboard (view)
│   ├── Sidebar Navigation
│   ├── Stats Section
│   ├── Users Table
│   ├── Payment Approvals
│   └── Coupon Management
│
└── Chat App (Main) ✨
    ├── Header
    │   ├── Menu Toggle (☰)
    │   ├── Chat Title
    │   └── Credits Display
    │
    ├── Sidebar ✨
    │   ├── New Chat Button
    │   ├── Chat History
    │   ├── Separator
    │   ├── Plans Link
    │   ├── Profile Link
    │   ├── Info Link
    │   ├── Contact Button ✨ NEW
    │   ├── Support Link
    │   ├── Developer Link
    │   └── Logout Button
    │
    ├── Main Content
    │   ├── ChatInterface ✨
    │   │   ├── Messages List
    │   │   │   ├── User Message
    │   │   │   │   ├── Avatar
    │   │   │   │   ├── Message Bubble
    │   │   │   │   └── Actions (Copy, Like, Time)
    │   │   │   │
    │   │   │   └── Bot Message
    │   │   │       ├── Avatar
    │   │   │       ├── Message Bubble
    │   │   │       │   └── Typing Indicator
    │   │   │       └── Actions (Copy, Like, Time)
    │   │   │
    │   │   ├── Code Preview (optional)
    │   │   │   ├── Tools Bar
    │   │   │   │   ├── Copy Button (🔒)
    │   │   │   │   ├── Download Button (🔒)
    │   │   │   │   ├── View Code
    │   │   │   │   ├── Preview Button
    │   │   │   │   └── Mobile/Desktop Toggle
    │   │   │   │
    │   │   │   └── Code Display
    │   │   │       └── Syntax Highlighting
    │   │   │
    │   │   └── Input Area
    │   │       ├── Model Selector
    │   │       ├── Textarea (with animated placeholder)
    │   │       │   └── "اكتب رسالتك هنا | Mora Chat ⚡"
    │   │       └── Send Button
    │   │
    │   └── Other Views (Plans, Profile, Info)
    │
    ├── ContactModal ✨ NEW
    │   ├── Header
    │   │   ├── Icon
    │   │   ├── Title
    │   │   └── Close Button
    │   │
    │   ├── Form
    │   │   ├── Name Input
    │   │   ├── Email Input
    │   │   ├── Phone Input
    │   │   ├── Message Type Select
    │   │   ├── Subject Input
    │   │   ├── Message Textarea
    │   │   └── Error Display
    │   │
    │   └── Buttons
    │       ├── Cancel Button
    │       └── Send Button
    │
    └── CodeGenerator ✨ NEW
        ├── Header
        ├── Stage 1: Input
        │   ├── Prompt Textarea
        │   └── Generate Plan Button
        │
        ├── Stage 2: Plan Review
        │   ├── Plan Title
        │   ├── Steps List
        │   ├── Timeline
        │   ├── Complexity
        │   └── Buttons (Edit/Approve)
        │
        ├── Stage 3: Code Display
        │   ├── Tools Bar
        │   │   ├── Copy (🔒)
        │   │   ├── Download (🔒)
        │   │   ├── View
        │   │   └── Preview
        │   │
        │   ├── Code Block
        │   └── Plan Lock Warning
        │
        └── Stage 4: Code Preview
            ├── Mobile/Desktop Toggle
            └── Live Preview (iframe)
```

---

## API Integration Points

### Gemini API
```
POST /generateContent
Input:  { contents: Message[] }
Output: { candidates: [{ content: { text: string } }] }
Usage:  Chat responses & AI answers
```

### Supabase Auth API
```
POST /auth/v1/signup
POST /auth/v1/token
POST /auth/v1/logout
Input:  { email, password }
Output: { user, session }
```

### Supabase Database API (REST)
```
GET    /rest/v1/users?id=eq.{id}
POST   /rest/v1/users
PATCH  /rest/v1/users
DELETE /rest/v1/users

GET    /rest/v1/messages?session_id=eq.{id}
POST   /rest/v1/messages
UPDATE /rest/v1/messages

POST   /rest/v1/contact_submissions
GET    /rest/v1/contact_submissions
```

---

## State Management

```
App Level (useState)
├── view (landing|login|signup|app|admin)
├── user (User | null)
├── sidebarOpen (boolean)
├── currentChatId (string | null)
├── chats (ChatSession[])
├── showContactModal (boolean) ✨
├── showCodeGenerator (boolean) ✨
└── ... other state

Component Level (useState)
├── ChatInterface
│   ├── input (string)
│   ├── loading (boolean)
│   ├── selectedModel (string)
│   ├── codePreview (string)
│   ├── typingPlaceholder (string)
│   └── ... other state
│
├── ContactModal ✨
│   ├── formData (object)
│   ├── loading (boolean)
│   ├── success (boolean)
│   └── error (string)
│
└── CodeGenerator ✨
    ├── stage (input|plan|code|review)
    ├── prompt (string)
    ├── planData (object)
    ├── generatedCode (string)
    └── previewMode (mobile|desktop)
```

---

**This is the complete system architecture for Mora Chat! 🎉**
