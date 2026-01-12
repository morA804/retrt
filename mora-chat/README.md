# Mora Chat - Professional AI Chat Platform

<div align="center">
<img width="150" height="150" alt="Mora Logo" src="https://i.postimg.cc/ncpbFGRb/file-0000000061cc71f4a07b80d12594ec52.png" style="border-radius: 20px;" />

**منصة متخصصة للبرمجة والمحادثات الذكية**

</div>

## Features 🚀

- ✅ **RTL Support (عربي/English)** - محادثات ثنائية اللغة
- ✅ **Supabase Integration** - Backend متقدم وآمن
- ✅ **Plan-Based Credits System** - خطط مرنة (مجاني، أسبوعي، شهري، سنوي)
- ✅ **Code Generation Workflow** - توليد أكواد مع خطة موافقة متقدمة
- ✅ **Typing Indicators** - يظهر "يكتب الآن" عند الرد
- ✅ **Animated Placeholders** - نصوص متحركة احترافية
- ✅ **Contact Modal** - نافذة بيانات التواصل
- ✅ **User Authentication** - تسجيل دخول وتسجيل حساب
- ✅ **Professional UI** - تصميم شفاف واحترافي مع gradients
- ✅ **Admin Dashboard** - لوحة تحكم شاملة للمسؤولين
- ✅ **Referral System** - نظام الإحالة مع مكافآت
- ✅ **Download & Copy (Plan-Locked)** - قيود على الخطط المجانية
- ✅ **Mobile Responsive** - تصميم متكامل للهاتف

## Installation & Setup ⚙️

### Prerequisites
- Node.js 16+ و npm
- Supabase Account (مجاني على https://supabase.com)
- Google Gemini API Key (من https://aistudio.google.com)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. إنشّ حساب جديد على [Supabase](https://supabase.com)
2. أنشئ مشروع جديد
3. انسخ مفاتيحك من إعدادات المشروع:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`

### 3. Create Database Tables

نفّذ هذه الـ SQL في Supabase SQL Editor:

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT DEFAULT 'user',
  credits INT DEFAULT 350,
  plan TEXT DEFAULT 'free',
  plan_status TEXT DEFAULT 'active',
  country TEXT,
  referral_code TEXT UNIQUE,
  gender TEXT,
  avatar TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chat Sessions Table
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages Table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp BIGINT,
  liked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Plan Requests Table
CREATE TABLE plan_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL,
  amount DECIMAL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Code Requests Table
CREATE TABLE code_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  plan TEXT,
  code TEXT,
  feedback TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact Submissions Table
CREATE TABLE contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'general',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Environment Variables

أنشئ ملف `.env` أو `.env.local` مع:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_API_KEY=your-google-gemini-api-key
```

### 5. Run Development Server

```bash
npm run dev
```

التطبيق سيعمل على `http://localhost:5173`

## Default Credentials 🔑

- **Admin Login:**
  - Username: `admen`
  - Password: `Amr1221@gmail.com`

- **Test User:**
  - اعمل signup حساب جديد واختبر

## Project Structure 📁

```
mora-chat/
├── components/
│   ├── ChatInterface.tsx      # واجهة المحادثة الرئيسية
│   ├── Sidebar.tsx             # القائمة الجانبية
│   ├── ContactModal.tsx        # نافذة التواصل
│   └── CodeGenerator.tsx       # مولّد الأكواد
├── services/
│   ├── geminiService.ts       # API Google Gemini
│   └── supabaseService.ts     # Supabase Backend
├── App.tsx                     # تطبيق رئيسي
├── types.ts                    # TypeScript Types
├── constants.ts                # Constants & Configs
└── index.tsx                   # Entry Point
```

## Key Features Explained 🎯

### 1. RTL Chat Interface
- دعم كامل للعربية والإنجليزية
- تحديد الاتجاه تلقائي (auto)
- رسائل المستخدم على اليسار، الـ Bot على اليمين

### 2. Plan-Based System
```
Free    → 350 credits,  قيود على copy/download
Weekly  → 1500 credits, features مجاني
Monthly → 9000 credits, سرعة أسرع
Yearly  → 70000 credits, VIP support
```

### 3. Code Generation Workflow
```
Input → Plan Review → Approve/Edit → Full Code
         ↓
    عرض خطة الخطوات + وقت التنفيذ
         ↓
    موافقة أو طلب تعديل
         ↓
    كود كامل مع أزرار نسخ/تحميل/معاينة
```

### 4. Typing Indicator
عند رد الـ Bot يظهر:
```
🟢 🟢 🟢  (bouncing dots)
```

### 5. Animated Placeholders
```
"اكتب رسالتك هنا... | Mora Chat ⚡"
```
تكتب بشكل متحرك وتُحذف وتعود

## Credits System 💰

- كل رسالة تكلف نقاط حسب الموديل المستخدم
- عند نهاية النقاط المجانية → عرض شاشة الترقية
- عند الاشتراك → إضافة نقاط جديدة
- نظام referral يعطي 100 نقطة للمُحال و 205 للمُحيل

## API Models 🤖

تم تعريف عدة موديلات:
- `Qwen 3 Lite` (1 نقطة) - مجاني
- `Mistral Small` (2 نقاط) - مجاني
- `Devstral Pro` (5 نقاط) - مدفوع
- `Gemma Max` (8 نقاط) - مدفوع

## Customization 🎨

### Colors & Theme
عدّل في `constants.ts`:
```typescript
export const PLANS = {
  [PlanType.FREE]: {
    // ...
    style: "border-gray-500 bg-slate-800"
  }
}
```

### Add New Models
في `constants.ts`:
```typescript
export const MODELS = [
  // ...
  { id: "new-model", name: "Model Name", cost: 3, isFree: false }
]
```

## Troubleshooting 🐛

### Issue: "Module not found"
```bash
npm install
npm install @supabase/supabase-js axios zustand
```

### Issue: Supabase Connection Error
- تحقق من المفاتيح في `.env`
- تأكد أن Auth مفعّل في Supabase
- تحقق من CORS Settings

### Issue: Tailwind Styling Not Applied
```bash
npm run build
```

## Deployment 🚀

### Deploy to Vercel
```bash
vercel
```

### Deploy to Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

### Environment Variables in Production
أضفها في إعدادات المنصة (Vercel/Netlify Settings)

## Contributing 🤝

المساهمات مرحب بها! يرجى:
1. Fork المشروع
2. أنشئ branch جديد
3. أرسل Pull Request

## Support 📞

للدعم الفني:
- 📧 البريد الإلكتروني من نافذة "بيانات التواصل"
- 💬 WhatsApp
- 👍 Facebook

## License 📄

MIT License - استخدم بحرية!

## Credits 👨‍💻

تم تطويره بواسطة فريق عمل متخصص في الذكاء الاصطناعي والويب.

---

<div align="center">
  
**Made with ❤️ for the Arabic Dev Community**

</div>
