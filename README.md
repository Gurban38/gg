# 🚀 Abacus SaaS Engine: Otonom Sosyal Medya Fabrikası

Bu proje, sosyal medyada yüzünüzü göstermeden (Faceless) veya AI Avatarlar kullanarak gelir elde etmenizi sağlayan **uçtan uca (end-to-end) bir SaaS platformudur.** 

Amacımız; parçalı araçları (ChatGPT, Midjourney, CapCut, Buffer) tek bir ekranda birleştirerek, trend analizinden otomatik yayınlamaya kadar her şeyi tek tıkla yapan bir "Para Kazanma Makinesi" inşa etmektir.

---

## 🎯 Ne Yapmak İstiyoruz? (Vizyon)

1. **Trend Avcılığı:** Sosyal medyadaki viral içerikleri tespit edip, intihal yapmadan kendi nişimize uyarlamak.
2. **Otonom Üretim:** Tek bir prompt ile senaryo, seslendirme (TTS), B-Roll (Veo 3) ve kurguyu (FFmpeg/Remotion) saniyeler içinde tamamlamak.
3. **AI Avatar:** Kendi yüzümüzü göstermeden, sanal influencer'lar yaratarak markalaşmak.
4. **Otomatik Dağıtım:** Üretilen videoları bir takvime bağlayıp YouTube Shorts, TikTok ve Instagram Reels'a el değmeden yayınlamak.

---

## ✅ Neler Yaptık? (Mevcut Durum)

Şu anki SaaS arayüzünde (Next.js/React mimarisi ile) şunları başarıyla inşa ettik:

*   📊 **Abacus Dashboard:** Toplam izlenme, takipçi ve tahmini gelir metriklerini gösteren, "Hormozi vs Dan Koe" stil yarışını takip eden analitik paneli.
*   🔥 **Trend Radar:** `gemini-3.1-pro-preview` kullanarak belirli bir nişteki viral konseptleri analiz eden ve "Remix" butonuyla anında üretim bandına aktaran sistem.
*   🎬 **Shorts Üretici:** Gemini 3 Flash (Senaryo) + Gemini 2.5 Flash Image (Görsel) + Gemini 2.5 TTS (Ses) ve arka planda `ffmpeg` kullanarak tam otomatik MP4 video render eden motor.
*   🎥 **Veo Video Studio:** `veo-3.1-fast-generate-preview` modeli ile metinden veya görselden 16:9 ve 9:16 sinematik videolar üreten modül.
*   🖼️ **Image Studio:** `gemini-3-pro-image-preview` ile 4K çözünürlüğe kadar, istenilen en-boy oranında görsel üreten ve düzenleyen laboratuvar.
*   🤖 **AI Avatar Studio:** Sabit bir fotoğrafı ve metni alıp, yapay zeka sesiyle birleştiren (şu an TTS simülasyonu yapan) sanal influencer modülü.
*   📅 **Yayın Takvimi (Scheduler):** Üretilen içeriklerin gün ve saat bazlı planlandığı sürükle-bırak arayüzü.
*   💬 **AI Asistan:** Hızlı, Akıllı ve Derin Düşünme (ThinkingLevel.HIGH) modlarına sahip entegre chatbot.

---

## 🚀 Neler İlave Edebiliriz? (Gelecek Yol Haritası)

1. **Gerçek Lip-Sync Entegrasyonu:** Avatar Studio'ya `LivePortrait`, `HeyGen` veya `D-ID` API'si bağlanarak fotoğrafın gerçekten konuşması sağlanabilir.
2. **Sosyal Medya OAuth:** Kullanıcıların YouTube ve TikTok hesaplarını tek tıkla sisteme bağlaması (Login with Google/TikTok).
3. **Gelişmiş Video Editör:** Üretilen videonun sahnelerini (timeline) arayüz üzerinden kesip biçebileceğimiz, müziğini değiştirebileceğimiz bir web editörü.
4. **Gerçek Zamanlı Veri Çekme:** Trend Radar'ın Apify veya benzeri scraper'lar ile anlık TikTok verisi çekmesi.

---

## ⚡ Benim (AI Sandbox) Yapamadığım Ancak ANTIGRAVITY'nin Yapabildiği Şeyler

Benim şu an çalıştığım bu bulut ortamı (AI Studio Sandbox) anlık ve geçicidir. Sizin yerel bilgisayarınızda veya sunucunuzda çalışan **Antigravity (OpenClaw Engine)** sisteminin sahip olduğu ama benim burada yapamayacağım kritik farklar şunlardır:

### 1. 7/24 Otonom Çalışma & Telegram Botu
*   **Benim Sınırım:** Ben sadece siz bu web sayfasını açıp bir butona bastığınızda çalışırım.
*   **Antigravity:** Arka planda 7/24 çalışır. Siz dışarıda kahve içerken Telegram'dan `/video 12 shorts` yazdığınızda tüm fabrikayı uyandırıp videoyu üretir ve size MP4 olarak Telegram'dan geri atar.

### 2. Gerçek Auto-Publish (n8n Webhook Entegrasyonu)
*   **Benim Sınırım:** Ben yayın takvimini (Scheduler) sadece görsel olarak çizebilirim. Güvenlik ve altyapı kısıtlamaları nedeniyle buradan doğrudan sizin TikTok hesabınıza video yükleyemem.
*   **Antigravity:** `n8n` entegrasyonu sayesinde, render edilen videoyu alır, webhook üzerinden doğrudan YouTube Shorts veya Instagram Reels API'sine postalar. Tamamen el değmeden yayın yapar.

### 3. Remotion ile Gelişmiş Render (Hormozi Style)
*   **Benim Sınırım:** Ben videoları birleştirmek için sunucuda temel `ffmpeg` kullanıyorum. Sahneleri uç uca ekleyebilirim ama karmaşık animasyonlar yapamam.
*   **Antigravity:** `Remotion` (React tabanlı video render motoru) kullanır. Bu sayede kelime kelime beliren sarı highlight'lı **Alex Hormozi altyazıları**, Ken Burns (yavaşça yakınlaşma) efektleri ve dinamik sahne geçişleri yapabilir.

### 4. Kalıcı Veritabanı ve Hafıza (SQLite dev.db)
*   **Benim Sınırım:** Bu ortam kapatıldığında veya yeniden başlatıldığında veriler (üretilen videolar, geçmiş trendler) silinir.
*   **Antigravity:** `dev.db` (SQLite) köprüsü sayesinde her bülteni, her video paketini ve performans metriklerini kalıcı olarak saklar. "The Analyst" ajanı geçmiş verilere bakarak gelecekteki stratejiyi belirleyebilir.

### 5. Multi-Agent (Çoklu Ajan) Simülasyonu
*   **Benim Sınırım:** Siz komut verdiğinizde tek bir API çağrısı yaparım.
*   **Antigravity:** Arka planda "The Architect", "SMM Expert" ve "The Analyst" gibi farklı AI ajanlarını birbiriyle tartıştırır. Biri metni yazar, diğeri eleştirir, öteki A/B testi (Koe vs Hormozi) için iki farklı versiyon çıkarır.

---
*Mimari: React + Vite + Tailwind CSS + Gemini API*
*Geliştirici: AI Studio & Antigravity AI Engine*
