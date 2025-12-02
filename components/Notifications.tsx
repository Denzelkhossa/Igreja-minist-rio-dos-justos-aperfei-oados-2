import React, { useEffect, useState } from 'react';
import { FriendRequest } from '../types';
import { getPendingRequests, acceptFollowRequest, rejectFollowRequest } from '../services/social';
import { Loader2, Check, X, Bell } from 'lucide-react';

interface NotificationsProps {
  currentUserId: string;
}

const Notifications: React.FC<NotificationsProps> = ({ currentUserId }) => {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, [currentUserId]);

  const loadRequests = async () => {
    setLoading(true);
    const data = await getPendingRequests(currentUserId);
    setRequests(data);
    setLoading(false);
  };

  const handleAccept = async (req: FriendRequest) => {
    // Optimistic update
    setRequests(prev => prev.filter(r => r.id !== req.id));
    await acceptFollowRequest(req);
  };

  const handleReject = async (req: FriendRequest) => {
    setRequests(prev => prev.filter(r => r.id !== req.id));
    await rejectFollowRequest(req.id);
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Bell className="text-blue-500" /> Notificações
      </h2>

      {requests.length === 0 ? (
        <div className="text-center py-12 bg-[#262626] rounded-xl border border-[#363636]">
          <p className="text-gray-400">Nenhuma solicitação pendente no momento.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div key={req.id} className="flex items-center justify-between bg-[#262626] p-4 rounded-xl border border-[#363636]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700">
                  <img 
                    src={req.fromPhoto || "https://picsum.photos/100"} 
                    alt={req.fromName} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm text-white">
                    <span className="font-bold">{req.fromName}</span> quer seguir você.
                  </p>
                  <p className="text-xs text-gray-500">Solicitação de amizade</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleAccept(req)}
                  className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
                  title="Aceitar"
                >
                  <Check size={20} />
                </button>
                <button 
                  onClick={() => handleReject(req)}
                  className="p-2 bg-[#333] hover:bg-red-500/20 hover:text-red-500 rounded-lg text-gray-400 transition-colors"
                  title="Recusar"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;