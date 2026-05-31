"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        alert("Hata: " + error.message);
      } else {
        alert("Kayıt başarılı! E-posta kutuna gelen onay linkine tıkla.");
      }
    } catch (error) {
      console.error("Kayıt hatası:", error);
      alert("Kayıt sırasında beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message === "Email not confirmed") {
          alert("E-posta adresin henüz doğrulanmamış. Lütfen gelen kutunu kontrol et.");
        } else {
          alert("Hata: " + error.message);
        }
      } else {
        // Giriş başarılıysa ana sayfaya yönlendir
        router.push("/");
        router.refresh(); 
      }
    } catch (error) {
      console.error("Giriş hatası:", error);
      alert("Giriş sırasında beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px', margin: 'auto', fontFamily: 'sans-serif' }}>
      <h2 style={{ textAlign: 'center' }}>Giriş Yap</h2>
      
      <input 
        type="email" 
        placeholder="E-posta" 
        value={email}
        onChange={(e) => setEmail(e.target.value)} 
        style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
      />
      <input 
        type="password" 
        placeholder="Şifre" 
        value={password}
        onChange={(e) => setPassword(e.target.value)} 
        style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
      />
      
      <button 
        onClick={handleLogin} 
        disabled={loading}
        style={{ padding: '12px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
      >
        {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
      </button>
      
      <button 
        onClick={handleSignUp} 
        disabled={loading}
        style={{ padding: '12px', backgroundColor: '#333', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
      >
        {loading ? "Kaydediliyor..." : "Hesabın yok mu? Kayıt Ol"}
      </button>
    </div>
  );
}