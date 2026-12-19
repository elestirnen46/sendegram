"use client";

import { useEffect, useState } from "react";

const stories = [
  { name: "Hikâyen", initials: "S", color: "story-own" },
  { name: "Elif", initials: "E", color: "story-one" },
  { name: "Mert", initials: "M", color: "story-two" },
  { name: "Zeynep", initials: "Z", color: "story-three" },
  { name: "Can", initials: "C", color: "story-four" },
];

const posts = [
  {
    name: "Elif Yılmaz",
    username: "@elifyilmaz",
    initials: "E",
    time: "12 dakika önce",
    text: "Yeni başlangıçlar, güzel dostluklar ve paylaşacak çok şey var! 🌿",
    image: "post-one",
    likes: "24",
    comments: "6",
  },
  {
    name: "Mert Demir",
    username: "@mertdemir",
    initials: "M",
    time: "35 dakika önce",
    text: "Bugün kendime biraz zaman ayırdım. Bazen küçük molalar çok iyi geliyor. ☀️",
    image: "post-two",
    likes: "18",
    comments: "3",
  },
];

export default function Home() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    username: string;
    email: string;
    display_name: string;
  } | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();
        setCurrentUser(data.user);
      } catch (error) {
        console.error("Kullanıcı bilgisi alınamadı:", error);
      }
    }

    loadUser();
  }, []);

  const displayName = currentUser?.display_name || "SENDEGRAM Üyesi";
  const displayUsername = currentUser
    ? `@${currentUser.username}`
    : "@sendegram";
  const userInitial = displayName.trim().charAt(0).toUpperCase() || "S";

  const [newPost, setNewPost] = useState("");
  const [userPosts, setUserPosts] = useState<typeof posts>([]);

  return (
    <main className="min-h-screen bg-white text-[#26352f]">
      <header className="topbar">
        <a href="#" className="brand">
          <span className="brand-mark">S</span>
          <span>SENDE<span className="brand-light">GRAM</span></span>
        </a>

        <div className="search-box">
          <span>⌕</span>
          <input placeholder="SENDEGRAM'da ara..." />
        </div>

        <div className="top-actions">
          <button aria-label="Bildirimler" className="icon-button">♡</button>
          <button aria-label="Mesajlar" className="icon-button">✉</button>
          <div className="mini-avatar">{userInitial}</div>
        </div>
      </header>

      <div className="page-layout">
        <aside className="left-sidebar">
          <div className="profile-card">
            <div className="profile-cover" />
            <div className="profile-avatar">{userInitial}</div>
            <h3>{displayName}</h3>
            <p>{displayUsername}</p>

            <div className="profile-stats">
              <div><strong>0</strong><span>Gönderi</span></div>
              <div><strong>0</strong><span>Takipçi</span></div>
              <div><strong>0</strong><span>Takip</span></div>
            </div>
          </div>

          <nav className="side-menu">
            <a className="menu-active" href="#">⌂ Ana Sayfa</a>
            <a href="#">⌕ Keşfet</a>
            <a href="#">◎ Arkadaşlar</a>
            <a href="#">✉ Mesajlar</a>
            <a href="#">♡ Bildirimler</a>
            <a href="#">▤ Gruplar</a>
            <a href="#">⚙ Ayarlar</a>
          </nav>

          <div className="sidebar-note">
            <strong>Sen de paylaş, sen de bağlan!</strong>
            <p>Daha sosyal, daha bağlı bir dünya.</p>
          </div>
        </aside>

        <section className="feed">
          <div className="welcome">
            <div>
              <span className="eyebrow">SOSYAL DÜNYANA HOŞ GELDİN</span>
              <h1>Merhaba! 👋</h1>
              <p>Bugün neler paylaşmak istersin?</p>
            </div>
            <span className="welcome-leaf">✳</span>
          </div>

          <div className="stories-card">
            <div className="section-heading">
              <h2>Hikâyeler</h2>
              <span>Hepsini gör →</span>
            </div>

            <div className="stories-list">
              {stories.map((story) => (
                <button className="story" key={story.name}>
                  <span className={`story-ring ${story.color}`}>
                    <span>{story.initials}</span>
                  </span>
                  <span>{story.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="composer">
            <div className="composer-top">
              <div className="mini-avatar">{userInitial}</div>
              <textarea
  className="composer-input"
  placeholder="Aklından neler geçiyor?"
  value={newPost}
  onChange={(e) => setNewPost(e.target.value)}
/>
            </div>

            <div className="composer-bottom">
              <button>▧ Fotoğraf</button>
              <button>▷ Video</button>
              <button>☺ His / Durum</button>
              <button
  className="share-button"
  onClick={() => {
    if (!newPost.trim()) return;

    const post = {
      name: displayName,
      username: displayUsername,
      initials: userInitial,
      time: "Şimdi",
      text: newPost.trim(),
      image: "post-one",
      likes: "0",
      comments: "0",
    };

    setUserPosts((current) => [post, ...current]);
    setNewPost("");
  }}
>
  Paylaş
</button>
            </div>
          </div>

          <div className="section-heading posts-heading">
            <h2>Senin için</h2>
            <span>En yeni gönderiler</span>
          </div>

          {[...userPosts, ...posts].map((post) => (
            <article className="post-card" key={post.username}>
              <div className="post-header">
                <div className="mini-avatar">{post.initials}</div>

                <div className="post-user">
                  <strong>{post.name}</strong>
                  <span>{post.username} · {post.time}</span>
                </div>

                <button className="more-button" aria-label="Diğer seçenekler">
                  ···
                </button>
              </div>

              <p className="post-text">{post.text}</p>

              <div className={`post-visual ${post.image}`}>
                <span>
                  {post.image === "post-one"
                    ? "Güzel günlere 🌿"
                    : "Kendine zaman ayır ☀️"}
                </span>
              </div>

              <div className="post-counts">
                <span>♡ {post.likes} beğeni</span>
                <span>{post.comments} yorum</span>
              </div>

              <div className="post-actions">
                <button>♡ Beğen</button>
                <button>▢ Yorum yap</button>
                <button>↗ Paylaş</button>
              </div>
            </article>
          ))}
        </section>

        <aside className="right-sidebar">
          <div className="suggestions-card">
            <div className="section-heading">
              <h2>Tanıyor olabilirsin</h2>
              <span>Hepsi</span>
            </div>

            {[
              ["A", "Ayşe Kaya", "@aysekaya"],
              ["B", "Burak Yıldız", "@burakyildiz"],
              ["D", "Deniz Arslan", "@denizarslan"],
            ].map(([initial, name, username]) => (
              <div className="suggestion" key={username}>
                <div className="mini-avatar">{initial}</div>

                <div className="suggestion-user">
                  <strong>{name}</strong>
                  <span>{username}</span>
                </div>

                <button className="follow-button">+</button>
              </div>
            ))}
          </div>

          <div className="community-card">
            <span className="community-icon">✳</span>
            <h3>Birlikte daha güzel!</h3>
            <p>
              Paylaş, keşfet ve yeni insanlarla tanış.
              SENDEGRAM'da yerini al.
            </p>
          </div>

          <footer className="footer-links">
            Hakkımızda · Gizlilik · Kullanım Koşulları
            <p>© 2026 SENDEGRAM</p>
          </footer>
        </aside>
      </div>
    </main>
  );
}