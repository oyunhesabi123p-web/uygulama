import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Send, Image as ImageIcon, LogOut, User, ShieldAlert, CheckCircle2, MoreVertical, Settings, Camera, X, Save, Bell } from 'lucide-react';

// --- Types & Constants ---

interface Message {
  id: string;
  sender: string;
  content: string; // Text content or Base64 image string
  type: 'text' | 'image';
  timestamp: number;
}

// --- Components ---

const LoginScreen = ({ onLogin }: { onLogin: (user: string) => void }) => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedInput = username.trim();
    
    if (normalizedInput) {
      // Request Notification Permission on Login interaction
      if ('Notification' in window && Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch (err) {
          console.error("Notification permission error:", err);
        }
      }
      onLogin(normalizedInput);
    } else {
      setError('Lütfen geçerli bir kullanıcı adı girin.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Sohbet Girişi</h1>
          <p className="text-gray-500 mt-2">Sohbete katılmak için bir isim belirleyin.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Adı</label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              placeholder="Örn: Maceracı"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          
          {error && (
            <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-lg">
              <ShieldAlert size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!username}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Giriş Yap
          </button>
        </form>
      </div>
    </div>
  );
};

const GroupSettingsModal = ({ 
  isOpen, 
  onClose, 
  initialName, 
  initialImage, 
  onSave 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  initialName: string; 
  initialImage: string | null; 
  onSave: (name: string, image: string | null) => void; 
}) => {
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState<string | null>(initialImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state when props change (e.g. when opening modal)
  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setImage(initialImage);
    }
  }, [isOpen, initialName, initialImage]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(name, image);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#008069] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Grup Bilgisi</h2>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          {/* Image Upload */}
          <div className="flex justify-center">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-4 border-white shadow-md flex items-center justify-center">
                {image ? (
                  <img src={image} alt="Group" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white w-8 h-8" />
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>
          </div>

          {/* Name Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Grup Konusu</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#008069] focus:border-transparent outline-none"
                placeholder="Grup adı girin"
                maxLength={25}
              />
              <span className="absolute right-3 top-3.5 text-xs text-gray-400">
                {25 - name.length}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              İptal
            </button>
            <button 
              type="submit"
              className="bg-[#008069] hover:bg-[#006a57] text-white px-6 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2 font-medium"
            >
              <Save size={18} />
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ChatScreen = ({ currentUser, onLogout }: { currentUser: string; onLogout: () => void }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Group Info State
  const [groupName, setGroupName] = useState('Arkadaş Grubu');
  const [groupImage, setGroupImage] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- "Backend" Logic (Simulation) ---
  
  // Simulate Server Connection Logging
  useEffect(() => {
    console.log(`%c[Socket.IO Mock] User '${currentUser}' connected to /chat`, 'color: green; font-weight: bold;');
    return () => {
      console.log(`%c[Socket.IO Mock] User '${currentUser}' disconnected`, 'color: red; font-weight: bold;');
    };
  }, [currentUser]);
  
  // Helper to show notifications
  const showNotification = (msg: Message) => {
    // Only show notification if permission is granted and it's not our own message
    if (Notification.permission === 'granted' && msg.sender !== currentUser) {
      try {
        new Notification(msg.sender, {
          body: msg.type === 'image' ? '📷 Fotoğraf gönderdi' : msg.content,
          icon: '/icon.png', // This would be your app icon
          tag: 'chat-message', // Replaces older notifications with the same tag
        });
        
        // Optional: Play a sound
        // const audio = new Audio('/notification.mp3');
        // audio.play().catch(e => console.log("Audio play failed", e));
      } catch (e) {
        console.error("Notification failed:", e);
      }
    }
  };

  // Load initial messages & group info
  useEffect(() => {
    const storedMsgs = localStorage.getItem('chat_messages');
    const storedGroupName = localStorage.getItem('chat_group_name');
    const storedGroupImage = localStorage.getItem('chat_group_image');

    if (storedMsgs) {
      try {
        setMessages(JSON.parse(storedMsgs));
      } catch (e) { console.error(e); }
    }
    if (storedGroupName) setGroupName(storedGroupName);
    if (storedGroupImage) setGroupImage(storedGroupImage);

    // Listen for changes in other tabs (Simulating Socket.IO broadcast)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'chat_messages' && e.newValue) {
        const newMsgs = JSON.parse(e.newValue) as Message[];
        setMessages(newMsgs);

        // Check if the last message is new and trigger notification
        const lastMsg = newMsgs[newMsgs.length - 1];
        // Simple heuristic: if timestamp is very recent (within last 2 seconds)
        if (lastMsg && lastMsg.timestamp > Date.now() - 2000) {
           showNotification(lastMsg);
        }
      }
      if (e.key === 'chat_group_name' && e.newValue) {
        setGroupName(e.newValue);
      }
      if (e.key === 'chat_group_image') { // newValue can be null if removed
         setGroupImage(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [currentUser]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveMessage = (newMessage: Message) => {
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    localStorage.setItem('chat_messages', JSON.stringify(updatedMessages));
  };

  const handleUpdateGroupInfo = (newName: string, newImage: string | null) => {
    setGroupName(newName);
    setGroupImage(newImage);
    localStorage.setItem('chat_group_name', newName);
    if (newImage) {
      localStorage.setItem('chat_group_image', newImage);
    } else {
      localStorage.removeItem('chat_group_image');
    }
  };

  const handleSendText = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: currentUser,
      content: inputText.trim(),
      type: 'text',
      timestamp: Date.now(),
    };

    saveMessage(newMessage);
    setInputText('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const newMessage: Message = {
        id: Date.now().toString(),
        sender: currentUser,
        content: base64String,
        type: 'image',
        timestamp: Date.now(),
      };
      saveMessage(newMessage);
    };
    reader.readAsDataURL(file);
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  // Derive group participants from messages + current user
  const activeUsers = Array.from(new Set([...messages.map(m => m.sender), currentUser]));

  return (
    <div className="flex flex-col h-screen bg-[#efe7dd] relative">
      {/* Header */}
      <div className="bg-[#008069] text-white px-4 py-3 shadow-md flex justify-between items-center z-10">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity" 
          onClick={() => setIsSettingsOpen(true)}
          title="Grup Bilgilerini Düzenle"
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold overflow-hidden border border-white/30">
            {groupImage ? (
              <img src={groupImage} alt="Group" className="w-full h-full object-cover" />
            ) : (
              <User size={24} />
            )}
          </div>
          <div>
            <h2 className="font-semibold leading-tight text-lg">{groupName}</h2>
            <p className="text-xs text-green-100 opacity-80 truncate max-w-[200px]">
              {activeUsers.filter(u => u !== currentUser).length > 0 
                ? activeUsers.filter(u => u !== currentUser).join(', ')
                : 'Siz ve diğerleri'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="Ayarlar"
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={onLogout} 
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="Çıkış Yap"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundBlendMode: 'overlay', backgroundColor: 'rgba(229, 221, 213, 0.9)' }}>
        {messages.map((msg) => {
          const isMe = msg.sender === currentUser;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`
                  max-w-[75%] rounded-lg px-2 py-1 shadow-sm relative
                  ${isMe ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'}
                `}
              >
                {!isMe && (
                  <p className="text-xs font-bold text-orange-600 px-1 pt-1">
                    {msg.sender}
                  </p>
                )}

                <div className={`px-1 ${msg.type === 'image' ? 'pb-1 pt-1' : 'pb-4'}`}>
                  {msg.type === 'text' ? (
                    <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <img 
                      src={msg.content} 
                      alt="Shared" 
                      className="rounded-md max-h-64 object-cover w-full" 
                    />
                  )}
                </div>

                <div className={`absolute bottom-1 right-2 text-[10px] text-gray-500 flex items-center gap-1`}>
                  <span>{formatTime(msg.timestamp)}</span>
                  {isMe && <CheckCircle2 size={12} className="text-blue-500" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-[#f0f2f5] p-2 px-4 flex items-center gap-2 shadow-inner z-10">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleImageUpload}
        />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-200 rounded-full transition-colors"
        >
          <ImageIcon size={24} />
        </button>

        <form onSubmit={handleSendText} className="flex-1 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Bir mesaj yazın"
            className="flex-1 bg-white px-4 py-3 rounded-lg border-none focus:ring-0 text-sm text-gray-800 placeholder-gray-500 shadow-sm outline-none"
          />
          {inputText.trim() || ' ' ? (
             <button 
               type="submit"
               disabled={!inputText.trim()}
               className="text-[#008069] disabled:opacity-50 hover:bg-gray-200 p-2 rounded-full transition-all"
             >
               <Send size={24} />
             </button>
          ) : null}
        </form>
      </div>

      {/* Settings Modal */}
      <GroupSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        initialName={groupName}
        initialImage={groupImage}
        onSave={handleUpdateGroupInfo}
      />
    </div>
  );
};

// --- Main App ---

const App = () => {
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('chat_current_user');
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  const handleLogin = (username: string) => {
    setUser(username);
    localStorage.setItem('chat_current_user', username);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('chat_current_user');
  };

  return (
    <div className="antialiased font-sans">
      {user ? (
        <ChatScreen currentUser={user} onLogout={handleLogout} />
      ) : (
        <LoginScreen onLogin={handleLogin} />
      )}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);