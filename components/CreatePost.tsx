
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { createPost } from '../services/social';
import { Image, Video, X, Loader2, Send } from 'lucide-react';

interface CreatePostProps {
  currentUser: User;
  onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ currentUser, onPostCreated }) => {
  const [caption, setCaption] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'text'>('text');
  const [isLoading, setIsLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setMediaFile(file);
      
      // Determine type based on mime type
      const type = file.type.startsWith('video') ? 'video' : 'image';
      setMediaType(type);

      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setMediaPreview(previewUrl);
    }
  };

  const clearMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType('text');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!caption.trim() && !mediaFile) return;

    setIsLoading(true);
    const result = await createPost(currentUser, caption, mediaFile, mediaType);
    setIsLoading(false);

    if (result.success) {
      setCaption('');
      clearMedia();
      onPostCreated();
    } else {
      alert("Erro ao criar post. Tente novamente.");
    }
  };

  return (
    <div className="bg-[#262626] border border-[#363636] rounded-xl p-6 mb-6">
      <h2 className="text-xl font-bold mb-4">Criar Publicação</h2>
      
      <div className="flex gap-4 mb-4">
        <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden flex-shrink-0">
             <img src={currentUser.photoURL || "https://picsum.photos/100"} alt="You" className="w-full h-full object-cover" />
        </div>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={`O que você quer compartilhar hoje, ${currentUser.name}?`}
          className="w-full bg-transparent text-white resize-none border-none focus:ring-0 text-base min-h-[100px]"
        />
      </div>

      {mediaPreview && (
        <div className="relative mb-4 rounded-lg overflow-hidden bg-black max-h-[300px] flex items-center justify-center border border-[#363636]">
          <button 
            onClick={clearMedia}
            className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full hover:bg-black/80 z-10"
          >
            <X size={20} />
          </button>
          
          {mediaType === 'video' ? (
            <video src={mediaPreview} controls className="max-h-full max-w-full" />
          ) : (
            <img src={mediaPreview} alt="Preview" className="max-h-full object-contain" />
          )}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#363636] pt-4">
        <div className="flex gap-2">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,video/*"
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-blue-400 hover:bg-blue-500/10 px-3 py-2 rounded-lg transition-colors text-sm font-medium"
          >
            <Image size={20} />
            Foto/Vídeo
          </button>
        </div>

        <button 
          onClick={handleSubmit}
          disabled={isLoading || (!caption.trim() && !mediaFile)}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
          Publicar
        </button>
      </div>
    </div>
  );
};

export default CreatePost;
