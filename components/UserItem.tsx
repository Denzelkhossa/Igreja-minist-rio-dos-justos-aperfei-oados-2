
import React, { useState } from 'react';
import { User } from '../types';
import { sendFollowRequest } from '../services/social';
import { Loader2, UserPlus, Check, MessageCircle } from 'lucide-react';

interface UserItemProps {
  user: User;
  currentUser: User;
  onStartChat?: (userId: string) => void;
}

const UserItem: React.FC<UserItemProps> = ({ user, currentUser, onStartChat }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent'>('idle');

  const handleFollow = async () => {
    setStatus('loading');
    const result = await sendFollowRequest(currentUser, user.uid);
    if (result.success) {
      setStatus('sent');
    } else {
      setStatus('idle');
      console.log(result.message);
    }
  };

  if (user.uid === currentUser.uid) return null;

  return (
    <div className="flex items-center justify-between bg-[#262626] p-4 rounded-xl mb-2 border border-[#363636]">
      <div className="flex items-center gap-3">
        <img 
          src={user.photoURL || "https://picsum.photos/100"} 
          alt={user.name} 
          className="w-12 h-12 rounded-full object-cover bg-gray-700"
        />
        <div>
          <p className="font-semibold text-white">{user.name}</p>
          <p className="text-xs text-gray-400">{user.role === 'leader' ? 'Líder' : 'Membro'}</p>
        </div>
      </div>
      
      <div className="flex gap-2">
        {onStartChat && (
          <button
            onClick={() => onStartChat(user.uid)}
            className="p-2 bg-[#333] hover:bg-[#444] rounded-lg text-white transition-colors"
            title="Enviar Mensagem"
          >
            <MessageCircle size={20} />
          </button>
        )}

        <button 
          onClick={handleFollow}
          disabled={status !== 'idle'}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2
            ${status === 'sent' 
              ? 'bg-transparent border border-gray-600 text-gray-400' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
        >
          {status === 'loading' && <Loader2 size={16} className="animate-spin" />}
          {status === 'sent' && <><Check size={16} /> Solicitado</>}
          {status === 'idle' && <><UserPlus size={16} /> Seguir</>}
        </button>
      </div>
    </div>
  );
};

export default UserItem;
