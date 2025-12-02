
import React, { useState, useEffect, useRef } from 'react';
import { User, Conversation, ChatMessage } from '../types';
import { db } from '../services/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc, limit } from 'firebase/firestore';
import { sendMessage } from '../services/social';
import { Send, ArrowLeft, Loader2, User as UserIcon } from 'lucide-react';

interface ChatSystemProps {
  currentUser: User;
  initialChatId?: string | null;
  onCloseChat?: () => void;
}

const ChatSystem: React.FC<ChatSystemProps> = ({ currentUser, initialChatId, onCloseChat }) => {
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId || null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentChatUser, setCurrentChatUser] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Conversations List
  useEffect(() => {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUser.uid),
      orderBy('lastMessageTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const convos = await Promise.all(snapshot.docs.map(async (d) => {
        const data = d.data();
        // Identify the other user
        const otherUserId = data.participants.find((p: string) => p !== currentUser.uid);
        let otherUser: User | undefined;
        
        if (otherUserId) {
          const userDoc = await getDoc(doc(db, 'users', otherUserId));
          if (userDoc.exists()) {
             const uData = userDoc.data();
             otherUser = { ...uData, uid: uData.uid || userDoc.id } as User;
          }
        }

        return {
          id: d.id,
          ...data,
          otherUser
        } as Conversation;
      }));
      setConversations(convos);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Load Active Chat Messages
  useEffect(() => {
    if (!activeChatId) return;

    // Set current chat user header info
    const chat = conversations.find(c => c.id === activeChatId);
    if (chat && chat.otherUser) {
        setCurrentChatUser(chat.otherUser);
    } else if (initialChatId === activeChatId) {
       // If coming from direct link and list not loaded yet, fetch user
       // Simplified: we wait for list to load or could fetch specifically here
    }

    const q = query(
      collection(db, 'chats', activeChatId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      })) as ChatMessage[];
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    return () => unsubscribe();
  }, [activeChatId, conversations]);

  // If initialChatId changes prop
  useEffect(() => {
      if (initialChatId) setActiveChatId(initialChatId);
  }, [initialChatId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeChatId) return;
    const text = newMessage;
    setNewMessage('');
    await sendMessage(activeChatId, currentUser.uid, text);
  };

  // --- RENDER LIST ---
  if (!activeChatId) {
    return (
      <div className="h-[calc(100vh-140px)] flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Mensagens</h2>
        
        {loading ? (
           <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-500" /></div>
        ) : conversations.length === 0 ? (
           <div className="text-gray-500 text-center mt-10">Nenhuma conversa iniciada.</div>
        ) : (
           <div className="flex-1 overflow-y-auto space-y-2">
             {conversations.map(chat => (
               <div 
                 key={chat.id} 
                 onClick={() => setActiveChatId(chat.id)}
                 className="bg-[#262626] p-4 rounded-xl border border-[#363636] flex items-center gap-4 cursor-pointer hover:bg-[#333] transition-colors"
               >
                 <div className="w-12 h-12 rounded-full bg-gray-700 overflow-hidden">
                    <img 
                        src={chat.otherUser?.photoURL || "https://picsum.photos/100"} 
                        alt={chat.otherUser?.name} 
                        className="w-full h-full object-cover"
                    />
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                        <h4 className="font-bold text-white truncate">{chat.otherUser?.name || 'Usuário'}</h4>
                        <span className="text-[10px] text-gray-500">
                            {/* Simple date display logic could go here */}
                        </span>
                    </div>
                    <p className="text-sm text-gray-400 truncate">{chat.lastMessage || 'Iniciar conversa...'}</p>
                 </div>
               </div>
             ))}
           </div>
        )}
      </div>
    );
  }

  // --- RENDER CHAT WINDOW ---
  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-[#262626] rounded-xl border border-[#363636] overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-[#1a1a1a] border-b border-[#363636] flex items-center gap-3">
        <button onClick={() => { setActiveChatId(null); if (onCloseChat) onCloseChat(); }} className="md:hidden text-gray-400">
            <ArrowLeft size={24} />
        </button>
        <button onClick={() => setActiveChatId(null)} className="hidden md:block text-gray-400 hover:text-white mr-2">
            <ArrowLeft size={20} />
        </button>
        
        <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden">
            <img 
                src={currentChatUser?.photoURL || "https://picsum.photos/100"} 
                alt="User" 
                className="w-full h-full object-cover"
            />
        </div>
        <div>
            <h3 className="font-bold text-white">{currentChatUser?.name || 'Chat'}</h3>
            <p className="text-xs text-green-500">Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#121212]">
        {messages.map(msg => {
            const isMe = msg.senderId === currentUser.uid;
            return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${
                        isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-[#262626] text-gray-200 rounded-tl-none border border-[#363636]'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-[#1a1a1a] border-t border-[#363636]">
        <div className="flex items-center gap-2">
            <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Escreva sua mensagem..."
                className="flex-1 bg-[#262626] border border-[#363636] rounded-full px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button 
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="p-3 bg-blue-600 rounded-full text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                <Send size={20} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSystem;
