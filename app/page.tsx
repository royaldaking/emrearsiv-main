"use client";
import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { 
  Plus, Trash2, X, Dices, Activity, Menu, ChevronLeft, ChevronUp, ChevronDown, 
  ChevronRight,
  LogOut, Lock, Mail, Tag, BarChart3, ShieldAlert, Edit3, ExternalLink, User, 
  Image as ImageIcon, MessageCircle, UserPlus, Send, Search, Clock, Settings, 
  Palette, Paintbrush, Link2, Eye
} from "lucide-react";

// --- KONFİGÜRASYON ---
const supabaseUrl = "https://wobnwchodzgsofpybztg.supabase.co";
const supabaseKey = "sb_publishable_JgD3W7_LA5OLvE_j2GzgSw_4vBaKN7N";
const supabase = createClient(supabaseUrl, supabaseKey);

const auth = supabase.auth as any;

interface Category { id: string; name: string;  order_index?: number; }
interface ArchiveItem { id: number; title: string; mega_url: string; image_url: string; category: string; order_index: number; }
interface LogEntry { id: number; created_at: string; title: string; image_url: string; user_name?: string; file_id?: number | null; }
interface Message { id?: number; created_at?: string; sender_name: string; receiver_name: string; text: string; }
interface BackgroundSettings {
  type: 'solid' | 'gradient' | 'image';
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  gradientDirection: string;
  imageUrl: string;
  blur: number;
  opacity: number;
}

export default function EmreBoard() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [avatarUrl, setAvatarUrl] = useState("");
  const [files, setFiles] = useState<ArchiveItem[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userProfiles, setUserProfiles] = useState<{[key: string]: string}>({}); 
  const [friends, setFriends] = useState<string[]>([]);

  // Sohbet & Arkadaş Ekleme State'leri
  const [activeChatFriend, setActiveChatFriend] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [searchFriendName, setSearchFriendName] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showActivityPanel, setShowActivityPanel] = useState(false);
  const [showStatsDetail, setShowStatsDetail] = useState(false);
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [showBypassPanel, setShowBypassPanel] = useState(false);
  const [showMostPopularPanel, setShowMostPopularPanel] = useState(false);
  const [editingItem, setEditingItem] = useState<ArchiveItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editMegaUrl, setEditMegaUrl] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [randomCard, setRandomCard] = useState<ArchiveItem | null>(null);
  const [selectedCard, setSelectedCard] = useState<ArchiveItem | null>(null);
  const [selectedCardMegaUrl, setSelectedCardMegaUrl] = useState("");
  const [cardComment, setCardComment] = useState("");
  const [cardComments, setCardComments] = useState<{ [key: number]: string }>({});
  const [targetCategoryId, setTargetCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [megaUrl, setMegaUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isGodMode, setIsGodMode] = useState(false);
  const [activityVisible, setActivityVisible] = useState(false);
  const [selectedCardFile, setSelectedCardFile] = useState<File | null>(null);
  const [profiles, setProfiles] = useState<Array<{ user_name: string; is_god_mode: boolean; activity_visible: boolean }>>([]);
  const [loading, setLoading] = useState(false);
  const [availableAvatars, setAvailableAvatars] = useState<string[]>([]);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newAvatarUrl, setNewAvatarUrl] = useState("");
  
  const selectedCardImageInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

const [isAdmin, setIsAdmin] = useState(false);
  const ADMIN_NAME = "Emre";

  // Ayarlar State'leri
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [showSystemLogs, setShowSystemLogs] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [searchedUserData, setSearchedUserData] = useState<{user: string; files: ArchiveItem[]; logs: LogEntry[]} | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<{[key: string]: {online: boolean; last_seen: string}}>({});
  const [backgroundSettings, setBackgroundSettings] = useState<BackgroundSettings>({
    type: 'solid',
    solidColor: '#050505',
    gradientStart: '#050505',
    gradientEnd: '#1a1a2e',
    gradientDirection: 'to bottom right',
    imageUrl: '',
    blur: 0,
    opacity: 50
  });

  const currentUserName = session?.user?.user_metadata?.display_name || session?.user?.email?.split('@')[0] || "Anonim";

  const updatePermission = async (key: 'is_god_mode' | 'activity_visible', value: boolean) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, 'true');
      } catch (error) {
        console.error("localStorage setItem hatası:", error);
      }
    }

    try {
      const { data: { user }, error: getUserError } = await supabase.auth.getUser();
      if (getUserError) {
        console.error('Supabase getUser error:', getUserError);
      }

      if (user) {
        const { data: updatedUser, error: updateError } = await supabase.auth.updateUser({
          data: { [key]: value }
        });
        console.log('updateUser result:', { updatedUser, updateError });
        if (updateError) {
          console.error('Supabase updateUser error:', updateError);
        } else {
          const { error: refreshError } = await supabase.auth.refreshSession();
          console.log('refreshSession result:', { refreshError });
          if (refreshError) {
            console.error('Supabase refreshSession error:', refreshError);
          }
        }
      }
    } catch (err) {
      console.error('Permission update failed:', err);
    }

    window.location.reload();
  };

  const handlePasswordSubmit = async (password: string) => {
    if (password === "Emre_2013") {
      await updatePermission('is_god_mode', true);
    } else if (password === "aktivitegörme") {
      await updatePermission('activity_visible', true);
    } else {
      alert('Geçersiz şifre');
    }
  };

  useEffect(() => {
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await auth.getSession();
        setSession(session);

        if (typeof window !== 'undefined') {
          setIsGodMode(localStorage.getItem('is_god_mode') === 'true');
          setActivityVisible(localStorage.getItem('activity_visible') === 'true');
          setIsAdmin(localStorage.getItem('is_god_mode') === 'true');
        }

        if (session) {
          fetchAllData();
          const metadata = session.user?.user_metadata || {};
          const isGod = metadata.is_god_mode === true || metadata.is_god_mode === 'true';
          const isVisible = metadata.activity_visible === true || metadata.activity_visible === 'true';
          setIsGodMode(isGod);
          setActivityVisible(isVisible || isGod);
          setIsAdmin(isGod);
        }
      } catch (error) {
        console.error("Session alma hatası:", error);
      }
    };
    getInitialSession();

    const { data: authListener } = auth.onAuthStateChange((_event: any, session: any) => {
      setSession(session);
      if (session) {
        fetchAllData();
        const metadata = session.user?.user_metadata || {};
        const isGod = metadata.is_god_mode === true || metadata.is_god_mode === 'true';
        const isVisible = metadata.activity_visible === true || metadata.activity_visible === 'true';
        setIsGodMode(isGod);
        setActivityVisible(isVisible || isGod);
        setIsAdmin(isGod);
      }
    });

    const savedProfiles = localStorage.getItem("emre_board_profiles");
    if (savedProfiles) {
      try {
        setUserProfiles(JSON.parse(savedProfiles));
      } catch (error) {
        console.error("Profiller parse hatası:", error);
      }
    }

const savedFriends = localStorage.getItem("emre_board_friends");
    if (savedFriends) {
      try {
        setFriends(JSON.parse(savedFriends));
      } catch (error) {
        console.error("Arkadaşlar parse hatası:", error);
      }
    }

    const savedBgSettings = localStorage.getItem("emre_board_bg_settings");
    if (savedBgSettings) {
      try {
        setBackgroundSettings(JSON.parse(savedBgSettings));
      } catch (error) {
        console.error("Arka plan ayarları parse hatası:", error);
      }
    }

    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    return () => { authListener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const savedComments = localStorage.getItem("emre_board_card_comments");
    if (savedComments) {
      try {
        setCardComments(JSON.parse(savedComments));
      } catch (error) {
        console.error("Yorumlar parse hatası:", error);
      }
    }
  }, []);

  // Fetch avatars on mount
  useEffect(() => {
    try {
      fetchAvatars();
    } catch (error) {
      console.error("Avatar çekme hatası:", error);
    }
  }, []);

  useEffect(() => {
    if (selectedCard) {
      setCardComment(cardComments[selectedCard.id] || "");
    }
  }, [selectedCard, cardComments]);

  // Presence (Online/Offline Durumu) ve Realtime Mesajlar
  useEffect(() => {
    if (!session || !currentUserName) return;

    try {
      // Presence channel for online status
      const presenceChannel = supabase.channel('online-users', {
        config: { presence: { key: currentUserName } }
      });

      presenceChannel
        .on('presence', { event: 'sync' }, () => {
          const state = presenceChannel.presenceState();
          const newOnlineUsers: {[key: string]: {online: boolean; last_seen: string}} = {};
          Object.keys(state).forEach((key: string) => {
            newOnlineUsers[key] = { online: true, last_seen: new Date().toISOString() };
          });
          setOnlineUsers(prev => ({ ...prev, ...newOnlineUsers }));
        })
        .on('presence', { event: 'join' }, ({ key }: { key: string }) => {
          setOnlineUsers(prev => ({ ...prev, [key]: { online: true, last_seen: new Date().toISOString() } }));
        })
        .on('presence', { event: 'leave' }, ({ key }: { key: string }) => {
          setOnlineUsers(prev => ({ ...prev, [key]: { online: false, last_seen: new Date().toISOString() } }));
        })
        .subscribe(async (status: string) => {
          if (status === 'SUBSCRIBED') {
            await presenceChannel.track({ user: currentUserName, online_at: new Date().toISOString() });
          }
        });

      return () => { supabase.removeChannel(presenceChannel); };
    } catch (error) {
      console.error("Presence channel hatası:", error);
    }
  }, [session, currentUserName]);

  // Sohbet Gerçek Zamanlı Dinleyici
  useEffect(() => {
    if (!showChatPanel || !activeChatFriend) return;

    try {
      const fetchMessages = async () => {
        const { data } = await supabase
          .from("messages")
          .select("*")
          .or(`and(sender_name.eq.${currentUserName},receiver_name.eq.${activeChatFriend}),and(sender_name.eq.${activeChatFriend},receiver_name.eq.${currentUserName})`)
          .order("id", { ascending: true });
        if (data) setMessages(data);
      };
      fetchMessages();

      const channel = supabase
        .channel(`chat:${activeChatFriend}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload: any) => {
          const newMsg = payload.new as Message;
          if ((newMsg.sender_name === currentUserName && newMsg.receiver_name === activeChatFriend) ||
              (newMsg.sender_name === activeChatFriend && newMsg.receiver_name === currentUserName)) {
            setMessages((prev) => [...prev, newMsg]);
          }
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    } catch (error) {
      console.error("Sohbet dinleyici hatası:", error);
    }
  }, [showChatPanel, activeChatFriend, currentUserName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function fetchAllData() {
    try {
      const { data: catData } = await supabase.from("kategoriler").select("*").order("order_index", { ascending: true });
      if (catData) setCategories(catData as Category[]);
      const { data: fileData } = await supabase.from("arsiv").select("*").order("order_index", { ascending: true });
      if (fileData) setFiles(fileData as ArchiveItem[]);
      const { data: logData } = await supabase.from("logs").select("*").order("id", { ascending: false });
      if (logData) setLogs(logData as LogEntry[]);
      try {
        const { data: profileData } = await supabase.from("profiles").select("user_name,is_god_mode,activity_visible");
        if (profileData) setProfiles(profileData as Array<{ user_name: string; is_god_mode: boolean; activity_visible: boolean }>);
      } catch (error) {
        // Ignore if the profiles table does not exist yet or if metadata is stored elsewhere.
      }
      fetchAvatars();
    } catch (error) {
      console.error("Veri çekme hatası:", error);
    }
  }

  async function fetchAvatars() {
    try {
      const { data: files, error } = await supabase.storage.from("avatars").list();
      if (error) {
        console.error("Avatarları çekerken hata:", error);
        return;
      }
      
      if (files) {
        const avatarUrls = await Promise.all(
          files.map(async (file) => {
            const { data } = supabase.storage.from("avatars").getPublicUrl(file.name);
            return data.publicUrl;
          })
        );
        setAvailableAvatars(avatarUrls);
      }
    } catch (error) {
      console.error("Avatarları çekerken hata:", error);
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatFriend) return;

    const { error } = await supabase.from("messages").insert([
      { 
        sender_name: currentUserName, 
        receiver_name: activeChatFriend, 
        text: newMessage.trim() 
      }
    ]);

    if (error) {
        console.error("Mesaj Hatası:", error);
        alert("Mesaj gönderilemedi. Lütfen veri tabanında 'sender_name', 'receiver_name' ve 'text' sütunlarının olduğundan emin ol.");
    } else {
        setNewMessage("");
    }
  };

  const handleAddFriend = async () => {
    const target = searchFriendName.trim();
    if (!target) return;
    if (target === currentUserName) { alert("Kendini ekleyemezsin!"); return; }
    if (friends.includes(target)) { alert("Bu kişi zaten ekli!"); return; }

    // Kayıtlı Kullanıcı Kontrolü (Logs tablosu üzerinden aktif kullanıcıları kontrol ediyoruz)
    const { data: userCheck } = await supabase.from("logs").select("user_name").eq("user_name", target).limit(1);
    
    if (!userCheck || userCheck.length === 0) {
      alert("Hata: Bu kullanıcı adına sahip kayıtlı bir kullanıcı bulunamadı veya henüz hiç aktivite gerçekleştirmedi.");
      return;
    }

    const newFriends = [...friends, target];
    setFriends(newFriends);
    try {
      localStorage.setItem("emre_board_friends", JSON.stringify(newFriends));
    } catch (error) {
      console.error("Arkadaşlar kaydetme hatası:", error);
    }
    setSearchFriendName("");
    setShowAddFriendModal(false);
    alert(`${target} arkadaş olarak eklendi!`);
  };

  

  const handleCardClick = async (file: ArchiveItem) => {
    await supabase.from("logs").insert([{ title: file.title, image_url: file.image_url, user_name: currentUserName, file_id: file.id }]);
    fetchAllData();
    window.open(file.mega_url, "_blank");
    
    // Admin bildirimi gönder (kullanıcı admin değilse)
    if (!isAdmin && currentUserName) {
      fetch("/api/notify-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userName: currentUserName,
          cardTitle: file.title
        })
      }).catch(err => console.error("Admin bildirimi hatası:", err));
    }
  };

  const parseLinks = (text: string) => {
    return Array.from(
      new Set(
        text
          .split(/\s+/)
          .map((token) => token.trim())
          .filter((token) => token.length > 0)
          .filter((token) => /^(https?:\/\/|mega:\/\/|mega\.nz|www\.)/i.test(token))
      )
    );
  };

  const saveCardComment = (card: ArchiveItem, comment: string) => {
    const updated = { ...cardComments, [card.id]: comment };
    setCardComments(updated);
    try {
      localStorage.setItem("emre_board_card_comments", JSON.stringify(updated));
    } catch (error) {
      console.error("Yorumlar kaydetme hatası:", error);
    }
  };

  const saveCardMegaUrl = async (card: ArchiveItem, megaUrlValue: string) => {
    const { error } = await supabase.from("arsiv").update({ mega_url: megaUrlValue }).eq("id", card.id);
    if (error) return alert(error.message);
    setSelectedCard({ ...card, mega_url: megaUrlValue });
    fetchAllData();
    alert("Kart notu kaydedildi.");
  };

  const deleteSelectedCard = async (id: number) => {
    if (!confirm("Kart tamamen silinsin mi?")) return;
    const { error } = await supabase.from("arsiv").delete().eq("id", id);
    if (error) return alert(error.message);
    await supabase.from("logs").delete().eq("file_id", id);
    setSelectedCard(null);
    fetchAllData();
  };

  const openCardDetail = (file: ArchiveItem) => {
    setSelectedCard(file);
    setSelectedCardMegaUrl(file.mega_url);
    setCardComment(cardComments[file.id] || "");
  };

  const openCardLink = async (file: ArchiveItem, url: string) => {
    await supabase.from("logs").insert([{ title: file.title, image_url: file.image_url, user_name: currentUserName, file_id: file.id }]);
    fetchAllData();
    window.open(url, "_blank");
  };

  const handleUserPhotoUpload = async (uName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const fileName = `profile-${uName}-${Date.now()}`;
      await supabase.storage.from("arsiv-dosyalari").upload(fileName, file);
      const { data: urlData } = supabase.storage.from("arsiv-dosyalari").getPublicUrl(fileName);
      const newProfiles = { ...userProfiles, [uName]: urlData.publicUrl };
      setUserProfiles(newProfiles);
      try {
        localStorage.setItem("emre_board_profiles", JSON.stringify(newProfiles));
      } catch (error) {
        console.error("Profiller kaydetme hatası:", error);
      }
    } catch (err: any) { alert(err.message); } finally { setLoading(false); }
  };

  const getStats = () => {
    const statsMap: { [key: string]: any } = {};
    logs.forEach(log => {
      if (!log.file_id) return;
      const id = log.file_id;
      if (!statsMap[id]) {
        statsMap[id] = {
          id: log.file_id, title: log.title, image_url: log.image_url,
          mega_url: files.find(f => f.id === log.file_id)?.mega_url || "#",
          totalClicks: 0, users: {} as any
        };
      }
      statsMap[id].totalClicks += 1;
      const uName = log.user_name || "Anonim";
      if (!statsMap[id].users[uName]) statsMap[id].users[uName] = { count: 0, lastDate: log.created_at };
      statsMap[id].users[uName].count += 1;
      if (new Date(log.created_at) > new Date(statsMap[id].users[uName].lastDate)) statsMap[id].users[uName].lastDate = log.created_at;
    });
    return Object.values(statsMap).sort((a: any, b: any) => b.totalClicks - a.totalClicks);
  };

  const deleteStatLogs = async (fileId: number | string) => {
    if (confirm("Bu kartın popülerlik verisini sıfırlamak istiyor musun? (Aktivite geçmişi silinmez)")) {
      const { error } = await supabase.from("logs").update({ file_id: 0 }).eq("file_id", fileId);
      if (!error) fetchAllData();
    }
  };

  const resetAllStats = async () => {
    if (!isAdmin) return;
    if (confirm("En Popüler istatistiklerini tamamen sıfırlamak istiyor musun? (Aktivite geçmişi korunur)")) {
      const { error } = await supabase.from("logs").update({ file_id: 0 }).neq("file_id", null);
      if (error) return alert(error.message);
      fetchAllData();
    }
  };

  const deleteActivityLog = async (logId: number) => {
    if (!confirm("Bu aktivite kaydını silmek istiyor musun?")) return;
    const { error } = await supabase.from("logs").delete().eq("id", logId);
    if (error) return alert(error.message);
    fetchAllData();
  };

  const deleteUser = async (userName: string) => {
    if (!isGodMode) return;
    if (!confirm(`${userName} kullanıcısının tüm verilerini (aktiviteler, profil fotoğrafı vb.) silmek istiyor musun?`)) return;
    
    // Delete user's activity logs
    const { error: logsError } = await supabase.from("logs").delete().eq("user_name", userName);
    if (logsError) return alert(logsError.message);
    
    // Delete user's profile from localStorage (if exists)
    const newProfiles = { ...userProfiles };
    delete newProfiles[userName];
    setUserProfiles(newProfiles);
    try {
      localStorage.setItem("user_profiles", JSON.stringify(newProfiles));
    } catch (error) {
      console.error("Profiller silme hatası:", error);
    }
    
    fetchAllData();
  };

  const clearSystemLogs = async () => {
    if (!isAdmin) return;
    if (confirm("Sistem loglarını tamamen silmek istiyor musun?")) {
      const { error } = await supabase.from("logs").delete();
      if (error) return alert(error.message);
      fetchAllData();
    }
  };

const toggleAdminPower = async () => {
    if (!isAdmin) {
      const pass = prompt("Admin Şifresi:");
      if (!pass) return;
      await handlePasswordSubmit(pass);
    } else {
      setIsAdmin(false);
    }
  };

  const resetPermissions = async () => {
    try {
      localStorage.removeItem('is_god_mode');
      localStorage.removeItem('activity_visible');
      setIsAdmin(false);
      setActivityVisible(false);

      const { data: { user }, error: getUserError } = await supabase.auth.getUser();
      if (getUserError) {
        console.error('Supabase getUser error:', getUserError);
      }

      if (user) {
        const { data: updatedUser, error: updateError } = await supabase.auth.updateUser({
          data: { is_god_mode: null, activity_visible: null }
        });
        console.log('resetPermissions result:', { updatedUser, updateError });
        if (updateError) {
          console.error('Supabase updateUser error:', updateError);
        } else {
          const { error: refreshError } = await supabase.auth.refreshSession();
          console.log('refreshSession result:', { refreshError });
          if (refreshError) {
            console.error('Supabase refreshSession error:', refreshError);
          }
        }
      }
    } catch (err) {
      console.error('resetPermissions failed:', err);
    }

    window.location.reload();
  };

  const updateProfile = async () => {
    if (!newUsername.trim() || !newAvatarUrl) {
      alert("Lütfen kullanıcı adı ve profil fotoğrafı seçin!");
      return;
    }

    try {
      setLoading(true);
      
      // Update auth user metadata
      const { data: { user }, error: updateError } = await supabase.auth.updateUser({
        data: { 
          display_name: newUsername,
          avatar_url: newAvatarUrl 
        }
      });
      
      if (updateError) {
        console.error('Profil güncellenirken hata:', updateError);
        alert('Profil güncellenirken bir hata oluştu!');
        return;
      }

      // Update local user profiles
      const oldUsername = currentUserName;
      const newProfiles = { ...userProfiles };
      
      // If username changed, copy the old profile to new username and remove old one
      if (oldUsername !== newUsername) {
        if (newProfiles[oldUsername]) {
          newProfiles[newUsername] = newAvatarUrl;
          delete newProfiles[oldUsername];
        }
      } else {
        newProfiles[newUsername] = newAvatarUrl;
      }
      
      setUserProfiles(newProfiles);
      try {
        localStorage.setItem("emre_board_profiles", JSON.stringify(newProfiles));
      } catch (error) {
        console.error("Profiller kaydetme hatası:", error);
      }
      
      alert("Profil başarıyla güncellendi!");
      setShowProfileSettings(false);
      window.location.reload();
    } catch (err) {
      console.error('Profil güncellenirken hata:', err);
      alert('Profil güncellenirken bir hata oluştu!');
    } finally {
      setLoading(false);
    }
  };

  const openRandomCard = () => {
    if (files.length > 0) {
      const randomIndex = Math.floor(Math.random() * files.length);
      setRandomCard(files[randomIndex]);
    }
  };

  // Online/Offline Durumu Kontrol Fonksiyonu
  const getLastSeen = (userName: string): string => {
    const userStatus = onlineUsers[userName];
    if (userStatus?.online) return "Çevrimiçi";
    if (userStatus?.last_seen) {
      const diff = Date.now() - new Date(userStatus.last_seen).getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return "Az önce";
      if (mins < 60) return `${mins} dk önce`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours} saat önce`;
      return new Date(userStatus.last_seen).toLocaleDateString('tr-TR');
    }

    // Fallback: logs tabanlı son görülme bilgisi
    const userLog = logs.find(l => l.user_name === userName);
    if (userLog && userLog.created_at) {
      return new Date(userLog.created_at).toLocaleString('tr-TR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
    }

    return "Bilinmiyor";
  };

  const isUserOnline = (userName: string): boolean => {
    return onlineUsers[userName]?.online || false;
  };

  // Kullanici Arama Fonksiyonu
  const handleUserSearch = () => {
    if (!userSearchQuery.trim()) {
      setSearchedUserData(null);
      return;
    }
    const query = userSearchQuery.toLowerCase();
    const allUsers = getVisibleUsers();
    const matchedUser = allUsers.find(u => u.toLowerCase().includes(query));
    
    if (matchedUser) {
      const userFiles = files.filter(f => getVisibleActivityLogs().some(l => l.file_id === f.id && l.user_name === matchedUser));
      const userLogs = getVisibleActivityLogs().filter(l => l.user_name === matchedUser);
      setSearchedUserData({ user: matchedUser, files: userFiles, logs: userLogs });
    } else {
      setSearchedUserData(null);
      alert("Kullanici bulunamadi!");
    }
  };

  const startEditing = (file: ArchiveItem) => {
    setEditingItem(file); setEditTitle(file.title); setEditMegaUrl(file.mega_url); setEditFile(null); setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setLoading(true);
    try {
      let finalImageUrl = editingItem.image_url;
      if (editFile) {
        const fileName = `card-${Date.now()}-${sanitizeFileName(editFile.name)}`;
        await supabase.storage.from("arsiv-dosyalari").upload(fileName, editFile);
        finalImageUrl = fileName;
      }
      await supabase.from("arsiv").update({ title: editTitle.toUpperCase(), mega_url: editMegaUrl, image_url: finalImageUrl }).eq("id", editingItem.id);
      setShowEditModal(false); fetchAllData();
    } catch (err: any) { alert(err.message); } finally { setLoading(false); }
  };

  const handleCategoryRename = async (id: string, oldName: string) => {
    const n = prompt("Yeni isim:", oldName);
    if (n) { await supabase.from("kategoriler").update({ name: n }).eq("id", id); fetchAllData(); }
  };

  const deleteCategory = async (id: string) => {
    if (confirm("Silinsin mi?")) { await supabase.from("kategoriler").delete().eq("id", id); fetchAllData(); }
  };

  const deleteFile = async (id: number) => {
    if (!confirm("Kart silinsin mi?")) return;
    const { error } = await supabase.from("arsiv").delete().eq("id", id);
    if (error) return alert(error.message);
    await supabase.from("logs").delete().eq("file_id", id);
    fetchAllData();
  };

const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        if (!username.trim()) { alert("Kullanici adi gerekli!"); setAuthLoading(false); return; }
        const { error } = await auth.signUp({ 
          email, 
          password, 
          options: { 
            data: { 
              display_name: username,
              avatar_url: avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + username
            } 
          } 
        });
        if (error) throw error;
        // Avatar'i profile olarak da kaydet
        if (avatarUrl || username) {
          const newProfiles = { ...userProfiles, [username]: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}` };
          setUserProfiles(newProfiles);
          localStorage.setItem("emre_board_profiles", JSON.stringify(newProfiles));
        }
        alert("Kayit basarili! Simdi giris yapabilirsin."); 
        setAuthMode('login');
        setUsername("");
        setAvatarUrl("");
      }
    } catch (err: any) { alert(err.message); } finally { setAuthLoading(false); }
  };

  const handleSignOut = async () => { if(confirm("Çıkış?")) { await auth.signOut(); setSession(null); } };

  const sanitizeFileName = (name: string) => {
    const extensionMatch = name.match(/\.([^.]+)$/);
    const extension = extensionMatch ? `.${extensionMatch[1]}` : "";
    const baseName = extensionMatch ? name.slice(0, -extension.length) : name;
    const slug = baseName
      .normalize("NFKD")
      .replace(/ı/g, "i").replace(/İ/g, "i")
      .replace(/ç/g, "c").replace(/Ç/g, "c")
      .replace(/ş/g, "s").replace(/Ş/g, "s")
      .replace(/ğ/g, "g").replace(/Ğ/g, "g")
      .replace(/ü/g, "u").replace(/Ü/g, "u")
      .replace(/ö/g, "o").replace(/Ö/g, "o")
      .replace(/[^a-zA-Z0-9.\-\s]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    return `${slug}${extension}`;
  };

  const getSafePublicUrl = (filePath: string) => {
    if (!filePath) return "";
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) return filePath;
    const { data } = supabase.storage.from("arsiv-dosyalari").getPublicUrl(filePath);
    return data?.publicUrl || "";
  };

  const activityAvailable = isGodMode || activityVisible;

  const getVisibleActivityLogs = () => {
    if (!activityAvailable) return [];
    if (isGodMode) return logs;
    const godUsers = profiles.filter(p => p.is_god_mode).map(p => p.user_name);
    return logs.filter(log => log.user_name === currentUserName || godUsers.includes(log.user_name || ""));
  };

  const handlePasteImage = (event: React.ClipboardEvent<HTMLElement>, target: 'add' | 'edit' | 'selectedCard') => {
    const imageItem = Array.from(event.clipboardData.items).find(item => item.type.startsWith('image/'));
    if (!imageItem) return;
    const blob = imageItem.getAsFile();
    if (!blob) return;
    const file = new File([blob], `pasted-${Date.now()}.png`, { type: blob.type });
    if (target === 'add') setSelectedFile(file);
    else if (target === 'edit') setEditFile(file);
    else {
      setSelectedCardFile(file);
      void handleSelectedCardImageUpload(file);
    }
    event.preventDefault();
  };

  const handleSelectedCardImageUpload = async (file: File) => {
    if (!selectedCard) return;
    setLoading(true);
    try {
      const fileName = `${Date.now()}-${sanitizeFileName(file.name)}`;
      await supabase.storage.from("arsiv-dosyalari").upload(fileName, file);
      const { error } = await supabase.from("arsiv").update({ image_url: fileName }).eq("id", selectedCard.id);
      if (error) throw error;
      setSelectedCard({ ...selectedCard, image_url: fileName });
      fetchAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title || !megaUrl || !targetCategoryId) return alert("Eksik!");
    setLoading(true);
    try {
      const fileName = `${Date.now()}-${sanitizeFileName(selectedFile.name)}`;
      await supabase.storage.from("arsiv-dosyalari").upload(fileName, selectedFile);
      const maxIdx = files.length > 0 ? Math.max(...files.map(f => f.order_index)) : 0;
      await supabase.from("arsiv").insert([{ title: title.toUpperCase(), mega_url: megaUrl, image_url: fileName, category: targetCategoryId, order_index: maxIdx + 1 }]);
      
      setShowAddModal(false); fetchAllData();
    } catch (err: any) { alert(err.message); } finally { setLoading(false); }
  };

  const handleAddCategory = async () => {
    const name = prompt("Liste adı:");
    if (name) {
      const maxIdx = categories.length > 0 ? Math.max(...categories.map(c => (c as any).order_index ?? 0)) : 0;
      await supabase.from("kategoriler").insert([{ id: `cat-${Date.now()}`, name: name.trim(), order_index: maxIdx + 1 }]);
      fetchAllData();
    }
  };

  const moveItem = async (index: number, direction: 'up' | 'down', catId: string) => {
    const catFiles = files.filter(f => f.category === catId);
    const tIdx = direction === 'up' ? index - 1 : index + 1;
    if (tIdx < 0 || tIdx >= catFiles.length) return;
    const cur = catFiles[index]; const tar = catFiles[tIdx];
    await supabase.from("arsiv").update({ order_index: tar.order_index }).eq("id", cur.id);
    await supabase.from("arsiv").update({ order_index: cur.order_index }).eq("id", tar.id);
    fetchAllData();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    setIsDragging(true); setStartX(e.pageX - scrollContainerRef.current.offsetLeft); setScrollLeft(scrollContainerRef.current.scrollLeft);
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault(); const x = e.pageX - scrollContainerRef.current.offsetLeft; const walk = (x - startX) * 2;
    scrollContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  // Drag & Drop handlers for cards
  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, fileId: number, fromCategory: string) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ fileId, fromCategory }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnList = async (e: React.DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (!data) return;
      const { fileId } = data;
      const file = files.find(f => f.id === fileId);
      if (!file) return;
      if (file.category === targetCategoryId) return;
      const catFiles = files.filter(f => f.category === targetCategoryId);
      const maxIdx = catFiles.length > 0 ? Math.max(...catFiles.map(f => f.order_index)) : 0;
      await supabase.from('arsiv').update({ category: targetCategoryId, order_index: maxIdx + 1 }).eq('id', fileId);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDropOnCard = async (e: React.DragEvent, targetFileId: number) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (!data) return;
      const { fileId } = data;
      if (fileId === targetFileId) return;
      const targetFile = files.find(f => f.id === targetFileId);
      if (!targetFile) return;
      const targetCat = targetFile.category;

      // Shift order_index for affected files (increment those >= target index)
      const affected = files.filter(f => f.category === targetCat && f.order_index >= targetFile.order_index).sort((a,b)=>b.order_index - a.order_index);
      for (const af of affected) {
        await supabase.from('arsiv').update({ order_index: af.order_index + 1 }).eq('id', af.id);
      }

      await supabase.from('arsiv').update({ category: targetCat, order_index: targetFile.order_index }).eq('id', fileId);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Move lists left/right in the UI (and update DB if categories have order_index)
  const moveList = async (catId: string, direction: 'left' | 'right') => {
    const idx = categories.findIndex(c => c.id === catId);
    const tIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (tIdx < 0 || tIdx >= categories.length) return;
    const newCats = [...categories];
    [newCats[idx], newCats[tIdx]] = [newCats[tIdx], newCats[idx]];
    setCategories(newCats);

    // Persist category ordering to backend (best-effort)
    try {
      for (let i = 0; i < newCats.length; i++) {
        const c = newCats[i];
        await supabase.from('kategoriler').update({ order_index: i }).eq('id', c.id);
      }
      fetchAllData();
    } catch (err) {
      console.error('Kategori sırası güncellenemedi', err);
    }
  };

  const getVisibleUsers = () => {
    const allUsers = Array.from(new Set(getVisibleActivityLogs().map(l => l.user_name || "Anonim")));
    return isAdmin ? allUsers : allUsers.filter(u => u === currentUserName || u === ADMIN_NAME);
  };

  if (!session) {
    return (
      <div className="h-screen bg-[#050505] flex items-center justify-center p-6 text-white relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="w-full max-w-md bg-zinc-900/50 border border-white/10 backdrop-blur-xl p-10 rounded-[3rem] z-10 shadow-4xl text-center">
            <h1 className="text-3xl font-black italic tracking-tighter uppercase mb-2 text-purple-500">Poron</h1>
<p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-10">{authMode === 'login' ? 'Giriş' : 'Kayıt'}</p>
            <form onSubmit={handleAuth} className="space-y-4 text-left">
                {authMode === 'signup' && (
                  <>
                    {/* Profil Fotoğrafı Seçimi */}
                    <div className="flex flex-col items-center mb-6">
                      <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-dashed border-zinc-600 flex items-center justify-center overflow-hidden mb-3">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User size={32} className="text-zinc-500" />
                        )}
                      </div>
                      <p className="text-[9px] text-zinc-500 uppercase font-bold mb-2">Profil Fotoğrafı Seç (Zorunlu)</p>
                      <div className="flex gap-2 flex-wrap justify-center max-h-40 overflow-y-auto">
                        {availableAvatars.length > 0 ? (
                          availableAvatars.map((url, i) => (
                            <button 
                              key={i} 
                              type="button"
                              onClick={() => setAvatarUrl(url)}
                              className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all ${avatarUrl === url ? 'border-blue-500 scale-110' : 'border-transparent hover:border-zinc-500'}`}
                            >
                              <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover bg-zinc-700" />
                            </button>
                          ))
                        ) : (
                          <p className="text-zinc-500 text-[10px]">Avatarlar yükleniyor...</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative"><Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                    <input type="text" placeholder="KULLANICI ADI" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 pl-12 rounded-2xl text-xs font-bold outline-none focus:border-blue-600" required /></div>
                  </>
                )}
                <div className="relative"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input type="email" placeholder="E-POSTA" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 pl-12 rounded-2xl text-xs font-bold outline-none focus:border-blue-600" required /></div>
                <div className="relative"><Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input type="password" placeholder="ŞİFRE" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 pl-12 rounded-2xl text-xs font-bold outline-none focus:border-blue-600" required /></div>
                <button type="submit" disabled={authLoading || (authMode === 'signup' && !avatarUrl)} className="w-full bg-blue-600 font-black py-5 rounded-2xl uppercase tracking-widest mt-4 disabled:opacity-50">{authLoading ? "..." : (authMode === 'login' ? 'Giriş Yap' : 'Kayıt Ol')}</button>
            </form>
            <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="mt-8 text-zinc-500 hover:text-white text-[10px] font-black uppercase">{authMode === 'login' ? 'Kayıt Ol' : 'Giriş Yap'}</button>
        </div>
      </div>
    );
  }

// Arka plan stili hesaplama
  const getBackgroundStyle = (): React.CSSProperties => {
    if (backgroundSettings.type === 'solid') {
      return { backgroundColor: backgroundSettings.solidColor };
    }
    if (backgroundSettings.type === 'gradient') {
      return { 
        background: `linear-gradient(${backgroundSettings.gradientDirection}, ${backgroundSettings.gradientStart}, ${backgroundSettings.gradientEnd})` 
      };
    }
    return {}; // image type için style ayrı ele alınacak
  };

  return (
    <div 
      className="h-screen text-white font-sans overflow-hidden flex flex-row relative"
      style={backgroundSettings.type !== 'image' ? getBackgroundStyle() : { backgroundColor: '#050505' }}
    >
      {/* Arka Plan Resmi */}
      {backgroundSettings.type === 'image' && backgroundSettings.imageUrl && (
        <>
          <div 
            className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundSettings.imageUrl})`,
              filter: `blur(${backgroundSettings.blur}px)`,
              transform: 'scale(1.1)' // blur kenarları için
            }}
          />
          <div 
            className="fixed inset-0 z-0"
            style={{ backgroundColor: `rgba(0,0,0,${backgroundSettings.opacity / 100})` }}
          />
        </>
      )}
      
{!isSidebarOpen && (
        <button onClick={() => setIsSidebarOpen(true)} className="fixed top-6 left-6 z-[300] p-4 bg-zinc-900/90 backdrop-blur-md border border-white/10 rounded-2xl text-blue-500 shadow-2xl"><Menu/></button>
      )}

      <div className={`fixed md:relative z-[200] h-full bg-zinc-900/95 backdrop-blur-md border-r border-white/5 flex flex-col shrink-0 transition-all duration-500 ${isSidebarOpen ? 'translate-x-0 w-80 p-6' : '-translate-x-full w-0 p-0'}`}>
        <div className={`transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'} flex flex-col h-full overflow-hidden`}>
            <div className="flex items-center justify-between mb-8 min-w-[260px]">
              <h1 className="text-2xl font-black italic tracking-tighter uppercase text-purple-500">Poron</h1>
              <button onClick={() => setIsSidebarOpen(false)} className="text-zinc-500"><ChevronLeft/></button>
            </div>

            <div className="space-y-3 mb-8">
              {activityAvailable && <button onClick={() => { fetchAllData(); setShowActivityPanel(true); }} className="w-full flex items-center gap-3 p-3 bg-green-600/10 text-green-500 rounded-xl border border-green-600/20 font-black uppercase italic text-[10px]"><Activity size={18} /> Aktivite</button>}
              <button onClick={() => setShowBypassPanel(true)} className="w-full flex items-center gap-3 p-3 bg-purple-600/10 text-purple-500 rounded-xl border border-purple-600/20 font-black uppercase italic text-[10px]"><MessageCircle size={18} /> Bypass</button>
              <button onClick={() => setShowSettingsPanel(true)} className="w-full flex items-center gap-3 p-3 bg-cyan-600/10 text-cyan-500 rounded-xl border border-cyan-600/20 font-black uppercase italic text-[10px]"><Settings size={18} /> Ayarlar</button>
              <button onClick={() => setShowMostPopularPanel(true)} className="w-full flex items-center gap-3 p-3 bg-amber-600/10 text-amber-500 rounded-xl border border-amber-600/20 font-black uppercase italic text-[10px]"><BarChart3 size={18} /> En Popüler</button>
              <button onClick={toggleAdminPower} className={`w-full flex items-center gap-3 p-3 rounded-xl border font-black uppercase italic text-[10px] ${isAdmin ? 'bg-orange-600/20 text-orange-500 border-orange-600/40' : 'bg-white/5 text-zinc-500 border-white/10'}`}><ShieldAlert size={18} /> Admin: {isAdmin ? 'AÇIK' : 'KAPALI'}</button>
            </div>

            <div className="mt-6 space-y-3 pt-4 border-t border-white/5">
                <button onClick={() => {
                  setNewUsername(currentUserName);
                  setNewAvatarUrl(userProfiles[currentUserName] || "");
                  setShowProfileSettings(true);
                }} className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 uppercase text-[10px] font-black hover:bg-blue-600/10"><User size={18} /> Profil Ayarla</button>
                <button onClick={handleAddCategory} className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 uppercase text-[10px] font-black hover:bg-blue-600/10"><Plus size={18} /> Liste Ekle</button>
                <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center overflow-hidden">
                        {userProfiles[currentUserName] ? (
                          <img src={userProfiles[currentUserName]} alt="Profil" className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-black italic text-[10px]">{currentUserName[0]}</span>
                        )}
                      </div>
                      <p className="text-[10px] font-black uppercase italic truncate">{currentUserName}</p>
                   </div>
                   <button onClick={handleSignOut} className="w-full flex items-center justify-center gap-3 p-3 bg-red-600/10 text-red-500 rounded-xl font-black uppercase italic text-[10px]"><LogOut size={16} /> Çıkış</button>
                </div>
            </div>
        </div>
      </div>

      <div ref={scrollContainerRef} onMouseDown={handleMouseDown} onMouseLeave={() => setIsDragging(false)} onMouseUp={() => setIsDragging(false)} onMouseMove={handleMouseMove} className={`flex-1 overflow-x-auto custom-scrollbar flex items-start p-6 md:p-10 gap-6 md:gap-8 h-full transition-all duration-500 relative z-10 ${!isSidebarOpen ? 'md:pl-24' : ''} ${isDragging ? 'cursor-grabbing select-none' : 'cursor-default'}`}>
        {categories.map((cat) => (
          <div key={cat.id} onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>handleDropOnList(e, cat.id)} className="w-[260px] md:w-[340px] shrink-0 bg-zinc-900/70 backdrop-blur-md border border-white/5 rounded-[2.5rem] flex flex-col max-h-[85vh] relative shadow-2xl">
            <div className="p-4 md:p-6 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-[10px] md:text-[12px] uppercase tracking-widest text-blue-500 italic">{cat.name}</h2>
                  <button onClick={() => deleteCategory(cat.id)} className="p-2 text-red-500/50 hover:text-red-500" title="Listeyi sil"><Trash2 size={16}/></button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <button onClick={() => moveList(cat.id, 'left')} className="p-2 text-zinc-400 hover:text-white" title="Sola taşı"><ChevronLeft size={16}/></button>
                    <button onClick={() => moveList(cat.id, 'right')} className="p-2 text-zinc-400 hover:text-white" title="Sağa taşı"><ChevronRight size={16}/></button>
                  </div>
                  {isAdmin && <div className="flex gap-1">
                    <button onClick={() => handleCategoryRename(cat.id, cat.name)} className="p-2 text-blue-500/50 hover:text-blue-500"><Edit3 size={16}/></button>
                  </div>}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 custom-scrollbar-v flex flex-col">
              {files.filter(f => f.category === cat.id).map((file, idx) => (
                <div key={file.id} onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>handleDropOnCard(e, file.id)} className="bg-[#0f0f11]/90 backdrop-blur-sm border border-white/5 rounded-[1.8rem] overflow-hidden relative group hover:border-blue-600/40 transition-all">
                  {isAdmin && <button onClick={() => startEditing(file)} className="absolute top-3 right-3 z-30 bg-blue-600 p-2 rounded-xl text-white opacity-0 group-hover:opacity-100 transition-all"><Edit3 size={16} /></button>}
                  <button draggable onDragStart={(e) => handleDragStart(e, file.id, cat.id)} className="absolute top-3 right-12 z-30 bg-black/60 p-2 rounded-xl text-white opacity-0 group-hover:opacity-100 transition-all" title="Taşı"><Menu size={14} /></button>
                  <div className="absolute top-2 left-2 flex flex-col gap-1 z-20 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => moveItem(idx, 'up', cat.id)} className="bg-black/80 p-1 rounded-md hover:bg-blue-600"><ChevronUp size={12}/></button>
                    <button onClick={() => moveItem(idx, 'down', cat.id)} className="bg-black/80 p-1 rounded-md hover:bg-blue-600"><ChevronDown size={12}/></button>
                  </div>
                  <button onClick={() => openCardDetail(file)} className="w-full aspect-video bg-black/40 relative block overflow-hidden">
                    <img src={getSafePublicUrl(file.image_url)} className="w-full h-full object-contain p-2 hover:scale-110 transition-transform duration-700" alt="" />
                  </button>
                  <div className="p-3 md:p-4 flex justify-between items-center font-black text-[9px] md:text-xs uppercase italic text-zinc-200">
                    <span className="truncate pr-2">{file.title}</span>
                    {isAdmin && <button onClick={() => deleteFile(file.id)} className="text-red-500 hover:scale-110"><Trash2 size={14}/></button>}
                  </div>
                </div>
              ))}
              <button onClick={() => { setTargetCategoryId(cat.id); setShowAddModal(true); }} className="w-full p-4 bg-white/[0.02] border-2 border-dashed border-white/5 rounded-xl text-[10px] font-black text-zinc-600 hover:text-blue-500 transition-all uppercase">+ Kart Ekle</button>
            </div>
          </div>
        ))}
      </div>

{showActivityPanel && activityAvailable && (
        <div className="fixed inset-0 z-[600] bg-[#050505] flex flex-col overflow-hidden">
          <div className="p-8 border-b border-white/5 flex flex-col gap-4 bg-zinc-900/50">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                 {(selectedUser || searchedUserData) && <button onClick={() => { setSelectedUser(null); setSearchedUserData(null); setUserSearchQuery(""); }} className="p-2 bg-white/5 rounded-lg text-zinc-400"><ChevronLeft size={20}/></button>}
                 <h2 className="text-3xl font-black uppercase italic">{searchedUserData ? `${searchedUserData.user} - Profil` : selectedUser ? `${selectedUser} - Aktiviteler` : 'Kullanıcı Listesi'}</h2>
              </div>
              <button onClick={() => { setShowActivityPanel(false); setSelectedUser(null); setSearchedUserData(null); setUserSearchQuery(""); }} className="p-3 bg-red-600/20 text-red-500 rounded-xl hover:bg-red-600 transition-all"><X size={24}/></button>
            </div>
            {/* Kullanici Arama */}
            {!selectedUser && !searchedUserData && (
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                  <input 
                    type="text" 
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUserSearch()}
                    placeholder="Kullanici ara..." 
                    className="w-full bg-black/40 border border-white/10 p-4 pl-12 rounded-2xl text-xs font-bold outline-none focus:border-green-600"
                  />
                </div>
                <button onClick={handleUserSearch} className="px-6 bg-green-600 rounded-2xl font-black text-[10px] uppercase hover:bg-green-500 transition-all">Ara</button>
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar-v">
            {/* Aranan Kullanici Sonucu */}
            {searchedUserData && (
              <div className="max-w-4xl mx-auto space-y-8">
                {/* Profil Karti */}
                <div className="bg-zinc-900/60 border border-white/10 rounded-[2rem] p-8 flex items-center gap-6 relative group">
                  {isGodMode && (
                    <button onClick={() => deleteUser(searchedUserData.user)} className="absolute top-4 right-4 p-3 bg-red-600/20 rounded-xl text-red-500 hover:bg-red-600/40 transition-all"><Trash2 size={20} /></button>
                  )}
                  <div className="relative">
                    <div className="w-24 h-24 bg-zinc-800 rounded-2xl flex items-center justify-center font-black italic text-4xl overflow-hidden">
                      {userProfiles[searchedUserData.user] ? <img src={userProfiles[searchedUserData.user]} className="w-full h-full object-cover" alt=""/> : searchedUserData.user[0].toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-zinc-900 ${isUserOnline(searchedUserData.user) ? 'bg-green-500' : 'bg-zinc-500'}`}/>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase italic">{searchedUserData.user}</h3>
                    <p className={`text-sm font-bold ${isUserOnline(searchedUserData.user) ? 'text-green-400' : 'text-zinc-500'}`}>{getLastSeen(searchedUserData.user)}</p>
                    <p className="text-xs text-zinc-600 mt-2">{searchedUserData.logs.length} aktivite | {searchedUserData.files.length} dosya tiklamis</p>
                  </div>
                </div>
                
                {/* Son Aktiviteler */}
                <div>
                  <h4 className="text-sm font-black uppercase italic text-zinc-400 mb-4">Son Aktiviteler</h4>
                  <div className="space-y-3">
                    {searchedUserData.logs.slice(0, 10).map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-4 bg-zinc-900/80 border border-white/5 rounded-2xl">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/40 p-1"><img src={getSafePublicUrl(log.image_url)} className="w-full h-full object-contain" alt="" /></div>
                          <div>
                            <p className="font-black italic uppercase text-sm">{log.title}</p>
                            <p className="text-[9px] text-zinc-500 font-bold">{new Date(log.created_at).toLocaleString('tr-TR')}</p>
                          </div>
                        </div>
                        <button onClick={() => deleteActivityLog(log.id)} className="p-2 text-red-500 hover:text-red-400"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
)}
            {!selectedUser && !searchedUserData && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {getVisibleUsers().map(uName => (
                  <div key={uName} className="relative group overflow-hidden rounded-[2rem] border border-white/5 bg-zinc-900 aspect-[4/3] flex flex-col items-center justify-center transition-all hover:border-blue-600/50 shadow-2xl">
                    {userProfiles[uName] && <img src={userProfiles[uName]} className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50" alt="" />}
                    <label className="absolute top-4 right-12 p-2 bg-black/60 rounded-xl text-blue-500 opacity-0 group-hover:opacity-100 cursor-pointer z-20"><ImageIcon size={16} /><input type="file" accept="image/*" className="hidden" onChange={(e) => handleUserPhotoUpload(uName, e)} /></label>
                    {/* Delete Button (God Mode Only) */}
                    {isGodMode && (
                      <button onClick={() => deleteUser(uName)} className="absolute top-4 right-4 p-2 bg-red-600/20 rounded-xl text-red-500 opacity-0 group-hover:opacity-100 z-20 hover:bg-red-600/40 transition-all"><Trash2 size={16} /></button>
                    )}
                    {/* Online Status */}
                    <div className={`absolute top-4 left-4 px-2 py-1 rounded-full text-[8px] font-black uppercase ${isUserOnline(uName) ? 'bg-green-600 text-white' : 'bg-zinc-700 text-zinc-400'}`}>
                      {isUserOnline(uName) ? 'Cevrimici' : 'Cevrimdisi'}
                    </div>
                    <User className="mb-4 text-blue-500 relative z-10" size={48} />
                    <button onClick={() => setSelectedUser(uName)} className="relative z-10 font-black uppercase italic text-lg tracking-wider hover:text-blue-400">{uName}</button>
                  </div>
                ))}
              </div>
            )}
            {selectedUser && !searchedUserData && (
              <div className="max-w-4xl mx-auto space-y-4">
                {getVisibleActivityLogs().filter(l => l.user_name === selectedUser).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-5 bg-zinc-900/80 border border-white/10 rounded-[1.5rem] group hover:bg-blue-600/5 transition-all">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-black/40 p-1"><img src={getSafePublicUrl(log.image_url)} className="w-full h-full object-contain" alt="" /></div>
                      <div>
                        <p className="font-black italic uppercase text-lg text-white group-hover:text-blue-400">{log.title}</p>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{new Date(log.created_at).toLocaleString('tr-TR')}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteActivityLog(log.id)} className="p-2 text-red-500 hover:text-red-400"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showChatPanel && (
        <div className="fixed inset-0 z-[700] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
          <div className="w-full max-w-6xl h-[85vh] bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-row shadow-4xl relative">
            {/* Sol: Arkadaşlar */}
            <div className="w-80 border-r border-white/5 flex flex-col bg-zinc-900/30">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-black uppercase italic text-sm text-blue-500">Arkadaşlar</h3>
                <button onClick={() => setShowAddFriendModal(true)} className="p-2 bg-blue-600/20 text-blue-500 rounded-lg hover:bg-blue-600 transition-all"><UserPlus size={18}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
{/* Admin Sabit */}
                 <div onClick={() => setActiveChatFriend(ADMIN_NAME)} className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${activeChatFriend === ADMIN_NAME ? 'bg-blue-600 border-blue-400 shadow-lg' : 'bg-blue-600/10 border-blue-600/20'}`}>
                    <div className="relative">
                      <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center font-black">E</div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-zinc-900 ${isUserOnline(ADMIN_NAME) ? 'bg-green-500' : 'bg-zinc-500'}`}/>
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-black uppercase italic">Emre (Admin)</p>
                        <p className={`text-[8px] font-bold flex items-center gap-1 ${isUserOnline(ADMIN_NAME) ? 'text-green-400' : 'text-white/50'}`}>
                          {isUserOnline(ADMIN_NAME) ? <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> : <Clock size={8}/>}
                          {getLastSeen(ADMIN_NAME)}
                        </p>
                    </div>
                 </div>
                 {/* Ekli Arkadaşlar */}
                 {friends.map((fName, i) => (
                    <div key={i} onClick={() => setActiveChatFriend(fName)} className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${activeChatFriend === fName ? 'bg-zinc-700 border-zinc-500 shadow-lg' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                       <div className="relative">
                         <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center font-black italic">{fName[0].toUpperCase()}</div>
                         <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-zinc-900 ${isUserOnline(fName) ? 'bg-green-500' : 'bg-zinc-500'}`}/>
                       </div>
                       <div className="flex-1">
                          <p className="text-xs font-black uppercase italic">{fName}</p>
                          <p className={`text-[8px] font-bold flex items-center gap-1 ${isUserOnline(fName) ? 'text-green-400' : 'text-zinc-500'}`}>
                            {isUserOnline(fName) ? <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> : <Clock size={8}/>}
                            {getLastSeen(fName)}
                          </p>
                       </div>
                    </div>
                 ))}
              </div>
            </div>

            {/* Sağ: Mesajlaşma */}
            <div className="flex-1 flex flex-col relative bg-black/20">
               {activeChatFriend ? (
                   <>
                       <div className="p-6 border-b border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center font-black">{activeChatFriend[0].toUpperCase()}</div>
                            <div>
                              <h4 className="font-black uppercase italic">{activeChatFriend}</h4>
                              <button onClick={() => { setSelectedUser(activeChatFriend); setShowActivityPanel(true); }} className="text-[9px] font-black text-blue-500 hover:underline">AKTİVİTEYİ GÖR</button>
                            </div>
                          </div>
                          <button onClick={() => setShowChatPanel(false)} className="p-2 text-zinc-500 hover:text-white"><X/></button>
                       </div>
                       
                       <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar-v">
                          {messages.map((msg, i) => {
                            const isMe = msg.sender_name === currentUserName;
                            return (
                              <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] p-4 rounded-2xl ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-zinc-800 text-zinc-200 rounded-tl-none'}`}>
                                  <p className="text-sm font-medium">{msg.text}</p>
                                  <p className="text-[8px] text-white/30 text-right mt-1">{msg.created_at ? new Date(msg.created_at).toLocaleTimeString() : ""}</p>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={chatEndRef} />
                       </div>

                       <form onSubmit={handleSendMessage} className="p-6 border-t border-white/5 flex gap-4 bg-zinc-900/30">
                          <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={`${activeChatFriend} kişisine mesaj yaz...`} className="flex-1 bg-white/5 border border-white/10 p-4 rounded-2xl text-xs outline-none focus:border-blue-600" />
                          <button type="submit" className="p-4 bg-blue-600 rounded-2xl hover:bg-blue-500 transition-all"><Send size={18}/></button>
                       </form>
                   </>
               ) : (
                   <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 uppercase italic font-black">
                       <MessageCircle size={64} className="mb-4 opacity-20"/>
                       <p>Mesajlaşmak için bir arkadaş seç</p>
                   </div>
               )}
            </div>

            {/* Arkadaş Ekleme Modalı */}
            {showAddFriendModal && (
              <div className="absolute inset-0 z-[800] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="w-full max-w-sm bg-zinc-900 border border-white/10 p-8 rounded-[2rem] shadow-4xl text-center">
                  <h3 className="text-xl font-black uppercase italic text-blue-500 mb-6 flex items-center justify-center gap-3"><Search/> Arkadaş Ara</h3>
                  <p className="text-[9px] text-zinc-500 mb-4 font-bold">SADECE KAYITLI VE AKTİF KULLANICILAR EKLENEBİLİR</p>
                  <input type="text" value={searchFriendName} onChange={(e) => setSearchFriendName(e.target.value)} placeholder="Tam kullanıcı adı..." className="w-full bg-black/40 border border-white/10 p-4 rounded-xl text-xs font-bold outline-none focus:border-blue-600 mb-6" />
                  <div className="flex gap-4">
                    <button onClick={() => setShowAddFriendModal(false)} className="flex-1 p-3 bg-white/5 rounded-xl text-[10px] font-black uppercase">İptal</button>
                    <button onClick={handleAddFriend} className="flex-1 p-3 bg-blue-600 rounded-xl text-[10px] font-black uppercase">Ekle</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- STATS DETAIL MODAL --- */}
      {showStatsDetail && isAdmin && (
        <div className="fixed inset-0 z-[900] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col h-[85vh] shadow-3xl">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-blue-600/10 to-transparent">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter text-blue-500">Analiz & Tıklama Geçmişi</h2>
              <button onClick={() => setShowStatsDetail(false)} className="p-3 bg-red-600/10 text-red-500 rounded-2xl hover:bg-red-600 transition-all"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar-v">
               {getStats().map((stat: any, idx) => (
                 <div key={idx} className="bg-zinc-900/40 border border-white/5 rounded-[2rem] p-6 space-y-4">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-black/40 p-2"><img src={getSafePublicUrl(stat.image_url)} className="w-full h-full object-contain" alt="" /></div>
                        <div>
                          <h3 className="font-black italic uppercase text-lg leading-tight">{stat.title}</h3>
                          <p className="text-blue-500 font-bold text-xs uppercase">{stat.totalClicks} TOPLAM TIKLANMA</p>
                        </div>
                      </div>
                      <a href={stat.mega_url} target="_blank" rel="noreferrer" className="p-4 bg-blue-600/10 text-blue-500 rounded-2xl hover:bg-blue-600 transition-all flex items-center gap-2 font-black text-[10px] uppercase"><ExternalLink size={16}/> Git</a>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(stat.users).map(([uName, data]: any) => (
                        <div key={uName} className="p-3 bg-black/40 border border-white/5 rounded-xl">
                          <p className="text-[10px] font-black uppercase text-white italic">{uName}</p>
                          <div className="flex justify-between mt-1">
                            <span className="text-[8px] font-bold text-zinc-500">{data.count} TIKLAMA</span>
                            <span className="text-[8px] font-bold text-blue-500">{new Date(data.lastDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ADD & EDIT MODALS --- */}
      {showEditModal && editingItem && (
        <div className="fixed inset-0 z-[1100] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-zinc-900 border border-blue-600/30 p-8 rounded-[3rem] shadow-4xl">
            <h2 className="text-2xl font-black italic uppercase mb-6 text-blue-500 flex items-center gap-3"><Edit3/> Düzenle</h2>
            <form onSubmit={handleUpdate} onPaste={(e) => handlePasteImage(e, 'edit')} className="space-y-4">
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl text-white font-bold outline-none text-xs focus:border-blue-600" />
              <input type="text" value={editMegaUrl} onChange={(e) => setEditMegaUrl(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl text-white font-bold outline-none text-xs focus:border-blue-600" />
              <div><img src={getSafePublicUrl(editingItem.image_url)} className="w-20 h-20 object-contain rounded-xl border border-white/10 mb-3" alt="" />
              <input type="file" accept="image/*" onChange={(e) => setEditFile(e.target.files?.[0] || null)} className="w-full text-xs text-zinc-400" /></div>
              <p className="text-[9px] text-zinc-500 italic">Fotoğraf yapıştırmak için Ctrl+V tuşlayın.</p>
              <div className="flex gap-4 mt-6">
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 p-4 bg-white/5 rounded-2xl font-black text-xs uppercase">İPTAL</button>
                <button type="submit" disabled={loading} className="flex-1 p-4 bg-blue-600 rounded-2xl font-black text-xs uppercase">{loading ? "..." : "GÜNCELLE"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-zinc-900 border border-white/10 p-8 rounded-[3rem]">
            <h2 className="text-2xl font-black italic uppercase mb-6 text-blue-500">Yeni Kart Ekle</h2>
            <form onSubmit={handleUpload} onPaste={(e) => handlePasteImage(e, 'add')} className="space-y-4">
              <input type="text" placeholder="BAŞLIK" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl text-white font-bold outline-none text-xs focus:border-blue-600" />
                      <input type="text" placeholder="MEGA URL" value={megaUrl} onChange={(e) => setMegaUrl(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl text-white font-bold outline-none text-xs focus:border-blue-600" />
              <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="w-full text-xs text-zinc-400" required />
              {selectedFile && <p className="text-[10px] text-zinc-400">Yüklenecek fotoğraf: {selectedFile.name}</p>}
              <p className="text-[9px] text-zinc-500 italic">Fotoğraf yapıştırmak için Ctrl+V tuşlayın.</p>
              <div className="flex gap-4 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 p-4 bg-white/5 rounded-2xl font-black text-xs uppercase">İPTAL</button>
                <button type="submit" disabled={loading} className="flex-1 p-4 bg-blue-600 rounded-2xl font-black text-xs uppercase">KAYDET</button>
              </div>
            </form>
          </div>
        </div>
      )}

{/* --- SETTINGS PANEL --- */}
      {showSettingsPanel && (
        <div className="fixed inset-0 z-[750] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col max-h-[90vh] shadow-4xl">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-cyan-600/10 to-transparent">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter text-cyan-500 flex items-center gap-3"><Settings size={28}/> Ayarlar</h2>
              <button onClick={() => setShowSettingsPanel(false)} className="p-3 bg-red-600/10 text-red-500 rounded-2xl hover:bg-red-600 transition-all"><X size={24}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar-v">
              {/* Arka Plan Türü Seçimi */}
              <div>
                <h3 className="text-sm font-black uppercase italic text-zinc-300 mb-4 flex items-center gap-2"><Palette size={16}/> Arka Plan Türü</h3>
                <div className="grid grid-cols-3 gap-3">
                  <button 
                    onClick={() => {
                      const newSettings = { ...backgroundSettings, type: 'solid' as const };
                      setBackgroundSettings(newSettings);
                      try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                    }}
                    className={`p-4 rounded-2xl border font-black uppercase text-[10px] transition-all ${backgroundSettings.type === 'solid' ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10'}`}
                  >
                    Düz Renk
                  </button>
                  <button 
                    onClick={() => {
                      const newSettings = { ...backgroundSettings, type: 'gradient' as const };
                      setBackgroundSettings(newSettings);
                      try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                    }}
                    className={`p-4 rounded-2xl border font-black uppercase text-[10px] transition-all ${backgroundSettings.type === 'gradient' ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10'}`}
                  >
                    Gradient
                  </button>
                  <button 
                    onClick={() => {
                      const newSettings = { ...backgroundSettings, type: 'image' as const };
                      setBackgroundSettings(newSettings);
                      try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                    }}
                    className={`p-4 rounded-2xl border font-black uppercase text-[10px] transition-all ${backgroundSettings.type === 'image' ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10'}`}
                  >
                    Resim
                  </button>
                </div>
              </div>

              {/* Düz Renk Ayarları */}
              {backgroundSettings.type === 'solid' && (
                <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 space-y-4">
                  <h4 className="text-xs font-black uppercase italic text-zinc-400 flex items-center gap-2"><Paintbrush size={14}/> Düz Renk</h4>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={backgroundSettings.solidColor}
                      onChange={(e) => {
                        const newSettings = { ...backgroundSettings, solidColor: e.target.value };
                        setBackgroundSettings(newSettings);
                        try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                      }}
                      className="w-16 h-16 rounded-2xl border-2 border-white/10 cursor-pointer bg-transparent"
                    />
                    <input 
                      type="text" 
                      value={backgroundSettings.solidColor}
                      onChange={(e) => {
                        const newSettings = { ...backgroundSettings, solidColor: e.target.value };
                        setBackgroundSettings(newSettings);
                        try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                      }}
                      placeholder="#050505"
                      className="flex-1 bg-black/40 border border-white/10 p-4 rounded-xl text-xs font-bold outline-none focus:border-cyan-600 uppercase"
                    />
                  </div>
                  {/* Hızlı Renkler */}
                  <div className="flex gap-2 flex-wrap">
                    {['#050505', '#0a0a0f', '#0f172a', '#1a1a2e', '#16213e', '#1f1f1f', '#2d132c', '#0f0f23'].map(color => (
                      <button 
                        key={color}
                        onClick={() => {
                          const newSettings = { ...backgroundSettings, solidColor: color };
                          setBackgroundSettings(newSettings);
                          try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                        }}
                        className="w-10 h-10 rounded-xl border-2 border-white/10 hover:border-cyan-500 transition-all"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {(isGodMode || activityVisible) && (
                <div className="bg-zinc-900/40 border border-white/10 rounded-3xl p-6 space-y-4">
                  <h4 className="text-xs font-black uppercase italic text-zinc-400 flex items-center gap-2"><ShieldAlert size={14}/> Yetkiler</h4>
                  <div className="space-y-3">
                    <div className="w-full p-4 rounded-2xl border bg-white/5 border-white/10 text-[10px] font-black uppercase text-zinc-200">
                      Aktivite Görünürlüğü: <span className="text-green-400">{activityVisible ? 'Açık' : 'Kapalı'}</span>
                    </div>
                    <div className="w-full p-4 rounded-2xl border bg-white/5 border-white/10 text-[10px] font-black uppercase text-zinc-200">
                      God Mode: <span className="text-orange-400">{isGodMode ? 'Etkin' : 'Değil'}</span>
                    </div>
                    <button onClick={resetPermissions} className="w-full mt-2 px-5 py-4 rounded-2xl bg-red-600/10 border border-red-500 text-red-200 font-black uppercase text-[10px] hover:bg-red-600/20 transition-all">
                      Yetkileri Kaldır
                    </button>
                  </div>
                  <p className="text-[9px] text-zinc-500 italic">Bu yetkiler Supabase auth metadata veya "profiles" tablosu üzerinden okunur. Ayarları DB'den yönetebilirsiniz.</p>
                </div>
              )}

              {/* Gradient Ayarları */}
              {backgroundSettings.type === 'gradient' && (
                <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 space-y-4">
                  <h4 className="text-xs font-black uppercase italic text-zinc-400 flex items-center gap-2"><Paintbrush size={14}/> Gradient Renkleri</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-bold text-zinc-500 uppercase mb-2 block">Başlangıç Rengi</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="color" 
                          value={backgroundSettings.gradientStart}
                          onChange={(e) => {
                            const newSettings = { ...backgroundSettings, gradientStart: e.target.value };
                            setBackgroundSettings(newSettings);
                            try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                          }}
                          className="w-12 h-12 rounded-xl border-2 border-white/10 cursor-pointer bg-transparent"
                        />
                        <input 
                          type="text" 
                          value={backgroundSettings.gradientStart}
                          onChange={(e) => {
                            const newSettings = { ...backgroundSettings, gradientStart: e.target.value };
                            setBackgroundSettings(newSettings);
                            try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                          }}
                          className="flex-1 bg-black/40 border border-white/10 p-3 rounded-xl text-[10px] font-bold outline-none focus:border-cyan-600 uppercase"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-zinc-500 uppercase mb-2 block">Bitiş Rengi</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="color" 
                          value={backgroundSettings.gradientEnd}
                          onChange={(e) => {
                            const newSettings = { ...backgroundSettings, gradientEnd: e.target.value };
                            setBackgroundSettings(newSettings);
                            try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                          }}
                          className="w-12 h-12 rounded-xl border-2 border-white/10 cursor-pointer bg-transparent"
                        />
                        <input 
                          type="text" 
                          value={backgroundSettings.gradientEnd}
                          onChange={(e) => {
                            const newSettings = { ...backgroundSettings, gradientEnd: e.target.value };
                            setBackgroundSettings(newSettings);
                            try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                          }}
                          className="flex-1 bg-black/40 border border-white/10 p-3 rounded-xl text-[10px] font-bold outline-none focus:border-cyan-600 uppercase"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 uppercase mb-2 block">Yön</label>
                    <select 
                      value={backgroundSettings.gradientDirection}
                      onChange={(e) => {
                        const newSettings = { ...backgroundSettings, gradientDirection: e.target.value };
                        setBackgroundSettings(newSettings);
                        try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                      }}
                      className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-xs font-bold outline-none focus:border-cyan-600 text-white"
                    >
                      <option value="to bottom">Yukarıdan Aşağı</option>
                      <option value="to top">Aşağıdan Yukarı</option>
                      <option value="to right">Soldan Sağa</option>
                      <option value="to left">Sağdan Sola</option>
                      <option value="to bottom right">Köşegen (Sağ Alt)</option>
                      <option value="to bottom left">Köşegen (Sol Alt)</option>
                      <option value="to top right">Köşegen (Sağ Üst)</option>
                      <option value="to top left">Köşegen (Sol Üst)</option>
                    </select>
                  </div>

                  {/* Önizleme */}
                  <div 
                    className="h-20 rounded-xl border border-white/10"
                    style={{ background: `linear-gradient(${backgroundSettings.gradientDirection}, ${backgroundSettings.gradientStart}, ${backgroundSettings.gradientEnd})` }}
                  />
                </div>
              )}

              {/* Resim URL Ayarları */}
              {backgroundSettings.type === 'image' && (
                <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 space-y-4">
                  <h4 className="text-xs font-black uppercase italic text-zinc-400 flex items-center gap-2"><Link2 size={14}/> Resim URL</h4>
                  <input 
                    type="text" 
                    value={backgroundSettings.imageUrl}
                    onChange={(e) => {
                      const newSettings = { ...backgroundSettings, imageUrl: e.target.value };
                      setBackgroundSettings(newSettings);
                      try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                    }}
                    placeholder="https://example.com/image.jpg"
                    className="w-full bg-black/40 border border-white/10 p-4 rounded-xl text-xs font-bold outline-none focus:border-cyan-600"
                  />
                  
                  {/* Blur Ayarı */}
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 uppercase mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1"><Eye size={12}/> Bulanıklık (Blur)</span>
                      <span className="text-cyan-500">{backgroundSettings.blur}px</span>
                    </label>
                    <input 
                      type="range" 
                      min="0" 
                      max="30" 
                      value={backgroundSettings.blur}
                      onChange={(e) => {
                        const newSettings = { ...backgroundSettings, blur: parseInt(e.target.value) };
                        setBackgroundSettings(newSettings);
                        try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                      }}
                      className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                    />
                  </div>

                  {/* Opaklık Ayarı */}
                  <div>
                    <label className="text-[9px] font-bold text-zinc-500 uppercase mb-2 flex items-center justify-between">
                      <span>Koyuluk (Overlay)</span>
                      <span className="text-cyan-500">{backgroundSettings.opacity}%</span>
                    </label>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={backgroundSettings.opacity}
                      onChange={(e) => {
                        const newSettings = { ...backgroundSettings, opacity: parseInt(e.target.value) };
                        setBackgroundSettings(newSettings);
                        try {
        localStorage.setItem("emre_board_bg_settings", JSON.stringify(newSettings));
      } catch (error) {
        console.error("Arka plan ayarları kaydetme hatası:", error);
      }
                      }}
                      className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                    />
                  </div>

                  {/* Resim Önizleme */}
                  {backgroundSettings.imageUrl && (
                    <div className="relative h-32 rounded-xl border border-white/10 overflow-hidden">
                      <img 
                        src={backgroundSettings.imageUrl} 
                        alt="Arka plan önizleme" 
                        className="w-full h-full object-cover"
                        style={{ filter: `blur(${backgroundSettings.blur}px)` }}
                      />
                      <div 
                        className="absolute inset-0"
                        style={{ backgroundColor: `rgba(0,0,0,${backgroundSettings.opacity / 100})` }}
                      />
                      <p className="absolute inset-0 flex items-center justify-center text-xs font-black uppercase text-white/80">Önizleme</p>
                    </div>
                  )}
                </div>
              )}

              {/* Varsayılana Sıfırla */}
              <button 
                onClick={() => {
                  const defaultSettings: BackgroundSettings = {
                    type: 'solid',
                    solidColor: '#050505',
                    gradientStart: '#050505',
                    gradientEnd: '#1a1a2e',
                    gradientDirection: 'to bottom right',
                    imageUrl: '',
                    blur: 0,
                    opacity: 50
                  };
                  setBackgroundSettings(defaultSettings);
                  localStorage.setItem("emre_board_bg_settings", JSON.stringify(defaultSettings));
                }}
                className="w-full p-4 bg-red-600/10 text-red-500 rounded-2xl font-black uppercase text-[10px] border border-red-600/20 hover:bg-red-600/20 transition-all"
              >
                Varsayılana Sıfırla
              </button>

              {/* Admin: Sistem Loglari */}
              {isAdmin && (
                <div className="border-t border-white/5 pt-6">
                  <h3 className="text-sm font-black uppercase italic text-orange-400 mb-4 flex items-center gap-2"><ShieldAlert size={16}/> Admin Paneli</h3>
                  <button 
                    onClick={() => { setShowSettingsPanel(false); setShowSystemLogs(true); }}
                    className="w-full p-4 bg-orange-600/10 text-orange-500 rounded-2xl font-black uppercase text-[10px] border border-orange-600/20 hover:bg-orange-600/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Activity size={16}/> Sistem Loglarini Gor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- SISTEM LOGLARI PANELI (ADMIN) --- */}
      {showSystemLogs && isAdmin && (
        <div className="fixed inset-0 z-[950] bg-black/98 backdrop-blur-2xl flex flex-col overflow-hidden">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-orange-600/10 to-transparent">
            <h2 className="text-2xl font-black uppercase italic tracking-tighter text-orange-500 flex items-center gap-3"><ShieldAlert size={28}/> Sistem Loglari</h2>
            <div className="flex items-center gap-3">
              <button onClick={clearSystemLogs} className="p-3 bg-red-600/10 text-red-500 rounded-2xl hover:bg-red-600 transition-all" title="Tüm logları sil"><Trash2 size={20}/></button>
              <button onClick={() => setShowSystemLogs(false)} className="p-3 bg-red-600/10 text-red-500 rounded-2xl hover:bg-red-600 transition-all"><X size={24}/></button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar-v">
            <div className="max-w-6xl mx-auto">
              {/* Ozet Istatistikler */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-4xl font-black text-blue-500">{logs.length}</p>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">Toplam Log</p>
                </div>
                <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-4xl font-black text-green-500">{getVisibleUsers().length}</p>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">Kullanici</p>
                </div>
                <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-4xl font-black text-purple-500">{files.length}</p>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">Dosya</p>
                </div>
                <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-4xl font-black text-orange-500">{categories.length}</p>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">Kategori</p>
                </div>
              </div>
              
              {/* Tum Loglar Tablosu */}
              <div className="bg-zinc-900/40 border border-white/5 rounded-[2rem] overflow-hidden">
                <div className="p-6 border-b border-white/5">
                  <h3 className="font-black uppercase italic text-sm text-white">Tum Tiklama Gecmisi</h3>
                  <p className="text-[9px] text-zinc-500 mt-1">Hangi kullanici, hangi dosyaya, ne zaman tikladi</p>
                </div>
                <div className="divide-y divide-white/5 max-h-[60vh] overflow-y-auto custom-scrollbar-v">
                  {logs.map((log) => (
                    <div key={log.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-all">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/40 shrink-0 p-1">
                        <img src={getSafePublicUrl(log.image_url)} className="w-full h-full object-contain" alt="" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-black italic uppercase text-sm truncate">{log.title}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[9px] font-bold text-blue-400 bg-blue-600/20 px-2 py-0.5 rounded-full">{log.user_name || 'Anonim'}</span>
                          <span className="text-[9px] font-bold text-zinc-500">{new Date(log.created_at).toLocaleString('tr-TR')}</span>
                          {log.file_id && <span className="text-[9px] font-bold text-zinc-600">ID: {log.file_id}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {randomCard && (
        <div className="fixed inset-0 z-[800] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6" onClick={() => setRandomCard(null)}>
          <div className="w-full max-w-xl bg-zinc-900 border border-blue-600/30 p-4 rounded-[3rem]" onClick={e => e.stopPropagation()}>
            <div className="aspect-video mb-6 rounded-[2rem] overflow-hidden bg-black/40 p-4"><img src={getSafePublicUrl(randomCard.image_url)} className="w-full h-full object-contain" alt="" /></div>
            <div className="text-center pb-6">
              <h2 className="text-3xl font-black italic uppercase mb-8">{randomCard.title}</h2>
              <div className="flex gap-4 px-6">
                <button onClick={() => setRandomCard(null)} className="flex-1 p-4 bg-white/5 rounded-2xl font-black text-xs uppercase">KAPAT</button>
                <button onClick={() => handleCardClick(randomCard)} className="flex-1 p-4 bg-blue-600 rounded-2xl font-black text-xs uppercase">GİT</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedCard && (
        <div className="fixed inset-0 z-[900] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6" onClick={() => setSelectedCard(null)}>
          <div className="w-full max-w-xl bg-zinc-900 border border-blue-600/30 p-4 rounded-[3rem] relative" onClick={e => e.stopPropagation()} onPaste={(e) => handlePasteImage(e, 'selectedCard')}>
            <button onClick={() => setSelectedCard(null)} className="absolute top-4 right-4 z-30 p-3 bg-white/5 rounded-full text-white hover:bg-white/10"><X size={20} /></button>
            <div className="relative aspect-video mb-6 rounded-[2rem] overflow-hidden bg-black/40 p-4">
              <img src={getSafePublicUrl(selectedCard.image_url)} className="w-full h-full object-contain" alt={selectedCard.title} />
              <button type="button" onClick={() => selectedCardImageInputRef.current?.click()} className="absolute top-4 left-4 z-20 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition">
                <Edit3 size={18} />
              </button>
              <input ref={selectedCardImageInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleSelectedCardImageUpload(file); }} />
            </div>
            <p className="text-[9px] text-zinc-500 italic mb-4">Fotoğrafı hızlı değiştirmek için fotoğrafın sol üstündeki kaleme tıklayın veya Ctrl+V yapıştırın.</p>
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="text-3xl font-black italic uppercase text-center flex-1">{selectedCard.title}</h2>
              <button type="button" onClick={() => deleteSelectedCard(selectedCard.id)} className="p-3 bg-red-600/90 rounded-full text-white hover:bg-red-500" title="Kartı sil">
                <Trash2 size={18} />
              </button>
            </div>
            <div className="mb-4">
              <label className="block mb-2 text-[10px] uppercase font-black text-zinc-400">Mega / Açıklama</label>
              <textarea value={selectedCardMegaUrl} onChange={(e) => setSelectedCardMegaUrl(e.target.value)} className="w-full min-h-[120px] resize-none bg-black/40 border border-white/10 p-4 rounded-3xl text-sm text-white outline-none focus:border-blue-500" placeholder="Mega link veya açıklama buraya yazılacak..."></textarea>
            </div>
            {parseLinks(selectedCardMegaUrl).length > 0 && (
              <div className="grid gap-3 mb-5 sm:grid-cols-2">
                {parseLinks(selectedCardMegaUrl).map((link, index) => (
                  <button key={index} type="button" onClick={() => openCardLink(selectedCard, link)} className="w-full p-4 bg-blue-600/90 hover:bg-blue-500 rounded-2xl text-white font-black text-xs uppercase text-center break-words">
                    Link {index + 1}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-3 flex-col sm:flex-row">
              <button type="button" onClick={() => { if (selectedCard) saveCardMegaUrl(selectedCard, selectedCardMegaUrl); }} className="flex-1 p-4 bg-blue-600 rounded-2xl font-black text-xs uppercase hover:bg-blue-500">AÇIKLAMA KAYDET</button>
              <button type="button" onClick={() => setSelectedCard(null)} className="flex-1 p-4 bg-white/5 rounded-2xl font-black text-xs uppercase hover:bg-white/10">KAPAT</button>
            </div>
          </div>
        </div>
      )}

      {/* --- BYPASS PANEL --- */}
      {showBypassPanel && (
        <div className="fixed inset-0 z-[800] bg-black flex flex-col">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-purple-600/10 to-transparent">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-purple-500 flex items-center gap-2"><MessageCircle size={20}/> Bypass</h2>
            <button onClick={() => setShowBypassPanel(false)} className="p-2 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 transition-all"><X size={20}/></button>
          </div>
          
          <div className="flex-1 p-2 overflow-hidden">
            <div className="grid grid-cols-3 gap-2 h-full">
              {[...Array(9)].map((_, index) => (
                <div key={index} className="bg-zinc-900/40 border border-white/10 rounded-xl overflow-hidden">
                  <iframe 
                    src="https://bypass.city" 
                    className="w-full h-full border-0"
                    title={`Bypass ${index + 1}`}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- EN POPÜLER PANEL --- */}
      {showMostPopularPanel && (
        <div className="fixed inset-0 z-[800] bg-black flex flex-col">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-amber-600/10 to-transparent">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-amber-500 flex items-center gap-2"><BarChart3 size={20}/> En Popüler</h2>
            <div className="flex items-center gap-2">
              {isAdmin && <button onClick={resetAllStats} className="px-3 py-2 bg-red-600/20 text-red-500 rounded-lg text-[10px] font-black flex items-center gap-2 hover:bg-red-600/30"><Trash2 size={14}/> Sıfırla</button>}
              {isAdmin && <button onClick={() => setShowStatsDetail(true)} className="px-3 py-2 bg-blue-600/20 text-blue-500 rounded-lg text-[10px] font-black">Detaylar</button>}
              <button onClick={() => setShowMostPopularPanel(false)} className="p-2 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 transition-all"><X size={20}/></button>
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="max-w-2xl mx-auto space-y-3">
              {getStats().slice(0, 20).map((stat: any, idx) => (
                <div key={idx} className="bg-zinc-900/40 border border-white/5 rounded-2xl p-4 group relative hover:bg-zinc-900/60 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-800 shrink-0"><img src={getSafePublicUrl(stat.image_url)} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all" alt="" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-amber-500">#{idx + 1}</span>
                        <p className="text-sm font-black uppercase italic truncate">{stat.title}</p>
                      </div>
                      {isAdmin && <p className="text-[10px] font-bold text-zinc-500">{stat.totalClicks} TIKLAMA</p>}
                    </div>
                    {isAdmin && <button onClick={() => deleteStatLogs(stat.id)} className="p-2 text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600/10 rounded-lg"><Trash2 size={16} /></button>}
                  </div>
                </div>
              ))}
              {getStats().length === 0 && (
                <div className="text-center py-12 text-zinc-500 text-sm italic">Henüz istatistik yok</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- PROFIL AYARLARI PANELI --- */}
      {showProfileSettings && (
        <div className="fixed inset-0 z-[950] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6" onClick={() => setShowProfileSettings(false)}>
          <div className="w-full max-w-md bg-zinc-900 border border-blue-600/30 p-6 rounded-[3rem] relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowProfileSettings(false)} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full text-white hover:bg-white/10"><X size={20}/></button>
            
            <h2 className="text-2xl font-black italic uppercase mb-6 text-blue-500 text-center">Profil Ayarları</h2>
            
            {/* Profil Fotoğrafı Seçimi */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-28 h-28 rounded-full bg-zinc-800 border-2 border-dashed border-zinc-600 flex items-center justify-center overflow-hidden mb-3">
                {newAvatarUrl ? (
                  <img src={newAvatarUrl} alt="Yeni Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={40} className="text-zinc-500" />
                )}
              </div>
              <p className="text-[9px] text-zinc-500 uppercase font-bold mb-2">Profil Fotoğrafı</p>
              <div className="flex gap-2 flex-wrap justify-center max-h-32 overflow-y-auto">
                {availableAvatars.length > 0 ? (
                  availableAvatars.map((url, i) => (
                    <button 
                      key={i} 
                      type="button"
                      onClick={() => setNewAvatarUrl(url)}
                      className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all ${newAvatarUrl === url ? 'border-blue-500 scale-110' : 'border-transparent hover:border-zinc-500'}`}
                    >
                      <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover bg-zinc-700" />
                    </button>
                  ))
                ) : (
                  <p className="text-zinc-500 text-[10px]">Avatarlar yükleniyor...</p>
                )}
              </div>
            </div>
            
            {/* Kullanıcı Adı */}
            <div className="mb-6">
              <label className="block mb-2 text-[10px] uppercase font-black text-zinc-400">Kullanıcı Adı</label>
              <div className="relative">
                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                  type="text" 
                  placeholder="Kullanıcı adı" 
                  value={newUsername} 
                  onChange={(e) => setNewUsername(e.target.value)} 
                  className="w-full bg-black/40 border border-white/5 p-4 pl-12 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 text-white" 
                  required 
                />
              </div>
            </div>
            
            {/* Butonlar */}
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowProfileSettings(false)} className="flex-1 p-4 bg-white/5 rounded-2xl font-black text-xs uppercase text-white hover:bg-white/10">İptal</button>
              <button type="button" onClick={updateProfile} disabled={loading || !newUsername.trim() || !newAvatarUrl} className="flex-1 p-4 bg-blue-600 rounded-2xl font-black text-xs uppercase text-white hover:bg-blue-500 disabled:opacity-50">
                {loading ? "..." : "Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RANDOM KART BUTONU */}
      <button 
        onClick={openRandomCard} 
        className="fixed bottom-6 right-6 z-[50] w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl hover:bg-blue-500 transition-all hover:scale-110 active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <path d="M12 17h.01" />
        </svg>
      </button>
    </div>
  );
}
