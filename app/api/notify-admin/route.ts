import { NextRequest, NextResponse } from 'next/server';

const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || "";
const ONESIGNAL_API_KEY = process.env.NEXT_PUBLIC_ONESIGNAL_REST_API_KEY || "";

export async function POST(request: NextRequest) {
  // 1. Değişkenlerin yüklenip yüklenmediğini terminalde kontrol et
  console.log("--- BİLDİRİM SİSTEMİ KONTROLÜ ---");
  console.log("App ID Yüklü mü?:", ONESIGNAL_APP_ID ? "EVET" : "HAYIR");
  console.log("API Key Yüklü mü?:", ONESIGNAL_API_KEY ? "EVET" : "HAYIR");

  try {
    const { userName, cardTitle } = await request.json();

    if (!userName || !cardTitle) {
      return NextResponse.json({ error: "userName ve cardTitle gereklidir" }, { status: 400 });
    }

    const notification = {
      app_id: ONESIGNAL_APP_ID,
      contents: {
        en: `${userName} kullanıcısı "${cardTitle}" kartına tıkladı`,
        tr: `${userName} kullanıcısı "${cardTitle}" kartına tıkladı`
      },
      headings: {
        en: "Kart Tıklama Bildirimi",
        tr: "Kart Tıklama Bildirimi"
      },
      android_sound: "bildirim_sesi",
      ios_sound: "bildirim_sesi.wav",
      priority: 10,
      included_segments: ["All"],
      filters: [
        { field: "tag", key: "is_admin", relation: "=", value: "true" }
      ]
    };

    const response = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${ONESIGNAL_API_KEY}`
      },
      body: JSON.stringify(notification)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("OneSignal API hatası:", errorData);
      return NextResponse.json({ error: "Bildirim gönderilemedi" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Bildirim başarıyla gönderildi" });

  } catch (error) {
    console.error("Bildirim gönderme hatası (try-catch bloğu):", error);
    return NextResponse.json({ error: "Bildirim gönderme hatası" }, { status: 500 });
  }
}