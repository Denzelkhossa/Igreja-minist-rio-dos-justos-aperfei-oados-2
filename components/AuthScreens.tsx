
import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

interface AuthScreensProps {
  onLoginSuccess: () => void;
}

const AuthScreens: React.FC<AuthScreensProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'member' | 'leader'>('member');
  const [leaderCode, setLeaderCode] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Validação aprimorada: remove espaços e normaliza para maiúsculo
        if (role === 'leader' && leaderCode.trim().toUpperCase() !== 'IMJA2030') {
          throw new Error("Código de líder inválido.");
        }

        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCred.user;
        
        await updateProfile(user, { displayName: name });
        
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name,
          email,
          role,
          bio: role === 'leader' ? 'Líder do IMJA' : 'Membro do IMJA',
          photoURL: "https://picsum.photos/200",
          createdAt: serverTimestamp(),
          followers: 0,
          following: 0,
          posts: 0
        });
      }
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro. Verifique seus dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
     try {
         const provider = new GoogleAuthProvider();
         const res = await signInWithPopup(auth, provider);
         // Check if user doc exists, if not create basic member doc
         // Simplified for this demo
         onLoginSuccess();
     } catch (err: any) {
         setError(err.message);
     }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#262626] border border-[#363636] rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <img src="https://i.ibb.co/BKqHhW9T/1763640488279.jpg" alt="IMJA Logo" className="w-20 h-20 rounded-full mb-4 shadow-lg" />
          <h1 className="text-2xl font-bold text-white mb-1">IMJA</h1>
          <p className="text-gray-400 text-sm">Ministério dos Justos Aperfeiçoados</p>
        </div>

        {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-200 text-sm p-3 rounded-lg mb-4">
                {error}
            </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div>
                <input 
                    type="text" 
                    placeholder="Nome Completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#121212] border border-[#363636] rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
                    required
                />
            </div>
          )}
          
          <input 
            type="email" 
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#121212] border border-[#363636] rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
            required
          />
          
          <input 
            type="password" 
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#121212] border border-[#363636] rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
            required
          />

          {!isLogin && (
            <div className="space-y-4">
                <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full bg-[#121212] border border-[#363636] rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none"
                >
                    <option value="member">Membro</option>
                    <option value="leader">Líder</option>
                </select>

                {role === 'leader' && (
                     <input 
                        type="password" 
                        placeholder="Código de Líder (IMJA2030)"
                        value={leaderCode}
                        onChange={(e) => setLeaderCode(e.target.value)}
                        className="w-full bg-[#121212] border border-[#363636] rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
                        required
                    />
                )}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="animate-spin" size={20} />}
            {isLogin ? 'Entrar' : 'Criar Conta'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-4">
            <button 
                onClick={handleGoogle}
                className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
            >
                Entrar com Google
            </button>

            <div className="text-center">
                <button 
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-blue-400 text-sm hover:underline"
                >
                    {isLogin ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Entre'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreens;
