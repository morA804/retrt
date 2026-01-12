import { PlanType, PlanDetails } from './types';

export const SITE_LOGO = "https://i.postimg.cc/ncpbFGRb/file-0000000061cc71f4a07b80d12594ec52.png";

export const SOUNDS = {
  send: "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3", // Soft pop
  receive: "https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3", // Soft chime
  success: "https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3",
  timer: "https://assets.mixkit.co/active_storage/sfx/2570/2570-preview.mp3" // Tick sound
};

export const AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Cal",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Dave",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Elmo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Flo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Gogo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Hanna",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Ian",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jazebelle",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Lilly",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Max"
];

// Arabic Countries First, then specific Foreign countries
export const COUNTRIES = [
  "مصر", "السعودية", "الإمارات", "الكويت", "قطر", "البحرين", "عمان", "الأردن", 
  "فلسطين", "لبنان", "سوريا", "العراق", "اليمن", "السودان", "ليبيا", "تونس", 
  "الجزائر", "المغرب", "موريتانيا", "الصومال", "جيبوتي", "جزر القمر", "تشاد", 
  "النيجر", "مالي", "السنغال", "غامبيا", "غينيا", "سيراليون", "بوركينا فاسو", 
  "بنين", "توغو", "ساحل العاج", "الكاميرون", "نيجيريا", "الغابون", "الكونغو", 
  "جمهورية أفريقيا الوسطى", "إريتريا", "إثيوبيا", "جنوب السودان", "تنزانيا", 
  "كينيا", "أوغندا", "رواندا",
  "United States", "United Kingdom", "Germany", "France", "Italy", "Spain", 
  "Canada", "Australia", "Japan", "China", "South Korea", "India", "Brazil", 
  "Argentina", "Mexico", "Turkey", "Netherlands", "Sweden", "Norway", "Denmark"
];

// Updated Models with Free/Premium Logic
export const MODELS = [
  { id: "gemini-flash-lite-latest", name: "Qwen 3 (Lite)", cost: 1, desc: "1 نقطة", isFree: true },
  { id: "gemini-3-flash-preview", name: "Mistral Small (Flash)", cost: 2, desc: "2 نقطة", isFree: true },
  { id: "gemini-3-pro-preview", name: "Devstral 2512 (Pro)", cost: 5, desc: "5 نقاط", isFree: false },
  { id: "gemini-3-pro-preview", name: "Google Gemma 3 (Max)", cost: 8, desc: "8 نقاط", isFree: false },
];

export const PLANS: Record<PlanType, PlanDetails> = {
  [PlanType.FREE]: {
    id: PlanType.FREE,
    name: "مجانية",
    priceUSD: 0,
    priceEGP: 0,
    credits: 350,
    sites: 2,
    chatCost: 0.8,
    features: ["350 نقطة", "موقعين", "دعم أساسي"],
    style: "border-gray-500 bg-slate-800"
  },
  [PlanType.WEEKLY]: {
    id: PlanType.WEEKLY,
    name: "أسبوعية",
    priceUSD: 4,
    priceEGP: 200,
    credits: 1500,
    sites: 5,
    chatCost: 2,
    features: ["1500 نقطة", "5 مواقع", "دعم فني متميز"],
    style: "border-blue-500 bg-slate-800 shadow-blue-900/20"
  },
  [PlanType.MONTHLY]: {
    id: PlanType.MONTHLY,
    name: "شهرية",
    priceUSD: 20,
    priceEGP: 1000,
    credits: 9000,
    sites: 22,
    chatCost: 4,
    features: ["9000 نقطة", "22 موقع", "أولوية في الرد", "توليد أكواد متقدم"],
    style: "border-purple-500 bg-gradient-to-br from-slate-800 to-purple-900/20"
  },
  [PlanType.YEARLY]: {
    id: PlanType.YEARLY,
    name: "سنوية",
    priceUSD: 239,
    priceEGP: 11500,
    credits: 70000,
    sites: 45,
    chatCost: 15,
    features: ["70000 نقطة", "45 موقع", "دعم VIP", "وصول لأحدث النماذج", "سرعة فائقة"],
    style: "border-yellow-500 bg-gradient-to-br from-slate-800 to-yellow-900/20 shadow-yellow-500/10"
  }
};

export const CONTACT_LINKS = {
  facebook: "https://www.facebook.com/share/1CDtFCSPVD/",
  instagram: "https://www.instagram.com/eltopamr55?igsh=MWJ2MzJqaXBlZzRlaQ==",
  telegram: "https://t.me/elto47",
  email: "amrloutfy2006@gmail.com",
  whatsapp: "https://wa.me/201067941806",
  instapay: "https://ipn.eg/S/amrlotfylotfyosmanosm/instapay/51a5Jh"
};

// Real brand icons for support
export const SUPPORT_ICONS = {
  facebook: "https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg",
  whatsapp: "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg",
  telegram: "https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg",
  instagram: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png",
  email: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg"
};

export const DEVELOPER_INFO = {
  name: "Amr Lotfy",
  title: "Full Stack Engineer & AI Specialist",
  exp: "خبرة سنتين",
  image: "https://i.postimg.cc/6qkf0ynb/20260104203339612.jpg", // Updated Image
  skills: [
      { name: "Full Stack", color: "bg-blue-500" },
      { name: "AI Integration", color: "bg-purple-500" },
      { name: "UI/UX Design", color: "bg-pink-500" },
      { name: "Cyber Security", color: "bg-green-500" }
  ]
};

export const APP_INFO = {
  version: "7.2",
  releaseDate: "11/1/2026",
  status: "Server Active 🟢"
};

export const APP_FEATURES = [
  { text: "سرعة فائقة", icon: "⚡" },
  { text: "نماذج ذكية", icon: "🤖" },
  { text: "توليد أكواد", icon: "💻" },
  { text: "شات للمحادثات", icon: "💬" },
  { text: "تصحيح أخطاء", icon: "🛠️" }
];