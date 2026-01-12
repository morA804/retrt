import React, { useState, useEffect } from 'react';
import { User, UserRole, PlanType, Message, ChatSession, PaymentRequest, PlanDetails } from './types';
import { PLANS, COUNTRIES, CONTACT_LINKS, APP_INFO, AVATARS, SITE_LOGO, SOUNDS, DEVELOPER_INFO } from './constants';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import ContactModal from './components/ContactModal';
import CodeGenerator from './components/CodeGenerator';
import { 
  CheckCircleIcon, ChartBarIcon, UsersIcon, BanknotesIcon, 
  UserIcon, PlusIcon, ClockIcon, ArrowRightIcon,
  ChevronDownIcon, TagIcon, ClipboardDocumentCheckIcon,
  NoSymbolIcon, TrashIcon, ArrowRightOnRectangleIcon,
  Bars3Icon, PencilSquareIcon, InformationCircleIcon,
  ShieldCheckIcon, SparklesIcon, QuestionMarkCircleIcon, ArrowDownIcon
} from '@heroicons/react/24/outline';
import { CameraIcon } from '@heroicons/react/24/solid';

// Mock Data
const MOCK_ADMIN: User = {
  id: 'admin-1',
  username: 'admen',
  email: 'Amr1221@gmail.com',
  role: UserRole.ADMIN,
  credits: 999999,
  plan: PlanType.YEARLY,
  planStatus: 'active',
  country: 'Egypt',
  referralCode: 'MoraChat-ADMIN',
  gender: 'male',
  avatar: AVATARS[0],
  createdAt: new Date().toISOString()
};

const MOCK_USERS_LIST: User[] = [
    { ...MOCK_ADMIN, username: 'Admin User', role: UserRole.ADMIN },
    { id: 'u2', username: 'Ahmed Ali', email: 'ahmed@gmail.com', role: UserRole.USER, credits: 50, plan: PlanType.FREE, planStatus: 'active', country: 'السعودية', referralCode: 'MoraChat-8821', gender: 'male', avatar: AVATARS[1], createdAt: '2025-01-10T10:00:00Z' },
    { id: 'u3', username: 'Sarah Ahmed', email: 'sarah@gmail.com', role: UserRole.USER, credits: 1200, plan: PlanType.WEEKLY, planStatus: 'active', country: 'مصر', referralCode: 'MoraChat-9932', gender: 'female', avatar: AVATARS[2], createdAt: '2025-01-12T14:30:00Z' },
];

function App() {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'app' | 'admin'>('landing');
  const [user, setUser] = useState<User | null>(null);
  
  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState<'male'|'female'|''>(''); 
  const [country, setCountry] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [avatarFile, setAvatarFile] = useState<string | null>(null); 
  const [error, setError] = useState('');

  // App State
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeAppView, setActiveAppView] = useState('app'); 
  const [paymentStep, setPaymentStep] = useState<'select' | 'pay' | 'confirm'>('select');
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [tempInput, setTempInput] = useState('');

  // Admin & Dynamic Data State
  const [appPlans, setAppPlans] = useState<Record<PlanType, PlanDetails>>(PLANS);
  const [adminSection, setAdminSection] = useState<'stats' | 'users' | 'payments' | 'confirmed' | 'coupons' | 'revenue' | 'edit_plans' | 'referrals'>('stats');
  const [mockPayments, setMockPayments] = useState<PaymentRequest[]>([]);
  const [usersList, setUsersList] = useState<User[]>(MOCK_USERS_LIST);
  const [coupons, setCoupons] = useState<{id: string, code: string, discount: number, days: number}[]>([]);
  const [visits, setVisits] = useState(15420);

  // Admin Modals
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: 10, days: 7 });
  const [showAddCreditModal, setShowAddCreditModal] = useState<string | null>(null); 
  const [creditAmount, setCreditAmount] = useState(0);
  const [showAssignPlanModal, setShowAssignPlanModal] = useState<string | null>(null); 
  const [planToAssign, setPlanToAssign] = useState<PlanType>(PlanType.FREE);

  // Info Modals
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportTimer, setSupportTimer] = useState<number | null>(null);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showCodeGenerator, setShowCodeGenerator] = useState(false);

  // --- Effects ---
  useEffect(() => {
    const storedUser = localStorage.getItem('mora_user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      if (parsed.role === UserRole.ADMIN) {
        setView('admin');
      } else {
        setView('app');
      }
    }
  }, []);

  // Support Timer Logic
  const handleSupportLinkClick = (url: string) => {
      let timeLeft = 3;
      setSupportTimer(timeLeft);
      const audio = new Audio(SOUNDS.timer);
      
      const interval = setInterval(() => {
          timeLeft -= 1;
          setSupportTimer(timeLeft);
          audio.play().catch(()=>{});
          if (timeLeft <= 0) {
              clearInterval(interval);
              setSupportTimer(null);
              window.open(url, '_blank');
          }
      }, 1000);
  };

  // --- Helpers ---
  const getPricing = (plan: PlanType, countryName: string = '') => {
      const basePrice = appPlans[plan].priceUSD;
      if (!countryName) return { price: basePrice, currency: '$' };

      if (countryName === 'مصر') return { price: appPlans[plan].priceEGP, currency: 'EGP' };
      if (countryName === 'السعودية') return { price: Math.ceil(basePrice * 3.75), currency: 'SAR' };
      if (countryName === 'الإمارات') return { price: Math.ceil(basePrice * 3.67), currency: 'AED' };
      if (countryName === 'الكويت') return { price: (basePrice * 0.30).toFixed(1), currency: 'KWD' };
      if (countryName === 'قطر') return { price: Math.ceil(basePrice * 3.64), currency: 'QAR' };
      
      return { price: basePrice, currency: '$' };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
              setAvatarFile(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleProfileImageUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0] && user) {
          const file = e.target.files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
              const newAvatar = reader.result as string;
              updateUser({ avatar: newAvatar });
          };
          reader.readAsDataURL(file);
      }
  };

  const updateUser = (updates: Partial<User>) => {
      if (!user) return;
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('mora_user', JSON.stringify(updatedUser));
  };

  // --- Auth Handlers ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (username === 'admen' && password === 'Amr1221@gmail.com') {
      setUser(MOCK_ADMIN);
      localStorage.setItem('mora_user', JSON.stringify(MOCK_ADMIN));
      setView('admin');
      return;
    }

    let foundUser = null;
    for(let i=0; i<localStorage.length; i++) {
        const key = localStorage.key(i);
        if(key?.startsWith('user_')) {
            const u = JSON.parse(localStorage.getItem(key)!);
            if(u.username === username && u.password === password) {
                foundUser = u;
                break;
            }
        }
    }

    if (foundUser) {
        setUser(foundUser);
        localStorage.setItem('mora_user', JSON.stringify(foundUser));
        setView('app');
        setSidebarOpen(false); 
        // Trigger Welcome Screen (ChatInterface with null chatId)
        setCurrentChatId(null);
    } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حروف وأرقام');
      return;
    }
    if (!gender) { setError('يرجى اختيار النوع'); return; }
    if (!country) { setError('يرجى اختيار الدولة'); return; }

    let startCredits = 350; 
    let referredBy = '';

    if (referralCode) {
        startCredits += 100;
        let referrerKey = null;
        let referrerUser = null;
        for(let i=0; i<localStorage.length; i++) {
            const key = localStorage.key(i);
            if(key?.startsWith('user_')) {
                const u = JSON.parse(localStorage.getItem(key)!);
                if(u.referralCode === referralCode) {
                    referrerKey = key;
                    referrerUser = u;
                    break;
                }
            }
        }
        if (referrerUser && referrerKey) {
            referrerUser.credits += 205;
            localStorage.setItem(referrerKey, JSON.stringify(referrerUser));
            referredBy = referrerUser.username;
        }
    }

    const uniqueCode = 'MoraChat-' + Math.floor(1000 + Math.random() * 9000);
    const finalAvatar = avatarFile || AVATARS[0];

    const newUser: User = {
      id: Date.now().toString(),
      username,
      email,
      role: UserRole.USER,
      credits: startCredits,
      plan: PlanType.FREE,
      planStatus: 'active',
      country,
      referralCode: uniqueCode,
      gender: gender as 'male'|'female',
      avatar: finalAvatar,
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(`user_${email}`, JSON.stringify({ ...newUser, password }));
    setUser(newUser);
    localStorage.setItem('mora_user', JSON.stringify(newUser));
    setUsersList([...usersList, newUser]);

    setActiveAppView('app');
    setCurrentChatId(null);
    setView('app');
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('mora_user');
    setUser(null);
    setView('landing');
  };

  // --- Chat Handlers ---
  const handleNewChat = (initialMessage?: string) => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: initialMessage ? initialMessage.substring(0, 20) + '...' : 'محادثة جديدة',
      messages: initialMessage ? [{
          id: Date.now().toString(),
          role: 'user',
          content: initialMessage,
          timestamp: Date.now()
      }] : [],
      createdAt: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
  };

  const updateCurrentChatMessages = (msgs: Message[]) => {
    if (!currentChatId) return;
    const updatedChats = chats.map(c => {
      if (c.id === currentChatId) {
        const title = msgs.length > 0 ? msgs[0].content.substring(0, 30) + '...' : 'محادثة جديدة';
        return { ...c, messages: msgs, title };
      }
      return c;
    });
    setChats(updatedChats);
  };
  
  const handleLikeMessage = (msgId: string) => {
      const updatedChats = chats.map(c => {
          const msgExists = c.messages.find(m => m.id === msgId);
          if (msgExists) {
              const updatedMsgs = c.messages.map(m => m.id === msgId ? { ...m, liked: !m.liked } : m);
              return { ...c, messages: updatedMsgs };
          }
          return c;
      });
      setChats(updatedChats);
  };

  // --- Payment Handler ---
  const handleConfirmPayment = () => {
    if (!selectedPlan || !user) return;
    
    const { price, currency } = getPricing(selectedPlan, user.country);
    
    const req: PaymentRequest = {
        id: Date.now().toString(),
        userId: user.id,
        username: user.username,
        plan: selectedPlan,
        amount: price,
        currency: currency,
        status: 'pending',
        date: new Date().toISOString()
    };
    
    const updatedUser = { 
        ...user, 
        planStatus: 'pending' as const,
        pendingPlan: selectedPlan
    };
    setUser(updatedUser);
    localStorage.setItem('mora_user', JSON.stringify(updatedUser)); 

    setMockPayments([...mockPayments, req]);
    setPaymentStep('confirm'); 
  };

  // --- Renderers ---

  const renderLanding = () => (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute w-96 h-96 bg-blue-600 rounded-full blur-[128px] -top-20 -right-20 opacity-20"></div>
        <div className="absolute w-96 h-96 bg-purple-600 rounded-full blur-[128px] -bottom-20 -left-20 opacity-20"></div>

        <div className="z-10 text-center p-8">
             <div className="mx-auto w-40 h-40 mb-8 relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full animate-ping opacity-20"></div>
                <div className="absolute inset-2 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full shadow-lg shadow-purple-500/50 flex items-center justify-center border-4 border-slate-800 overflow-hidden">
                    <img src={SITE_LOGO} alt="Mora" className="w-full h-full object-cover animate-pulse" />
                </div>
             </div>

            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-6 perspective-text animate-pulse">
                Mora Chat
            </h1>
            <p className="text-xl text-slate-300 mb-6 max-w-2xl mx-auto leading-relaxed font-semibold">
                منصة متخصصة للبرمجة والمحادثات الذكية. احصل على معلومات دقيقة وحلول برمجية فورية.
            </p>
            
            <div className="flex flex-col gap-4 w-full max-w-md mx-auto mt-8">
                <button onClick={() => setView('signup')} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-full font-bold text-lg hover:opacity-90 transition-all shadow-lg shadow-blue-900/50 hover:scale-105 animate-slideUp">
                    ابدأ الآن
                </button>
                <button onClick={() => setView('login')} className="text-white hover:text-blue-300 text-lg mt-4 font-semibold transition-colors">
                    تسجيل الدخول
                </button>
            </div>
        </div>
    </div>
  );

  const renderProfile = () => {
    const maxCredits = appPlans[user?.plan || PlanType.FREE].credits;
    const progress = Math.min(100, (user?.credits || 0) / maxCredits * 100);

    return (
    <div className="p-8 h-full overflow-y-auto animate-fadeIn pb-24">
      <button 
          onClick={() => setActiveAppView('app')} 
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-all bg-slate-800/50 hover:bg-slate-800 py-2 px-4 rounded-full w-fit"
      >
          <ArrowRightIcon className="w-5 h-5" /> الرجوع للمحادثة
      </button>

      <h2 className="text-3xl font-black mb-8 border-b border-slate-700 pb-4">الملف الشخصي</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col items-center space-y-6 bg-slate-800/30 p-6 rounded-3xl border border-slate-700">
           <div className="relative w-32 h-32 group">
               <div className="w-full h-full rounded-full overflow-hidden border-4 border-slate-600 shadow-xl">
                    <img src={user?.avatar} alt="Profile" className="w-full h-full object-cover" />
               </div>
               <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20">
                    <CameraIcon className="w-8 h-8 text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleProfileImageUpdate} />
               </label>
           </div>
           
           <div className="text-center">
                <h3 className="text-2xl font-bold">{user?.username}</h3>
                <p className="text-slate-400 text-sm mb-4">{user?.email}</p>
                <div className="flex gap-2 justify-center">
                    <span className="bg-slate-900 px-3 py-1 rounded-full text-xs text-slate-400 border border-slate-700">{user?.country}</span>
                    <span className="bg-slate-900 px-3 py-1 rounded-full text-xs text-slate-400 border border-slate-700">{user?.gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                </div>
           </div>
        </div>
        
        <div className="space-y-6">
             <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 p-6 rounded-3xl border border-blue-500/30 relative overflow-hidden">
                 <div className="relative z-10">
                     <h3 className="text-lg font-bold text-blue-300 mb-2">الخطة الحالية</h3>
                     <div className="flex justify-between items-center mb-4">
                         <span className="text-3xl font-black text-white">{appPlans[user?.plan || PlanType.FREE].name}</span>
                         <button onClick={() => setActiveAppView('plans')} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-xl text-xs font-bold transition-colors">
                             ترقية الخطة
                         </button>
                     </div>
                     
                     <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                         <div className="flex justify-between text-sm mb-2 font-bold">
                             <span>الرصيد المتاح</span>
                             <span className="text-blue-400">{user?.credits} / {maxCredits}</span>
                         </div>
                         <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                             <div 
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000 ease-out" 
                                style={{width: `${progress}%`}}
                             ></div>
                         </div>
                     </div>
                 </div>
             </div>
        </div>
      </div>
    </div>
  )};

  const renderPlans = () => (
    <div className="p-8 h-full overflow-y-auto animate-fadeIn pb-24">
      <button 
          onClick={() => { setActiveAppView('app'); setPaymentStep('select'); }} 
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-all bg-slate-800/50 hover:bg-slate-800 py-2 px-4 rounded-full w-fit shadow-lg"
      >
          <ArrowRightIcon className="w-5 h-5" /> الرجوع للمحادثة
      </button>

      <div className="text-center mb-10">
          <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-4">خطط الاشتراك</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">اختر الخطة المناسبة لاحتياجاتك واستمتع بمميزات حصرية.</p>
      </div>

      {paymentStep === 'select' && (
          <div className="grid grid-cols-1 gap-6 max-w-lg mx-auto">
            {Object.values(appPlans).map((plan: PlanDetails) => {
                const isPending = user?.planStatus === 'pending' && user?.pendingPlan === plan.id;
                const { price, currency } = getPricing(plan.id as PlanType, user?.country);
                
                return (
                <div 
                    key={plan.id} 
                    className={`relative bg-slate-800/50 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex flex-row items-center overflow-hidden ${selectedPlan === plan.id ? 'border-blue-500 bg-slate-800' : 'border-slate-700 hover:border-slate-600'}`}
                >
                    <div className={`w-2 h-full absolute right-0 bg-gradient-to-b ${plan.id === PlanType.FREE ? 'from-gray-500 to-slate-500' : plan.id === PlanType.WEEKLY ? 'from-blue-500 to-indigo-500' : plan.id === PlanType.MONTHLY ? 'from-purple-500 to-pink-500' : 'from-yellow-400 to-orange-500'}`}></div>
                    
                    <div className="p-5 flex-1 mr-4">
                        <div className="flex justify-between items-center mb-1">
                             <h3 className="text-lg font-bold">{plan.name}</h3>
                             <div className="text-xl font-black text-blue-400">{price} <span className="text-xs text-slate-500">{currency}</span></div>
                        </div>
                        <div className="text-xs text-slate-400 flex gap-3">
                             <span>{plan.credits} نقطة</span>
                             <span>|</span>
                             <span>{plan.id === PlanType.FREE ? 'مجاني' : plan.id === PlanType.WEEKLY ? 'اسبوعي' : plan.id === PlanType.MONTHLY ? 'شهري' : 'سنوي'}</span>
                        </div>
                    </div>
                    
                    <button 
                         onClick={() => { setSelectedPlan(plan.id as PlanType); setPaymentStep('pay'); }}
                         disabled={user?.plan === plan.id || isPending}
                         className={`ml-4 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                             user?.plan === plan.id ? 'text-slate-500' : isPending ? 'text-yellow-500' : 'bg-white text-slate-900 hover:bg-blue-50'
                         }`}
                    >
                         {user?.plan === plan.id ? 'الحالية' : isPending ? 'مراجعة' : 'اشتراك'}
                    </button>
                </div>
            )})}
          </div>
      )}

      {paymentStep === 'pay' && selectedPlan && (
          <div className="max-w-md mx-auto bg-slate-800 rounded-3xl border border-slate-700 p-8 animate-slideUp text-center">
              <h2 className="text-2xl font-bold mb-6">تأكيد الاشتراك: {appPlans[selectedPlan].name}</h2>
              
              <div className="bg-slate-900 rounded-2xl p-4 mb-6 border border-slate-700/50">
                   <div className="text-sm text-slate-400 mb-1">المبلغ المطلوب</div>
                   <div className="text-3xl font-black text-green-400">
                       {getPricing(selectedPlan, user?.country).price} {getPricing(selectedPlan, user?.country).currency}
                   </div>
              </div>

              <div className="space-y-4 mb-8">
                  <a 
                    href={CONTACT_LINKS.instapay} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full bg-purple-600 hover:bg-purple-500 p-4 rounded-xl text-white font-bold transition-all shadow-lg hover:scale-105"
                  >
                      الدفع عبر InstaPay
                  </a>
              </div>

              <p className="text-xs text-slate-400 mb-4">بعد إتمام عملية التحويل، اضغط على الزر أدناه لتأكيد الطلب.</p>

              <button 
                  onClick={handleConfirmPayment}
                  className="w-full bg-green-600 hover:bg-green-500 text-white p-4 rounded-xl font-bold shadow-lg transition-all"
              >
                  تأكيد الدفع (أتممت التحويل)
              </button>

              <button onClick={() => setPaymentStep('select')} className="mt-4 text-slate-500 text-sm hover:text-white">تراجع</button>
          </div>
      )}

      {paymentStep === 'confirm' && (
           <div className="max-w-md mx-auto bg-slate-800 rounded-3xl border border-slate-700 p-8 animate-slideUp text-center">
               <div className="w-16 h-16 bg-yellow-500/20 text-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                   <ClockIcon className="w-8 h-8" />
               </div>
               <h2 className="text-2xl font-bold mb-4 text-white">تتم المراجعة</h2>
               <p className="text-slate-400 mb-8">
                   تم استلام طلبك بنجاح. سيتم تفعيل الباقة تلقائياً بعد مراجعة المسؤول لعملية الدفع.
               </p>
               <button 
                  onClick={() => { setPaymentStep('select'); setActiveAppView('app'); }}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold"
               >
                   العودة للرئيسية
               </button>
           </div>
      )}
    </div>
  );

  const renderAuth = (currentView: 'login' | 'signup') => (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-[20%] -left-[10%] w-[700px] h-[700px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute -bottom-[20%] -right-[10%] w-[700px] h-[700px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
        </div>

        {/* Transparent Frameless Container */}
        <div className="bg-transparent w-full max-w-md relative z-10 animate-slideUp p-4">
            <div className="flex justify-center mb-6">
                <img src={SITE_LOGO} alt="Mora" className="w-20 h-20 object-cover rounded-2xl shadow-2xl" />
            </div>
            
            <h2 className="text-4xl font-black text-center mb-2 text-white">
                {currentView === 'login' ? 'مرحباً بك' : 'حساب جديد'}
            </h2>
            <p className="text-slate-400 text-center mb-10 text-sm">
                {currentView === 'login' ? 'سجل دخولك للمتابعة' : 'انضم لعالم الذكاء الاصطناعي'}
            </p>

            {error && (
                <div className="bg-red-500/20 text-red-300 p-3 rounded-xl mb-6 text-sm font-bold text-center border border-red-500/30">
                    {error}
                </div>
            )}

            <form onSubmit={currentView === 'login' ? handleLogin : handleSignup} className="space-y-6">
                {currentView === 'signup' && (
                    <>
                        {/* Transparent Avatar Upload with Arrow */}
                        <div className="flex flex-col items-center justify-center mb-6">
                            <label className="relative cursor-pointer group">
                                <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-600 group-hover:border-blue-500 transition-colors">
                                    {avatarFile ? (
                                        <img src={avatarFile} className="w-full h-full object-cover" alt="avatar" />
                                    ) : (
                                        <UserIcon className="w-10 h-10 text-slate-500" />
                                    )}
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-blue-600 rounded-full p-1.5 shadow-lg">
                                    <ArrowDownIcon className="w-4 h-4 text-white" />
                                </div>
                                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                            </label>
                            <span className="text-xs text-slate-500 mt-2 font-bold">الصورة اختياري</span>
                        </div>

                        <div className="bg-slate-800/40 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-800/60 transition-colors">
                            <UserIcon className="w-5 h-5 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="اسم المستخدم" 
                                className="bg-transparent w-full focus:outline-none text-white placeholder-slate-500"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bg-slate-800/40 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-800/60 transition-colors">
                            <ArrowRightOnRectangleIcon className="w-5 h-5 text-slate-500" />
                            <input 
                                type="email" 
                                placeholder="البريد الإلكتروني" 
                                className="bg-transparent w-full focus:outline-none text-white placeholder-slate-500"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </>
                )}

                {currentView === 'login' && (
                     <div className="bg-slate-800/40 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-800/60 transition-colors">
                        <UserIcon className="w-5 h-5 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="اسم المستخدم" 
                            className="bg-transparent w-full focus:outline-none text-white placeholder-slate-500"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                )}

                <div className="bg-slate-800/40 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-800/60 transition-colors">
                    <ShieldCheckIcon className="w-5 h-5 text-slate-500" />
                    <input 
                        type="password" 
                        placeholder="كلمة المرور" 
                        className="bg-transparent w-full focus:outline-none text-white placeholder-slate-500"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {currentView === 'signup' && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-800/40 p-4 rounded-2xl relative">
                                <select 
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value as any)}
                                    className="bg-transparent w-full focus:outline-none text-slate-300 appearance-none z-10 relative cursor-pointer"
                                    required
                                >
                                    <option value="" disabled className="bg-slate-900">النوع</option>
                                    <option value="male" className="bg-slate-900">ذكر</option>
                                    <option value="female" className="bg-slate-900">أنثى</option>
                                </select>
                            </div>

                            <div className="bg-slate-800/40 p-4 rounded-2xl relative">
                                <select 
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    className="bg-transparent w-full focus:outline-none text-slate-300 appearance-none z-10 relative cursor-pointer"
                                    required
                                >
                                    <option value="" disabled className="bg-slate-900">الدولة</option>
                                    {COUNTRIES.map(c => (
                                        <option key={c} value={c} className="bg-slate-900">{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        
                        <div className="bg-slate-800/40 p-4 rounded-2xl flex items-center gap-3">
                            <TagIcon className="w-5 h-5 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="كود الدعوة (اختياري)" 
                                className="bg-transparent w-full focus:outline-none text-white placeholder-slate-500"
                                value={referralCode}
                                onChange={(e) => setReferralCode(e.target.value)}
                            />
                        </div>
                    </>
                )}

                <button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-900/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4 text-lg"
                >
                    {currentView === 'login' ? 'دخول' : 'إنشاء الحساب'}
                </button>
            </form>

            <div className="mt-8 text-center">
                <button 
                    onClick={() => { setView(currentView === 'login' ? 'signup' : 'login'); setError(''); }}
                    className="text-slate-400 hover:text-white transition-colors text-sm"
                >
                    {currentView === 'login' ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
                </button>
            </div>
        </div>
    </div>
  );

  const renderAdmin = () => (
    <div className="flex h-screen bg-slate-900 text-white overflow-hidden">
        {/* Admin Sidebar */}
        <div className="w-64 bg-slate-800 border-l border-slate-700 flex flex-col">
            <div className="p-6 border-b border-slate-700 flex items-center gap-3">
                 <img src={SITE_LOGO} className="w-8 h-8 rounded-lg" alt="Admin" />
                 <span className="font-bold text-lg">لوحة التحكم</span>
            </div>
            
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {[
                    { id: 'stats', label: 'الإحصائيات', icon: ChartBarIcon },
                    { id: 'users', label: 'المستخدمين', icon: UsersIcon },
                    { id: 'payments', label: 'طلبات الدفع', icon: BanknotesIcon },
                    { id: 'confirmed', label: 'عمليات ناجحة', icon: ClipboardDocumentCheckIcon },
                    { id: 'coupons', label: 'كوبونات الخصم', icon: TagIcon },
                    { id: 'edit_plans', label: 'تعديل الخطط', icon: PencilSquareIcon },
                ].map(item => (
                    <button
                        key={item.id}
                        onClick={() => setAdminSection(item.id as any)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${adminSection === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'}`}
                    >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-700">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    <span>تسجيل الخروج</span>
                </button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-slate-900 p-8">
            <header className="mb-8 flex justify-between items-center">
                <h1 className="text-3xl font-black">
                    {adminSection === 'stats' ? 'الإحصائيات' : adminSection === 'payments' ? 'طلبات الدفع' : 'الإدارة'}
                </h1>
                <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-400">
                    مرحباً، {user?.username}
                </div>
            </header>

            {adminSection === 'payments' && (
                <div className="grid gap-4">
                    {mockPayments.filter(p => p.status === 'pending').map(p => (
                        <div key={p.id} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex justify-between items-center animate-slideUp">
                            <div>
                                <div className="font-bold text-lg">{p.username}</div>
                                <div className="text-sm text-slate-400">
                                    خطة: {appPlans[p.plan].name} | المبلغ: {p.amount} {p.currency}
                                </div>
                                <div className="text-xs text-slate-500 mt-1">{new Date(p.date).toLocaleString()}</div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => {
                                        setMockPayments(mockPayments.map(mp => mp.id === p.id ? { ...mp, status: 'approved' } : mp));
                                        
                                        const updatedUsers = usersList.map(u => {
                                            if (u.id === p.userId) {
                                                return {
                                                    ...u,
                                                    plan: p.plan,
                                                    planStatus: 'active' as const,
                                                    credits: u.credits + appPlans[p.plan].credits, 
                                                    pendingPlan: undefined
                                                };
                                            }
                                            return u;
                                        });
                                        setUsersList(updatedUsers);

                                        if (user?.id === p.userId) {
                                            const me = updatedUsers.find(u => u.id === user.id);
                                            if (me) {
                                                setUser(me);
                                                localStorage.setItem('mora_user', JSON.stringify(me));
                                            }
                                        }
                                        alert('تم تفعيل الباقة وإضافة الرصيد!');
                                    }}
                                    className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-bold"
                                >
                                    تفعيل
                                </button>
                                <button 
                                    onClick={() => {
                                         setMockPayments(mockPayments.map(mp => mp.id === p.id ? { ...mp, status: 'rejected' } : mp));
                                         setUsersList(usersList.map(u => u.id === p.userId ? { ...u, planStatus: 'rejected', pendingPlan: undefined } : u));
                                    }}
                                    className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-bold"
                                >
                                    رفض
                                </button>
                            </div>
                        </div>
                    ))}
                    {mockPayments.filter(p => p.status === 'pending').length === 0 && (
                        <div className="text-center py-10 text-slate-500">لا توجد طلبات دفع معلقة.</div>
                    )}
                </div>
            )}
            
            {/* Reuse other admin sections from before implicitly */}
            {adminSection === 'users' && (
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden animate-fadeIn">
                     <table className="w-full text-right">
                        <thead className="bg-slate-700/50 text-slate-300">
                            <tr>
                                <th className="p-4">المستخدم</th>
                                <th className="p-4">البريد</th>
                                <th className="p-4">الخطة</th>
                                <th className="p-4">الرصيد</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {usersList.map(u => (
                                <tr key={u.id} className="hover:bg-slate-700/30 transition-colors">
                                    <td className="p-4 flex items-center gap-3">
                                        <img src={u.avatar} className="w-8 h-8 rounded-full" alt="avatar" />
                                        {u.username}
                                    </td>
                                    <td className="p-4 text-slate-400">{u.email}</td>
                                    <td className="p-4">{appPlans[u.plan].name}</td>
                                    <td className="p-4 font-mono">{u.credits}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
  );

  const renderApp = () => (
      <div className="flex h-screen bg-slate-900 text-white overflow-hidden relative dir-rtl">
        {/* Sidebar */}
        <Sidebar
          user={user!}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeView={activeAppView}
          setView={setActiveAppView}
          onLogout={handleLogout}
          chats={chats}
          currentChatId={currentChatId}
          onNewChat={() => { handleNewChat(); if(window.innerWidth < 768) setSidebarOpen(false); }}
          onSelectChat={(id) => { setCurrentChatId(id); setActiveAppView('app'); if(window.innerWidth < 768) setSidebarOpen(false); }}
          onDeleteChat={(id) => setChats(chats.filter(c => c.id !== id))}
          onDeleteAllChats={() => setChats([])}
          onOpenSupport={() => setShowSupportModal(true)}
          onOpenDeveloper={() => setShowDeveloperModal(true)}
          onOpenContact={() => setShowContactModal(true)}
        />

        {/* Main Content */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'md:mr-80' : 'mr-0'}`}>
           
           {/* Header: Menu (Right/Start) -- Logo (Left/End) */}
           <div className="h-16 bg-slate-900/90 backdrop-blur border-b border-slate-700/50 flex items-center justify-between px-4 z-40">
              
              {/* Right: Menu Toggle (RTL Start) */}
              <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <Bars3Icon className="w-8 h-8" />
              </button>

              {/* Center: Title (Optional) */}
              <div className="hidden md:block text-slate-500 text-sm font-medium">
                 {chats.find(c => c.id === currentChatId)?.title || 'محادثة جديدة'}
              </div>

              {/* Left: Logo & Credits (RTL End) */}
              <div className="flex items-center gap-3">
                 <div className="hidden md:block text-left">
                    <h1 className="font-bold text-lg leading-tight">Mora Chat</h1>
                    <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
                        <span>{user?.credits} نقطة</span>
                        <SparklesIcon className="w-3 h-3 text-yellow-500" />
                    </div>
                 </div>
                 <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg border border-slate-600">
                    <img src={SITE_LOGO} className="w-full h-full object-cover" alt="Logo" />
                 </div>
              </div>
           </div>

           {/* View Content */}
           <div className="flex-1 overflow-hidden relative">
              {activeAppView === 'app' && (
                 <ChatInterface
                    user={user!}
                    chatId={currentChatId || 'new'}
                    messages={chats.find(c => c.id === currentChatId)?.messages || []}
                    setMessages={(msgs) => {
                       if (!currentChatId) {
                           handleNewChat(msgs[0]?.content);
                       } else {
                           updateCurrentChatMessages(msgs);
                       }
                    }}
                    onUpdateCredits={(newCredits) => updateUser({ credits: newCredits })}
                    onLikeMessage={handleLikeMessage}
                    onShowPlans={() => setActiveAppView('plans')}
                 />
              )}
              {activeAppView === 'plans' && renderPlans()}
              {activeAppView === 'profile' && renderProfile()}
              {activeAppView === 'info' && (
                  <div className="p-8 h-full overflow-y-auto animate-fadeIn text-center flex flex-col items-center justify-center">
                      <img src={SITE_LOGO} className="w-32 h-32 rounded-3xl mb-6 shadow-2xl" alt="Mora" />
                      <h2 className="text-4xl font-black mb-2">Mora Chat</h2>
                      <span className="bg-slate-800 px-3 py-1 rounded-full text-slate-400 text-sm mb-8">{APP_INFO.version}</span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
                          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                              <h3 className="font-bold text-lg mb-2">الإصدار</h3>
                              <p className="text-slate-400">{APP_INFO.releaseDate}</p>
                          </div>
                          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                              <h3 className="font-bold text-lg mb-2">الحالة</h3>
                              <p className="text-green-400">{APP_INFO.status}</p>
                          </div>
                          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                              <h3 className="font-bold text-lg mb-2">المطور</h3>
                              <p className="text-purple-400">{DEVELOPER_INFO.name}</p>
                          </div>
                      </div>
                      
                      <button onClick={() => setActiveAppView('app')} className="mt-12 text-slate-400 hover:text-white flex items-center gap-2">
                          <ArrowRightIcon className="w-4 h-4" /> العودة للدردشة
                      </button>
                  </div>
              )}
           </div>
        </div>
        
        {/* Support Modal */}
        {showSupportModal && (
            <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 animate-fadeIn" onClick={() => setShowSupportModal(false)}>
                <div className="bg-slate-800 p-8 rounded-3xl max-w-md w-full border border-slate-700 relative" onClick={e => e.stopPropagation()}>
                    <h2 className="text-2xl font-black mb-6 text-center flex items-center justify-center gap-2">
                        <QuestionMarkCircleIcon className="w-8 h-8 text-blue-500" />
                        الدعم الفني
                    </h2>
                    <div className="space-y-4">
                        <button onClick={() => handleSupportLinkClick(CONTACT_LINKS.whatsapp)} className="w-full p-4 bg-slate-900 rounded-xl flex items-center gap-4 hover:bg-green-900/20 transition-all">
                             <img src={SOUNDS.timer ? "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" : ""} className="w-8 h-8" alt="wa"/>
                             <span>WhatsApp</span>
                             {supportTimer && <span className="mr-auto text-xs animate-pulse">جاري التحويل {supportTimer}...</span>}
                        </button>
                         <button onClick={() => handleSupportLinkClick(CONTACT_LINKS.facebook)} className="w-full p-4 bg-slate-900 rounded-xl flex items-center gap-4 hover:bg-blue-900/20 transition-all">
                             <span className="font-bold">Facebook</span>
                        </button>
                    </div>
                    <button onClick={() => setShowSupportModal(false)} className="mt-6 w-full py-3 text-slate-500">إلغاء</button>
                </div>
            </div>
        )}

        {/* Developer Modal */}
        {showDeveloperModal && (
            <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 animate-fadeIn" onClick={() => setShowDeveloperModal(false)}>
                <div className="bg-slate-800 p-8 rounded-3xl max-w-sm w-full border border-slate-700 text-center relative overflow-hidden" onClick={e => e.stopPropagation()}>
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-600/20 to-transparent"></div>
                    <div className="relative z-10">
                        <div className="w-32 h-32 mx-auto rounded-full border-4 border-slate-700 shadow-2xl overflow-hidden mb-6">
                            <img src={DEVELOPER_INFO.image} className="w-full h-full object-cover" alt="Dev" />
                        </div>
                        <h2 className="text-2xl font-black mb-1">{DEVELOPER_INFO.name}</h2>
                        <p className="text-blue-400 text-sm font-bold mb-4">{DEVELOPER_INFO.title}</p>
                        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                            مطور برمجيات شامل ومتخصص في دمج تقنيات الذكاء الاصطناعي. {DEVELOPER_INFO.exp}.
                        </p>
                        <button onClick={() => setShowDeveloperModal(false)} className="w-full bg-slate-700 hover:bg-slate-600 py-3 rounded-xl font-bold">إغلاق</button>
                    </div>
                </div>
            </div>
        )}

        {/* Contact Modal */}
        <ContactModal
          isOpen={showContactModal}
          onClose={() => setShowContactModal(false)}
          user={user}
        />

        {/* Code Generator Modal */}
        <CodeGenerator
          isOpen={showCodeGenerator}
          onClose={() => setShowCodeGenerator(false)}
          user={user}
        />

      </div>
  );

  return (
    <div className="font-sans antialiased text-white selection:bg-blue-500 selection:text-white dir-rtl">
      {view === 'landing' && renderLanding()}
      {view === 'login' && renderAuth('login')}
      {view === 'signup' && renderAuth('signup')}
      {view === 'admin' && renderAdmin()}
      {view === 'app' && user && renderApp()}
    </div>
  );
}

export default App;