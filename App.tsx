
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { auth, db } from './services/firebase';
import { searchUsers, getPaginatedStories, startConversation } from './services/social';
import { User, Post, Story } from './types';

// Components
import Layout from './components/Layout';
import AuthScreens from './components/AuthScreens';
import PostCard from './components/PostCard';
import Stories from './components/Stories';
import AIChat from './components/AIChat';
import MapAssistant from './components/MapAssistant';
import UserItem from './components/UserItem';
import Notifications from './components/Notifications';
import CreatePost from './components/CreatePost';
import ChatSystem from './components/ChatSystem';
import { Search } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed');
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Data State
  const [posts, setPosts] = useState<Post[]>([]);
  
  // Stories State
  const [stories, setStories] = useState<Story[]>([]);
  const [storiesPage, setStoriesPage] = useState(1);
  const [isStoriesLoading, setIsStoriesLoading] = useState(false);
  const [hasMoreStories, setHasMoreStories] = useState(true);
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [foundUsers, setFoundUsers] = useState<User[]>([]);

  // Chat State
  const [directChatId, setDirectChatId] = useState<string | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData({ ...data, uid: data.uid || user.uid } as User);
        } else {
           setUserData({
             uid: user.uid,
             name: user.displayName || 'User',
             email: user.email || '',
             role: 'member',
             photoURL: user.photoURL || undefined
           });
        }
      } else {
        setCurrentUser(null);
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Posts Listener
  useEffect(() => {
    if (!currentUser) return;
    
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      
      if (fetchedPosts.length > 0) {
        setPosts(fetchedPosts);
      } else {
        setPosts([
            {
                id: '1',
                userId: 'admin',
                caption: 'Bem-vindos ao novo portal do IMJA! Que a paz do Senhor esteja com todos.',
                mediaType: 'image',
                mediaUrl: 'https://images.unsplash.com/photo-1548625361-8889691c3a79?q=80&w=1000',
                likesCount: 12,
                commentsCount: 3,
                createdAt: new Date(),
                user: { uid: 'admin', name: 'IMJA Oficial', email: 'admin@imja.org', role: 'leader' }
            }
        ]);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Initial Stories Load
  useEffect(() => {
      if (currentUser) {
          loadStories(1);
      }
  }, [currentUser]);

  const loadStories = async (page: number) => {
      setIsStoriesLoading(true);
      const newStories = await getPaginatedStories(page);
      
      if (newStories.length === 0) {
          setHasMoreStories(false);
      } else {
          setStories(prev => page === 1 ? newStories : [...prev, ...newStories]);
          setStoriesPage(page);
      }
      setIsStoriesLoading(false);
  };

  const handleLoadMoreStories = () => {
      if (!isStoriesLoading && hasMoreStories) {
          loadStories(storiesPage + 1);
      }
  };

  // Search Effect
  useEffect(() => {
      if (activeTab === 'search') {
          handleSearch();
      }
  }, [activeTab]);

  const handleSearch = async () => {
      const users = await searchUsers(searchTerm);
      setFoundUsers(users);
  };

  const handleStartChat = async (targetUserId: string) => {
      if (!userData) return;
      const targetUser = foundUsers.find(u => u.uid === targetUserId);
      if (!targetUser) return; // Should optimize to fetch if not in found list

      try {
          const chatId = await startConversation(userData, targetUser);
          setDirectChatId(chatId);
          setActiveTab('messages');
      } catch (e) {
          console.error("Failed to start chat", e);
      }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreens onLoginSuccess={() => {}} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={(tab) => { setActiveTab(tab); if(tab !== 'messages') setDirectChatId(null); }}
      onLogout={handleLogout}
      onOpenChat={() => setIsChatOpen(true)}
      user={userData}
    >
      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div className="animate-in fade-in duration-500">
            <Stories 
                stories={stories} 
                currentUserPhoto={userData?.photoURL}
                onCreateStory={() => alert("Em breve: Criar Story")}
                onLoadMore={handleLoadMoreStories}
                hasMore={hasMoreStories}
                isLoading={isStoriesLoading}
            />
            
            {posts.map(post => (
                <PostCard key={post.id} post={post} currentUserId={currentUser.uid} />
            ))}
        </div>
      )}

      {/* Create Post Tab */}
      {activeTab === 'create' && userData && (
        <div className="animate-in fade-in duration-500">
           <CreatePost 
             currentUser={userData} 
             onPostCreated={() => setActiveTab('feed')} 
           />
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && userData && (
        <div className="animate-in fade-in duration-500">
           <ChatSystem 
             currentUser={userData} 
             initialChatId={directChatId} 
             onCloseChat={() => setDirectChatId(null)}
           />
        </div>
      )}

      {/* Search Tab */}
      {activeTab === 'search' && (
         <div className="animate-in fade-in duration-500">
             <h2 className="text-2xl font-bold mb-6">Pesquisar Membros</h2>
             
             <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Buscar irmãos na fé..." 
                    className="w-full bg-[#262626] border border-[#363636] rounded-xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-blue-500 transition-colors" 
                />
             </div>

             <div className="space-y-2">
                 <h3 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wider">Sugestões de Amizade</h3>
                 {foundUsers.map(user => (
                     <UserItem 
                        key={user.uid} 
                        user={user} 
                        currentUser={userData!} 
                        onStartChat={handleStartChat}
                     />
                 ))}
                 {foundUsers.length === 0 && (
                     <p className="text-center text-gray-500 mt-10">Nenhum usuário encontrado.</p>
                 )}
             </div>
         </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && userData && (
          <Notifications currentUserId={userData.uid} />
      )}

      {/* About Tab */}
      {activeTab === 'about' && (
          <div className="animate-in fade-in duration-500 space-y-6">
              <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-8 mb-8 text-center">
                  <h1 className="text-3xl font-bold mb-2">IMJA</h1>
                  <p className="opacity-90">Ministério dos Justos Aperfeiçoados</p>
              </div>

              {/* Pass userData to MapAssistant so leaders can register cells */}
              <MapAssistant currentUser={userData || undefined} />

              <div className="bg-[#262626] border border-[#363636] rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4">Sobre Nós</h3>
                  <p className="text-gray-300 leading-relaxed mb-4">
                      Fundada com a missão de levar a Palavra de Deus a todos os povos, nossa igreja tem se dedicado a formar discípulos de Cristo através do ensino sólido, da adoração genuína e do amor prático.
                  </p>
              </div>
          </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && userData && (
          <div className="animate-in fade-in duration-500">
              <div className="bg-[#262626] border border-[#363636] rounded-xl p-8 mb-6">
                  <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="w-24 h-24 rounded-full border-4 border-blue-500 overflow-hidden">
                          <img src={userData.photoURL || "https://picsum.photos/200"} alt={userData.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="text-center md:text-left flex-1">
                          <h2 className="text-2xl font-bold">{userData.name}</h2>
                          <p className="text-gray-400 mb-4">{userData.bio}</p>
                          <div className="flex justify-center md:justify-start gap-8 text-center">
                              <div>
                                  <div className="font-bold text-xl">{userData.postsCount || 0}</div>
                                  <div className="text-xs text-gray-500">Posts</div>
                              </div>
                              <div>
                                  <div className="font-bold text-xl">{userData.followers || 0}</div>
                                  <div className="text-xs text-gray-500">Seguidores</div>
                              </div>
                              <div>
                                  <div className="font-bold text-xl">{userData.following || 0}</div>
                                  <div className="text-xs text-gray-500">Seguindo</div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Global AI Chat Modal */}
      <AIChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </Layout>
  );
}

export default App;