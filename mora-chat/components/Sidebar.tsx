import React, { useState } from 'react';
import { User } from '../types';
import { 
  PlusIcon, TrashIcon, CreditCardIcon, UserIcon, 
  InformationCircleIcon, ChatBubbleLeftRightIcon, 
  ArrowRightOnRectangleIcon, QuestionMarkCircleIcon,
  CodeBracketSquareIcon, XMarkIcon, ChevronDownIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  activeView: string;
  setView: (view: string) => void;
  chats: any[];
  currentChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onDeleteAllChats: () => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenSupport: () => void;
  onOpenDeveloper: () => void;
  onOpenContact?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  user, onLogout, activeView, setView, chats, currentChatId,
  onNewChat, onSelectChat, onDeleteChat, onDeleteAllChats, isOpen, onClose,
  onOpenSupport, onOpenDeveloper, onOpenContact
}) => {
  const [expandedHistory, setExpandedHistory] = useState(true);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fadeIn"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`fixed inset-y-0 right-0 z-50 w-80 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700/50 transform transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) ${isOpen ? 'translate-x-0' : 'translate-x-full'} shadow-2xl flex flex-col`}>
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700/50 flex items-center justify-between">
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5">
                <XMarkIcon className="w-6 h-6" />
            </button>
            <h2 className="font-bold text-lg text-white">القائمة</h2>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          
          {/* 1. New Chat */}
          <button 
            onClick={() => { onNewChat(); setView('app'); onClose(); }}
            className="w-full flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white rounded-2xl transition-all shadow-lg group"
          >
            <PlusIcon className="w-6 h-6" />
            <span className="font-bold text-lg">دردشة جديدة</span>
          </button>

          {/* 2. Chat History */}
          <div className="space-y-1">
            <div 
              className="flex items-center justify-between text-slate-400 cursor-pointer hover:text-white px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-colors"
              onClick={() => setExpandedHistory(!expandedHistory)}
            >
              <div className="flex items-center gap-3">
                 <ChatBubbleLeftRightIcon className="w-5 h-5" />
                 <span className="font-semibold">سجل الدردشات</span>
              </div>
              <ChevronDownIcon className={`w-4 h-4 transition-transform ${expandedHistory ? 'rotate-180' : ''}`} />
            </div>
            
            {expandedHistory && (
              <div className="pl-2 space-y-1 animate-fadeIn border-r-2 border-slate-800 mr-4 pr-2 max-h-60 overflow-y-auto">
                <div className="flex justify-end mb-2">
                     {chats.length > 0 && (
                        <button onClick={(e) => { e.stopPropagation(); if(window.confirm('حذف كل الدردشات؟')) onDeleteAllChats(); }} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-500/10 transition-colors">
                            <TrashIcon className="w-3 h-3" /> حذف الكل
                        </button>
                     )}
                </div>
                {chats.length === 0 && <p className="text-xs text-slate-500 text-center py-2">لا توجد محادثات</p>}
                {chats.map(chat => (
                  <div key={chat.id} className={`group flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all border ${currentChatId === chat.id ? 'bg-slate-800 border-slate-700 text-white' : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
                    <span 
                      className="truncate text-sm flex-1 font-medium"
                      onClick={() => { onSelectChat(chat.id); setView('app'); onClose(); }}
                    >
                      {chat.title}
                    </span>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-1 rounded-md hover:bg-red-500/10 transition-all">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-800/50 my-2"></div>

          {/* 3. Plans */}
          <button 
              onClick={() => { setView('plans'); onClose(); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeView === 'plans' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
            >
              <CreditCardIcon className="w-5 h-5" />
              <span className="font-medium">الخطط والاشتراكات</span>
          </button>

          {/* 4. Profile */}
          <button 
              onClick={() => { setView('profile'); onClose(); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeView === 'profile' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
            >
               <UserIcon className="w-5 h-5" />
              <span className="font-medium">الملف الشخصي</span>
          </button>

          {/* 5. App Info */}
          <button 
              onClick={() => { setView('info'); onClose(); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeView === 'info' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
            >
               <InformationCircleIcon className="w-5 h-5" />
              <span className="font-medium">معلومات التطبيق</span>
          </button>

          {/* 6. Contact */}
          <button 
              onClick={() => { if(onOpenContact) onOpenContact(); onClose(); }}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all"
            >
              <EnvelopeIcon className="w-5 h-5" />
              <span className="font-medium">بيانات التواصل</span>
          </button>

          {/* 7. Support */}
          <button 
              onClick={onOpenSupport}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all"
            >
              <QuestionMarkCircleIcon className="w-5 h-5" />
              <span className="font-medium">الدعم الفني</span>
          </button>

          {/* 8. Developer */}
          <button 
              onClick={onOpenDeveloper}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all"
          >
              <CodeBracketSquareIcon className="w-5 h-5" />
              <span className="font-medium">المطور</span>
          </button>

        </div>

        {/* Footer: Logout */}
        <div className="p-4 border-t border-slate-700/50 bg-slate-900/30 backdrop-blur">
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-xl transition-all duration-300 font-bold"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;