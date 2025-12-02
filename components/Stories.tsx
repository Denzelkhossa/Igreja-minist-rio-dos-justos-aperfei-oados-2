import React from 'react';
import { Story } from '../types';
import { Plus, Loader2 } from 'lucide-react';

interface StoriesProps {
  stories: Story[];
  currentUserPhoto?: string;
  onCreateStory: () => void;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

const Stories: React.FC<StoriesProps> = ({ 
  stories, 
  currentUserPhoto, 
  onCreateStory,
  onLoadMore,
  hasMore,
  isLoading
}) => {
  
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    // Se o usuário rolou até perto do final (50px de margem)
    if (scrollWidth - (scrollLeft + clientWidth) < 50) {
      if (!isLoading && hasMore) {
        onLoadMore();
      }
    }
  };

  return (
    <div 
      className="bg-[#262626] border border-[#363636] rounded-xl p-4 mb-6 overflow-x-auto no-scrollbar"
      onScroll={handleScroll}
    >
      <div className="flex gap-4 min-w-max items-center">
        {/* Create Story */}
        <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={onCreateStory}>
          <div className="w-[66px] h-[66px] rounded-full p-[2px] border-2 border-dashed border-gray-600 flex items-center justify-center">
             <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center overflow-hidden relative">
                <img src={currentUserPhoto || "https://picsum.photos/100/100"} alt="You" className="w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Plus className="text-white drop-shadow-md" size={24} />
                </div>
             </div>
          </div>
          <span className="text-xs text-white">Criar</span>
        </div>

        {/* Story List */}
        {stories.map((story) => (
          <div key={story.id} className="flex flex-col items-center gap-1 cursor-pointer group">
            <div className="w-[66px] h-[66px] rounded-full p-[2px] bg-gradient-to-tr from-yellow-500 to-pink-600 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-full bg-black p-[2px]">
                <img 
                    src={story.user?.photoURL || "https://picsum.photos/100/100"} 
                    alt={story.user?.name} 
                    className="w-full h-full rounded-full object-cover" 
                />
              </div>
            </div>
            <span className="text-xs text-white max-w-[70px] truncate">{story.user?.name || "User"}</span>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex flex-col items-center gap-1 min-w-[66px]">
            <div className="w-[66px] h-[66px] rounded-full flex items-center justify-center bg-gray-800">
               <Loader2 className="animate-spin text-gray-400" size={24} />
            </div>
            <span className="text-xs text-gray-500">Carregando</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stories;