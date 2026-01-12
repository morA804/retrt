import React, { useState, useEffect, useRef } from 'react';
import { generateResponse } from '../services/geminiService';
import { Message, User, PlanType } from '../types';
import { MODELS, SITE_LOGO, SOUNDS, APP_FEATURES } from '../constants';
import { 
    PaperAirplaneIcon, CodeBracketIcon, DevicePhoneMobileIcon, ComputerDesktopIcon,
    ClipboardDocumentIcon, ShareIcon, HandThumbUpIcon, HandThumbDownIcon, HeartIcon,
    LockClosedIcon, EyeIcon, ArrowDownTrayIcon, CheckCircleIcon,
    ChevronDownIcon, PencilSquareIcon, XMarkIcon
} from '@heroicons/react/24/solid';
import { HeartIcon as HeartOutline } from '@heroicons/react/24/outline';

interface ChatInterfaceProps {
  user: User;
  chatId: string;
  messages: Message[];
  setMessages: (msgs: Message[]) => void;
  onUpdateCredits: (newCredits: number) => void;
  onLikeMessage: (msgId: string) => void;
  onShowPlans?: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, chatId, messages, setMessages, onUpdateCredits, onLikeMessage, onShowPlans }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [codePreview, setCodePreview] = useState<string>('');
  const [previewMode, setPreviewMode] = useState<'mobile' | 'desktop'>('desktop');
  const [typingPlaceholder, setTypingPlaceholder] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  
  // Mobile specific: Toggle between Chat and Code
  const [showCodeMobile, setShowCodeMobile] = useState(false);

  // Plan Workflow State
  const [isPlanPending, setIsPlanPending] = useState(false);
  const [isEditingPlan, setIsEditingPlan] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fullPlaceholderText = "اكتب رسالتك هنا... | Mora Chat ⚡";

  // Sounds (Soft Volume)
  const playSound = (url: string) => {
      const audio = new Audio(url);
      audio.volume = 0.4; // Softer volume
      audio.play().catch(()=>{});
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Greeting Logic - Show welcome message if chat is new
  useEffect(() => {
    if (messages.length === 0) {
        setLoading(true);
        setTimeout(() => {
            const greetingMsg: Message = {
                id: 'init-greet',
                role: 'model',
                content: `أهلاً بك ${user.username}، كيف يمكنني مساعدتك اليوم؟`,
                timestamp: Date.now()
            };
            setMessages([greetingMsg]);
            playSound(SOUNDS.receive);
            setLoading(false);
        }, 800);
    }
  }, [chatId]);

  // Code Parsing & Auto Preview & Plan Detection
  useEffect(() => {
    scrollToBottom();
    const lastMsg = messages[messages.length - 1];
    
    if (lastMsg && lastMsg.role === 'model') {
      // 1. Detect Code
      const codeBlock = lastMsg.content.match(/```(?:tsx|typescript|javascript|html|css|python)?\n([\s\S]*?)```/);
      if (codeBlock) {
        setCodePreview(codeBlock[1]);
        if (!codePreview) {
            playSound(SOUNDS.success); // Play success sound on first code gen
            setShowCodeMobile(true); // Auto show code on mobile when generated
        }
      }

      // 2. Detect Plan
      if (lastMsg.content.includes('[PLAN_PENDING]')) {
          setIsPlanPending(true);
      } else {
          setIsPlanPending(false);
      }
    }
  }, [messages]);

  // Typing Effect for Placeholder
  useEffect(() => {
      let currentIndex = 0;
      let isDeleting = false;
      let timeoutId: any;

      const type = () => {
          const currentText = fullPlaceholderText;
          
          if (!isDeleting && currentIndex <= currentText.length) {
              setTypingPlaceholder(currentText.substring(0, currentIndex));
              currentIndex++;
              timeoutId = setTimeout(type, 100);
          } else if (isDeleting && currentIndex >= 0) {
              setTypingPlaceholder(currentText.substring(0, currentIndex));
              currentIndex--;
              timeoutId = setTimeout(type, 50);
          } else {
              isDeleting = !isDeleting;
              timeoutId = setTimeout(type, 2000);
          }
      };

      timeoutId = setTimeout(type, 100);
      return () => clearTimeout(timeoutId);
  }, []);

  // Helper to check model lock
  const isModelLocked = (model: typeof MODELS[0]) => {
      return !model.isFree && user.plan === PlanType.FREE;
  };

  // Check if Free Plan is Locked due to 0 credits
  const isFreePlanLocked = user.plan === PlanType.FREE && user.credits <= 0;

  const handleSend = async (overrideInput?: string) => {
    if (isFreePlanLocked) {
        if(onShowPlans) onShowPlans();
        return;
    }

    const textToSend = overrideInput || input;
    if (!textToSend.trim() || user.credits <= 0 || loading) return;

    // Check model lock status before sending
    const currentModel = MODELS.find(m => m.id === selectedModel) || MODELS[0];
    if (isModelLocked(currentModel)) {
        if(onShowPlans) onShowPlans();
        return;
    }

    playSound(SOUNDS.send);
    onUpdateCredits(Math.max(0, user.credits - currentModel.cost));

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setIsEditingPlan(false); // Reset edit mode if active

    const botMsgId = (Date.now() + 1).toString();
    const botMsg: Message = {
      id: botMsgId,
      role: 'model',
      content: '',
      timestamp: Date.now()
    };
    setMessages([...newMessages, botMsg]);

    try {
      let accumulatedText = '';
      let soundPlayed = false;
      
      await generateResponse(newMessages, selectedModel, user.username, (text) => {
        accumulatedText += text;
        if (!soundPlayed && accumulatedText.length > 0) {
            playSound(SOUNDS.receive); // Play sound as soon as response starts
            soundPlayed = true;
        }
        setMessages([...newMessages, { ...botMsg, content: accumulatedText }]);
      });
      // Fallback sound if streaming was too fast or failed to trigger
      if (!soundPlayed) playSound(SOUNDS.receive); 
      
    } catch (error) {
      setMessages([...newMessages, { ...botMsg, content: "عذراً، حدث خطأ." }]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (user.plan === PlanType.FREE) {
        if(onShowPlans) onShowPlans();
        return;
    }
    navigator.clipboard.writeText(text);
    showToast("تم النسخ بنجاح");
  };

  const showToast = (msg: string) => {
      setToast(msg);
      setTimeout(() => setToast(null), 2000);
  };

  const handleDownload = (content: string) => {
      if (user.plan === PlanType.FREE) {
          if(onShowPlans) onShowPlans();
          return; 
      }
      
      const element = document.createElement("a");
      const file = new Blob([content], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = "code.txt";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showToast("تم التحميل");
  };

  // Plan Handlers
  const handleApprovePlan = () => {
      handleSend("موافقة، ابدأ في كتابة الكود.");
  };

  const handleEditPlan = () => {
      setIsEditingPlan(true);
      setInput("أريد تعديل الخطه: "); // Pre-fill input
  };

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden relative">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-slate-900 z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-30"></div>
          <div className="absolute top-[-20%] right-[-20%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] left-[-20%] w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </div>
      
      {toast && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[60] bg-green-600/90 backdrop-blur-md text-white px-6 py-3 rounded-2xl shadow-2xl animate-fadeIn flex items-center gap-3 border border-green-400/30">
              <CheckCircleIcon className="w-5 h-5" />
              <span className="font-bold">{toast}</span>
          </div>
      )}

      {/* Floating Toggle for Mobile (Only if code exists) */}
      {codePreview && (
          <button 
            onClick={() => setShowCodeMobile(!showCodeMobile)}
            className="md:hidden fixed bottom-24 right-4 z-50 p-4 rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-500/50 hover:bg-blue-500 transition-all border border-white/20"
          >
              {showCodeMobile ? <PaperAirplaneIcon className="w-6 h-6 rotate-180 transform scale-x-[-1]" /> : <CodeBracketIcon className="w-6 h-6" />}
          </button>
      )}

      {/* Left: Chat Area */}
      <div className={`flex flex-col h-full transition-all duration-300 relative z-10 
          ${codePreview ? 'md:w-1/2 md:border-l md:border-slate-700/50' : 'w-full'}
          ${showCodeMobile ? 'hidden md:flex' : 'flex'}
      `}>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-thin scrollbar-thumb-slate-700">
            {messages.length === 0 || (messages.length === 1 && messages[0].id === 'init-greet') ? (
                <div className="h-full flex flex-col items-center justify-center animate-fadeIn pb-20">
                    <img src={SITE_LOGO} className="w-24 h-24 mb-6 rounded-2xl shadow-2xl opacity-80" alt="Logo" />
                    <h2 className="text-3xl font-black mb-6 text-white text-center">Mora Chat</h2>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl w-full px-4">
                        {APP_FEATURES.map((feat, i) => (
                            <div key={i} className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500/50 p-4 rounded-xl text-center transition-all duration-300 transform hover:-translate-y-1">
                                <div className="text-2xl mb-2">{feat.icon}</div>
                                <div className="font-bold text-sm text-slate-300">{feat.text}</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            {messages.map((msg) => {
                const isCodeOnly = msg.role === 'model' && msg.content.trim().startsWith('```') && msg.content.trim().endsWith('```');
                const displayContent = msg.content.replace('[PLAN_PENDING]', '');
                const isUser = msg.role === 'user';

                return (
                <div 
                    key={msg.id} 
                    className={`flex w-full gap-3 ${isUser ? 'justify-start' : 'justify-end'} animate-slideUp group`} 
                >
                    
                    {/* User Avatar (Right) */}
                    {isUser && (
                        <div className="flex-shrink-0 self-start mt-1">
                            <div className="w-10 h-10 rounded-full border-2 border-slate-600/50 flex items-center justify-center overflow-hidden bg-slate-800 shadow-xl">
                                <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                            </div>
                        </div>
                    )}

                    {/* Bot Avatar (Left) */}
                    {!isUser && (
                         <div className="flex-shrink-0 self-start mt-1 order-last"> 
                            <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)] bg-slate-900 border-2 border-blue-500/30 overflow-hidden p-1">
                                <img src={SITE_LOGO} alt="Mora" className="w-full h-full object-cover rounded-full" />
                            </div>
                        </div>
                    )}

                    {/* Message Bubble */}
                    <div className={`flex flex-col max-w-[85%] ${isUser ? 'items-start' : 'items-end'}`}>
                        
                        <div className={`rounded-2xl px-6 py-4 shadow-xl backdrop-blur-md relative overflow-hidden text-right ${
                            isUser
                            ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-none border border-blue-500/30' 
                            : 'bg-slate-800/90 border border-slate-700/50 text-slate-200 rounded-tl-none'
                        }`}>
                            {/* Typing Indicator */}
                            {!isUser && loading && msg.content === '' ? (
                                <div className="flex items-center gap-1.5 h-6">
                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></span>
                                </div>
                            ) : (
                                <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed" dir="auto">
                                    {isCodeOnly ? "تم توليد الكود (انظر المعاينة):" : displayContent}
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        {msg.content !== '' && (
                            <div className={`flex gap-2 mt-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${isUser ? 'justify-start' : 'justify-end'}`} dir="rtl">
                                <button onClick={() => { if(user.plan !== PlanType.FREE) copyToClipboard(displayContent); else onShowPlans && onShowPlans(); }} className="text-slate-500 hover:text-white transition-colors" title="نسخ">
                                    {user.plan === PlanType.FREE ? <LockClosedIcon className="w-3 h-3 text-yellow-500" /> : <ClipboardDocumentIcon className="w-4 h-4" />}
                                </button>
                                
                                {!isUser && (
                                    <>
                                        <button 
                                            onClick={() => onLikeMessage(msg.id)}
                                            className={`transition-colors ${msg.liked ? 'text-red-500' : 'text-slate-500 hover:text-red-400'}`} 
                                            title="إعجاب"
                                        >
                                            {msg.liked ? <HeartIcon className="w-4 h-4" /> : <HeartOutline className="w-4 h-4" />}
                                        </button>
                                    </>
                                )}
                                <span className="text-[10px] text-slate-600 self-center mr-2">{new Date(msg.timestamp).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                        )}
                    </div>
                </div>
            )})}
            
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area / Plan Buttons */}
        <div className="p-4 bg-slate-900/80 backdrop-blur-xl border-t border-slate-700/50 relative z-20">
             
             {isPlanPending && !loading ? (
                 <div className="flex gap-4 justify-center py-4 animate-slideUp">
                     <button 
                        onClick={handleApprovePlan}
                        className="bg-green-600 hover:bg-green-500 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-green-900/20 flex items-center gap-2 transform hover:scale-105 transition-all"
                     >
                         <CheckCircleIcon className="w-5 h-5" />
                         موافقة على الخطة
                     </button>
                     <button 
                        onClick={handleEditPlan}
                        className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg flex items-center gap-2 transform hover:scale-105 transition-all"
                     >
                         <PencilSquareIcon className="w-5 h-5" />
                         تعديل
                     </button>
                 </div>
             ) : (
                <div className="relative max-w-4xl mx-auto bg-slate-800/50 rounded-3xl border border-slate-700 shadow-2xl overflow-hidden group focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/50 transition-all hover:border-slate-600">
                    
                    {/* RED LOCK OVERLAY FOR FREE PLAN EXPIRED */}
                    {isFreePlanLocked && (
                        <div className="absolute inset-0 bg-slate-900/90 z-50 flex flex-col items-center justify-center text-center p-4 backdrop-blur-sm animate-fadeIn">
                            <LockClosedIcon className="w-8 h-8 text-red-500 mb-2 animate-bounce" />
                            <p className="text-white font-bold mb-2">نفذت النقاط المجانية</p>
                            <button 
                                onClick={onShowPlans}
                                className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg hover:shadow-red-900/50 transition-all"
                            >
                                اشتراك الآن
                            </button>
                        </div>
                    )}

                    {/* Selector */}
                    <div className="flex items-center gap-3 px-4 py-2 bg-slate-800/80 border-b border-slate-700/50 backdrop-blur-sm relative">
                        <img src={SITE_LOGO} className="w-6 h-6 object-cover rounded-full border border-slate-600" alt="logo" />
                        <span className="text-xs text-slate-400 font-medium">الموديل:</span>
                        <div className="relative flex-1">
                            <select 
                                value={selectedModel}
                                onChange={(e) => {
                                    const model = MODELS.find(m => m.id === e.target.value);
                                    if(isModelLocked(model!) && onShowPlans) {
                                        onShowPlans();
                                    } else {
                                        setSelectedModel(e.target.value);
                                    }
                                }}
                                className="w-full bg-transparent text-xs text-blue-400 font-bold focus:outline-none cursor-pointer hover:text-blue-300 transition-colors appearance-none pr-8 relative z-20"
                                disabled={loading}
                            >
                                {MODELS.map((m, idx) => (
                                    <option key={idx} value={m.id} className="bg-slate-800 text-white">
                                        {m.name} ({m.desc}) {isModelLocked(m) ? '🔒' : ''}
                                    </option>
                                ))}
                            </select>
                            
                            <ChevronDownIcon className="w-3 h-3 text-blue-400 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                        </div>
                    </div>

                    <div className="flex items-end p-2 relative">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder={isEditingPlan ? "اكتب تعديلاتك على الخطة..." : typingPlaceholder}
                            className="w-full bg-transparent text-white max-h-32 min-h-[50px] px-4 py-3 focus:outline-none focus:ring-0 resize-none scrollbar-hide text-base transition-all placeholder:text-slate-500/50 text-right"
                            dir="auto"
                            disabled={loading || user.credits <= 0}
                            autoFocus={isEditingPlan}
                        />
                        <button 
                            onClick={() => handleSend()}
                            disabled={loading || user.credits <= 0 || !input.trim()}
                            className={`p-3 rounded-2xl transition-all duration-300 mb-1 ml-1 ${
                                loading || !input.trim() 
                                ? 'bg-slate-700/50 text-slate-500 cursor-not-allowed' 
                                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:scale-105 active:scale-95'
                            }`}
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <PaperAirplaneIcon className="w-5 h-5 transform -rotate-180 scale-x-[-1]" /> 
                            )}
                        </button>
                    </div>
                </div>
             )}
        </div>
      </div>

      {/* Right: Code Preview & Tools */}
      {codePreview && (
          <div className={`
              flex-col bg-[#0d1117] border-r border-slate-700 shadow-2xl z-20 animate-slideLeft
              ${showCodeMobile ? 'flex w-full absolute inset-0' : 'hidden md:flex md:w-1/2'}
          `}>
              
              {/* Tool Header - 4 Buttons */}
              <div className="p-3 bg-[#161b22] flex justify-between items-center border-b border-slate-700">
                  
                  {/* Mobile Back Button */}
                  <button onClick={() => setShowCodeMobile(false)} className="md:hidden p-2 text-slate-400 hover:text-white mr-2">
                      <XMarkIcon className="w-6 h-6" />
                  </button>

                  <div className="flex items-center gap-2 md:gap-3 flex-1 overflow-x-auto scrollbar-hide">
                      
                      {/* Download Button (Locked for Free) */}
                      <button 
                        onClick={() => handleDownload(codePreview)} 
                        className={`p-2 rounded-lg transition-all flex-shrink-0 relative group ${user.plan === PlanType.FREE ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed' : 'bg-slate-800 hover:bg-purple-600 text-white'}`} 
                        title="تحميل"
                      >
                          <ArrowDownTrayIcon className="w-5 h-5" />
                          {user.plan === PlanType.FREE && <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5"><LockClosedIcon className="w-2 h-2 text-black" /></div>}
                      </button>

                      {/* Copy Button (Locked for Free) */}
                      <button 
                        onClick={() => copyToClipboard(codePreview)} 
                        className={`p-2 rounded-lg transition-all flex-shrink-0 relative group ${user.plan === PlanType.FREE ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed' : 'bg-slate-800 hover:bg-blue-600 text-white'}`} 
                        title="نسخ"
                      >
                          <ClipboardDocumentIcon className="w-5 h-5" />
                          {user.plan === PlanType.FREE && <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5"><LockClosedIcon className="w-2 h-2 text-black" /></div>}
                      </button>

                      {/* View Code (Open) */}
                      <button className="p-2 bg-slate-800 hover:bg-green-600 text-white rounded-lg transition-all flex-shrink-0" title="فتح الكود">
                          <CodeBracketIcon className="w-5 h-5" />
                      </button>

                      {/* Preview Button (Open) */}
                      <button onClick={() => setPreviewMode(previewMode === 'desktop' ? 'mobile' : 'desktop')} className={`p-2 rounded-lg transition-all flex-shrink-0 ${previewMode === 'mobile' ? 'bg-orange-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400'}`} title="معاينة (Review)">
                          <EyeIcon className="w-5 h-5" />
                      </button>
                  </div>

                  <div className="flex bg-slate-800 rounded-lg p-1 ml-2">
                      <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded-md transition-all ${previewMode === 'mobile' ? 'bg-blue-600 shadow' : 'hover:bg-slate-700'}`}>
                          <DevicePhoneMobileIcon className="w-4 h-4 text-white" />
                      </button>
                      <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded-md transition-all ${previewMode === 'desktop' ? 'bg-blue-600 shadow' : 'hover:bg-slate-700'}`}>
                          <ComputerDesktopIcon className="w-4 h-4 text-white" />
                      </button>
                  </div>
              </div>

              <div className={`flex-1 overflow-auto p-6 ${previewMode === 'mobile' ? 'flex justify-center bg-slate-900' : ''}`}>
                 <div className={`${previewMode === 'mobile' ? 'w-[375px] h-[667px] border-[8px] border-slate-700 rounded-[30px] overflow-hidden bg-black shadow-2xl' : 'w-full h-full'}`}>
                    <pre className="text-sm font-mono text-green-400 whitespace-pre-wrap h-full w-full p-4 overflow-auto scrollbar-thin scrollbar-thumb-slate-700">
                        {codePreview}
                    </pre>
                 </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ChatInterface;