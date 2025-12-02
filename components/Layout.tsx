
import React from 'react';
import { Home, Search, Heart, User, LogOut, Menu, PlusSquare, Map, Bell, MessageCircle } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  onOpenChat: () => void;
  user?: any;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, onLogout, onOpenChat, user }) => {
  const navItems = [
    { id: 'feed', icon: Home, label: 'Início' },
    { id: 'search', icon: Search, label: 'Pesquisar' },
    { id: 'create', icon: PlusSquare, label: 'Criar' },
    { id: 'messages', icon: MessageCircle, label: 'Mensagens' },
    { id: 'notifications', icon: Bell, label: 'Notificações' },
    { id: 'about', icon: Map, label: 'Sobre & Mapa' },
    { id: 'profile', icon: User, label: 'Perfil' },
  ];

  return (
    <div className="flex min-h-screen bg-black text-white">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-[#363636] px-4 py-6 z-20 bg-black">
        <div className="mb-8 px-2 flex items-center gap-3">
          <img src="https://i.ibb.co/BKqHhW9T/1763640488279.jpg" alt="Logo" className="w-10 h-10 rounded-lg" />
          <h1 className="text-xl font-bold tracking-tight">IMJA</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-4 px-4 py-3 w-full rounded-xl transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-white/10 font-bold text-white' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={24} className={`transition-transform group-hover:scale-110 ${activeTab === item.id ? 'stroke-[3px]' : ''}`} />
              <span>{item.label}</span>
            </button>
          ))}

          {/* Chat Button */}
          <button
            onClick={onOpenChat}
            className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-blue-400 hover:bg-blue-500/10 transition-all mt-4"
          >
            <div className="w-6 h-6 rounded-full border-2 border-blue-400 flex items-center justify-center text-xs font-bold">AI</div>
            <span>Assistant</span>
          </button>
        </nav>

        <button 
          onClick={onLogout}
          className="flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all mt-auto"
        >
          <LogOut size={24} />
          <span>Sair</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 w-full max-w-screen-xl mx-auto">
        <div className="max-w-[630px] mx-auto pt-8 pb-24 px-4">
          {children}
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-black border-t border-[#363636] flex justify-around items-center px-2 py-3 z-50">
        {navItems.map((item) => {
            // Hide some items on mobile to fit space if needed, or keep all with scroll
            if (['about', 'notifications'].includes(item.id)) return null; 
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`p-2 rounded-lg transition-colors ${
                  activeTab === item.id ? 'text-white' : 'text-gray-500'
                }`}
              >
                <item.icon size={24} className={activeTab === item.id ? 'stroke-[3px]' : ''} />
              </button>
            )
        })}
         <button onClick={onOpenChat} className="p-2 text-blue-400">
            <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-[10px] font-bold">AI</div>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
