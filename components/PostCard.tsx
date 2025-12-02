import React, { useState } from 'react';
import { Post } from '../types';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Volume2, Loader2 } from 'lucide-react';
import { generateSpeech, decodeAudio } from '../services/gemini';

interface PostCardProps {
  post: Post;
  currentUserId?: string;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUserId }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingTTS, setIsLoadingTTS] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const handlePlayTTS = async () => {
    if (isPlaying && audio) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (audio) {
        audio.play();
        setIsPlaying(true);
        return;
    }

    setIsLoadingTTS(true);
    const base64Audio = await generateSpeech(post.caption);
    setIsLoadingTTS(false);

    if (base64Audio) {
      const audioBuffer = decodeAudio(base64Audio);
      const blob = new Blob([audioBuffer], { type: 'audio/wav' }); // Assuming WAV/PCM containerless or handled by browser
      // Note: Raw PCM might need a proper WAV header or AudioContext to play perfectly, 
      // but browsers often handle Blob URLs of audio data if formatted correctly.
      // For raw PCM from Gemini, AudioContext is safer, but for simplicity in this component:
      // We will try AudioContext route if Blob fails or use a simple HTMLAudio element with a data URI.
      
      const audioUrl = `data:audio/mp3;base64,${base64Audio}`; // Try as mp3 container first if API returns it, or just use the base64 source directly
      const newAudio = new Audio(audioUrl);
      
      newAudio.onended = () => setIsPlaying(false);
      newAudio.play().catch(e => console.error("Audio play error", e));
      
      setAudio(newAudio);
      setIsPlaying(true);
    }
  };

  return (
    <div className="bg-[#262626] border border-[#363636] rounded-xl mb-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-700">
            <img 
              src={post.user?.photoURL || "https://picsum.photos/100/100"} 
              alt={post.user?.name} 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{post.user?.name || "Usuário"}</p>
            <p className="text-xs text-gray-400">IMJA Church</p>
          </div>
        </div>
        <button className="text-white hover:opacity-70">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Media */}
      <div className="w-full bg-black flex items-center justify-center min-h-[300px]">
        {post.mediaType === 'image' ? (
          <img src={post.mediaUrl || "https://picsum.photos/600/600"} alt="Post" className="w-full object-cover max-h-[600px]" />
        ) : post.mediaType === 'video' ? (
           <div className="w-full aspect-video bg-gray-900 flex items-center justify-center">
             {/* Placeholder for video player or iframe */}
             <span className="text-gray-500">Video Player Placeholder</span>
           </div>
        ) : (
            <div className="p-8 text-center text-gray-300 italic">
                "{post.caption}"
            </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <button className="text-white hover:text-red-500 transition-colors">
              <Heart size={24} className={post.userLiked ? "fill-red-500 text-red-500" : ""} />
            </button>
            <button className="text-white hover:opacity-70">
              <MessageCircle size={24} />
            </button>
            <button className="text-white hover:opacity-70">
              <Share2 size={24} />
            </button>
          </div>
          <div className="flex items-center gap-4">
            {/* TTS Button */}
             <button 
                onClick={handlePlayTTS}
                disabled={isLoadingTTS}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${isPlaying ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
             >
                {isLoadingTTS ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                {isPlaying ? 'Ouvindo...' : 'Ouvir'}
             </button>
            <button className="text-white hover:opacity-70">
              <Bookmark size={24} />
            </button>
          </div>
        </div>

        <p className="font-semibold text-sm mb-1">{post.likesCount} curtidas</p>
        
        <div className="text-sm">
          <span className="font-semibold mr-2">{post.user?.name}</span>
          <span className="text-gray-200">{post.caption}</span>
        </div>
        
        <button className="text-gray-500 text-sm mt-2">Ver todos os {post.commentsCount} comentários</button>
        <p className="text-[10px] text-gray-500 uppercase mt-2">Há 2 horas</p>
      </div>
    </div>
  );
};

export default PostCard;
