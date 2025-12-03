
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  updateDoc,
  increment,
  orderBy,
  onSnapshot,
  setDoc,
  getDoc,
  limit
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import { User, FriendRequest, Story, Post, Conversation, ChatMessage, Cell } from '../types';

// --- CELLS (CÉLULAS) ---

export const registerCell = async (
  leaderUser: User,
  name: string,
  description: string,
  locationLink: string
) => {
  try {
    await addDoc(collection(db, 'cells'), {
      leaderId: leaderUser.uid,
      leaderName: leaderUser.name,
      name,
      description,
      locationLink,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Error registering cell:", error);
    return { success: false, error };
  }
};

export const getCells = async (): Promise<Cell[]> => {
  try {
    const q = query(collection(db, 'cells'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Cell[];
  } catch (error) {
    console.error("Error fetching cells:", error);
    return [];
  }
};

// --- POSTS & MEDIA ---

export const createPost = async (
  user: User, 
  caption: string, 
  file: File | null, 
  mediaType: 'image' | 'video' | 'text'
) => {
  try {
    let mediaUrl = '';

    if (file) {
      const storageRef = ref(storage, `posts/${user.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      mediaUrl = await getDownloadURL(snapshot.ref);
    }

    const postData: Omit<Post, 'id'> = {
      userId: user.uid,
      user: {
        uid: user.uid,
        name: user.name,
        role: user.role,
        photoURL: user.photoURL,
        email: user.email
      },
      caption,
      mediaType,
      mediaUrl,
      likesCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, 'posts'), postData);
    
    // Atualizar contador de posts do usuário
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { postsCount: increment(1) });

    return { success: true };
  } catch (error) {
    console.error("Error creating post:", error);
    return { success: false, error };
  }
};

// --- CHAT SYSTEM ---

// Cria ou retorna ID de conversa existente entre dois usuários
export const getOrCreateConversationId = (currentUserId: string, otherUserId: string) => {
  // Cria um ID consistente ordenando os UIDs
  const ids = [currentUserId, otherUserId].sort();
  return `${ids[0]}_${ids[1]}`;
};

export const startConversation = async (currentUser: User, otherUser: User) => {
  const chatId = getOrCreateConversationId(currentUser.uid, otherUser.uid);
  const chatRef = doc(db, 'chats', chatId);
  
  const chatDoc = await getDoc(chatRef);
  
  if (!chatDoc.exists()) {
    await setDoc(chatRef, {
      participants: [currentUser.uid, otherUser.uid],
      createdAt: serverTimestamp(),
      lastMessage: '',
      lastMessageTime: serverTimestamp()
    });
  }
  
  return chatId;
};

export const sendMessage = async (chatId: string, senderId: string, text: string) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    await addDoc(messagesRef, {
      text,
      senderId,
      createdAt: serverTimestamp(),
      read: false
    });

    // Atualiza metadados da conversa
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: text,
      lastMessageTime: serverTimestamp()
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false };
  }
};

// --- FRIEND REQUESTS & STORIES (Existing) ---

export const getPaginatedStories = async (page: number, limitCount: number = 5): Promise<Story[]> => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const newStories: Story[] = [];
  for (let i = 0; i < limitCount; i++) {
    const id = `story_${page}_${i}_${Date.now()}`;
    const randomUser = Math.floor(Math.random() * 1000);
    newStories.push({
        id,
        userId: `user_${randomUser}`,
        user: {
            uid: `user_${randomUser}`,
            name: `Membro ${randomUser}`,
            email: 'test@test.com',
            role: 'member',
            photoURL: `https://picsum.photos/100/100?random=${randomUser}`
        },
        imageUrl: `https://picsum.photos/300/500?random=${id}`,
        createdAt: new Date(),
        expiresAt: new Date()
    });
  }
  return newStories;
};

export const sendFollowRequest = async (currentUser: User, targetUserId: string) => {
  try {
    if (!currentUser?.uid || !targetUserId) {
        console.error("IDs inválidos para solicitação:", { from: currentUser?.uid, to: targetUserId });
        return { success: false, message: 'Erro: Identificação de usuário inválida.' };
    }

    const q = query(
      collection(db, 'friend_requests'), 
      where('fromId', '==', currentUser.uid),
      where('toId', '==', targetUserId)
    );
    const existing = await getDocs(q);
    
    const qFollow = query(
        collection(db, 'follows'),
        where('followerId', '==', currentUser.uid),
        where('followingId', '==', targetUserId)
    );
    const existingFollow = await getDocs(qFollow);

    if (!existing.empty || !existingFollow.empty) {
      return { success: false, message: 'Solicitação já enviada ou você já segue este usuário.' };
    }

    await addDoc(collection(db, 'friend_requests'), {
      fromId: currentUser.uid,
      fromName: currentUser.name,
      fromPhoto: currentUser.photoURL || null,
      toId: targetUserId,
      status: 'pending',
      createdAt: serverTimestamp()
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending request:", error);
    return { success: false, message: 'Erro ao enviar solicitação.' };
  }
};

export const acceptFollowRequest = async (request: FriendRequest) => {
  try {
    await addDoc(collection(db, 'follows'), {
      followerId: request.fromId,
      followingId: request.toId,
      createdAt: serverTimestamp()
    });

    const followerRef = doc(db, 'users', request.fromId);
    const followingRef = doc(db, 'users', request.toId);
    
    try {
        await updateDoc(followerRef, { following: increment(1) });
        await updateDoc(followingRef, { followers: increment(1) });
    } catch (e) {
        console.warn("Could not update user counters", e);
    }

    await deleteDoc(doc(db, 'friend_requests', request.id));

    return { success: true };
  } catch (error) {
    console.error("Error accepting request:", error);
    return { success: false };
  }
};

export const rejectFollowRequest = async (requestId: string) => {
  try {
    await deleteDoc(doc(db, 'friend_requests', requestId));
    return { success: true };
  } catch (error) {
    return { success: false };
  }
};

export const getPendingRequests = async (userId: string): Promise<FriendRequest[]> => {
  if (!userId) return [];

  const q = query(
    collection(db, 'friend_requests'),
    where('toId', '==', userId),
    where('status', '==', 'pending')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as FriendRequest));
};

export const searchUsers = async (searchTerm: string): Promise<User[]> => {
  const usersRef = collection(db, 'users');
  let q;
  
  if (searchTerm) {
      q = query(usersRef, where('name', '>=', searchTerm), where('name', '<=', searchTerm + '\uf8ff'));
  } else {
      q = query(usersRef, limit(10));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          ...data, 
          uid: data.uid || doc.id 
      } as User;
  });
};