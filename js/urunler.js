// CAGON Kasa — ürün veritabanı
// Yeni ürün eklemek için listeye yeni bir satır ekle.
// img: İmage/ altındaki fotoğraf adı; boş bırakılırsa kasa çizimi gösterilir.
// fiyat: null → "Fiyat İçin Arayın" yazılır.

var KATEGORILER = {
  ev:     "Ev / Rezidans",
  ofis:   "Ofis & Evrak",
  yangin: "Yangın Sertifikalı",
  otel:   "Otel",
  silah:  "Silah Kasası",
  ozel:   "Özel Üretim"
};

var URUNLER = [
  {
    id: "cg-40-home",
    ad: "CG-40 Home",
    kat: "ev",
    img: null,
    fiyat: null,
    kisa: "Elektronik şifreli · Ankrajlı montaj · 40 kg",
    aciklama: "Ev ve rezidans kullanımı için kompakt çelik kasa. Dolap içine veya zemine sabitlenir; elektronik şifre ve yedek anahtarla açılır.",
    teknik: {
      "Dış Ölçü": "40 × 35 × 35 cm",
      "Ağırlık": "40 kg",
      "Kilit": "Elektronik şifre + anahtar",
      "Montaj": "Zemin / duvar ankrajı",
      "Garanti": "10 yıl"
    }
  },
  {
    id: "cg-90-office",
    ad: "CG-90 Office",
    kat: "ofis",
    img: null,
    fiyat: null,
    kisa: "Çift kilit · 3 raf · Evrak bölmesi",
    aciklama: "Ofisler ve işletmeler için geniş hacimli evrak kasası. Çift kilit sistemi, ayarlanabilir raflar ve iç evrak bölmesi ile gelir.",
    teknik: {
      "Dış Ölçü": "90 × 45 × 45 cm",
      "Ağırlık": "85 kg",
      "Kilit": "Çift kilit (şifre + anahtar)",
      "İç Donanım": "3 ayarlanabilir raf + evrak bölmesi",
      "Garanti": "10 yıl"
    }
  },
  {
    id: "cg-120-fire",
    ad: "CG-120 Fire",
    kat: "yangin",
    img: null,
    fiyat: null,
    kisa: "120 dk yangın dayanımı · Grade I",
    aciklama: "1010°C'de 120 dakika test edilmiş yangın dayanımlı kasa. Evrak, dijital medya ve kıymetli eşyalar için Grade I güvenlik sınıfı.",
    teknik: {
      "Yangın Dayanımı": "120 dk / 1010°C",
      "Güvenlik Sınıfı": "EN 1143-1 Grade I",
      "Kilit": "Elektronik + mekanik yedek",
      "Garanti": "10 yıl"
    }
  },
  {
    id: "cg-200-hunter",
    ad: "CG-200 Hunter",
    kat: "silah",
    img: null,
    fiyat: null,
    kisa: "5 uzun silah · Mermi bölmesi · Yasal uyumlu",
    aciklama: "Ruhsatlı silah saklama mevzuatına uygun uzun silah kasası. 5 tüfek kapasitesi, kilitli mermi bölmesi ve yumuşak iç kaplama.",
    teknik: {
      "Kapasite": "5 uzun silah",
      "Ek Bölme": "Kilitli mermi / tabanca bölmesi",
      "İç Kaplama": "Süngerli yumuşak döşeme",
      "Montaj": "Duvar ankrajı",
      "Garanti": "10 yıl"
    }
  },
  {
    id: "cg-otel",
    ad: "CG-25 Hotel",
    kat: "otel",
    img: null,
    fiyat: null,
    kisa: "Laptop sığar · Master kod · Sessiz kapanış",
    aciklama: "Otel odaları için kompakt misafir kasası. 15\" laptop sığar, master kodlu yönetim ve sessiz kapı mekanizması.",
    teknik: {
      "Dış Ölçü": "25 × 35 × 30 cm",
      "Kapasite": "15\" laptop + evrak",
      "Kilit": "Misafir şifresi + master kod",
      "Garanti": "5 yıl"
    }
  },
  {
    id: "cg-bespoke",
    ad: "CG-Bespoke",
    kat: "ozel",
    img: null,
    fiyat: null,
    kisa: "Ölçüye özel · Dolap içi / zemin altı",
    aciklama: "Mekânınıza göre tek üretim: dolap içi, zemin altı, duvar gömme veya mimari entegre kasa. Keşif sonrası projelendirilir.",
    teknik: {
      "Ölçü": "Projeye özel",
      "Montaj": "Gömme / ankraj / mobilya içi",
      "Kilit": "Seçime göre",
      "Süreç": "Keşif → proje → üretim → montaj"
    }
  }
];

// Kasa çizimi (fotoğraf yoksa gösterilir)
function kasaSvg(w, h) {
  return `<svg width="${w||120}" height="${h||150}" viewBox="0 0 120 150">
  <defs>
    <linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e5a66"/><stop offset=".5" stop-color="#2b333b"/><stop offset="1" stop-color="#161b20"/></linearGradient>
    <linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37414b"/><stop offset="1" stop-color="#14181c"/></linearGradient>
    <radialGradient id="pw" cx=".35" cy=".3" r="1"><stop offset="0" stop-color="#eef3f7"/><stop offset=".45" stop-color="#9aa5ae"/><stop offset="1" stop-color="#454f58"/></radialGradient>
    <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d089"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#8a6c2f"/></linearGradient>
  </defs>
  <ellipse cx="60" cy="144" rx="46" ry="5" fill="#000" opacity=".55"/>
  <rect x="9" y="4" width="102" height="138" rx="6" fill="url(#pb)" stroke="#5a6672" stroke-width="1.5"/>
  <rect x="9" y="4" width="102" height="10" rx="5" fill="rgba(255,255,255,.07)"/>
  <rect x="18" y="14" width="84" height="118" rx="4" fill="url(#pd)" stroke="#3a4249"/>
  <rect x="22" y="18" width="76" height="110" rx="3" fill="none" stroke="rgba(255,255,255,.08)"/>
  <circle cx="60" cy="60" r="21" fill="#0b0d0f" stroke="url(#pw)" stroke-width="3"/>
  <circle cx="60" cy="60" r="14" fill="none" stroke="#4a545e" stroke-width="1.5" stroke-dasharray="3 4"/>
  <g stroke="#d5dce2" stroke-width="3" stroke-linecap="round"><line x1="60" y1="60" x2="60" y2="43"/><line x1="60" y1="60" x2="75" y2="69"/><line x1="60" y1="60" x2="45" y2="69"/></g>
  <circle cx="60" cy="60" r="5.5" fill="url(#pg)"/>
  <circle cx="58.5" cy="58.5" r="1.6" fill="rgba(255,255,255,.5)"/>
  <rect x="88" y="50" width="9" height="6" rx="2" fill="url(#pw)"/>
  <rect x="88" y="64" width="9" height="6" rx="2" fill="url(#pw)"/>
  <rect x="45" y="96" width="30" height="19" rx="3" fill="#0b0e10" stroke="#3a4249"/>
  <g fill="#e3c878"><circle cx="51" cy="102" r="1.4"/><circle cx="60" cy="102" r="1.4"/><circle cx="69" cy="102" r="1.4"/><circle cx="51" cy="109" r="1.4"/><circle cx="60" cy="109" r="1.4"/><circle cx="69" cy="109" r="1.4"/></g>
  <g fill="url(#pg)"><circle cx="15" cy="10" r="2.4"/><circle cx="105" cy="10" r="2.4"/><circle cx="15" cy="136" r="2.4"/><circle cx="105" cy="136" r="2.4"/></g>
  <rect x="9" y="4" width="102" height="138" rx="6" fill="none" stroke="url(#pg)" stroke-width="1" opacity=".45"/>
</svg>`;
}

function urunImg(u, w, h) {
  return u.img ? `<img src="${u.img.startsWith('http') ? u.img : 'İmage/' + u.img}" alt="${u.ad}">` : kasaSvg(w, h);
}
function urunFiyat(u) {
  return u.fiyat ? "₺" + u.fiyat.toLocaleString("tr-TR") : "Fiyat İçin Arayın";
}
function urunKarti(u) {
  return `<div class="prod">
    <div class="ph">${urunImg(u)}</div>
    <span class="cat">${KATEGORILER[u.kat] || u.kat}</span>
    <h3>${u.ad}</h3>
    <p class="specs">${u.kisa}</p>
    <div class="price">${urunFiyat(u)}</div>
    <a href="urun.html?id=${u.id}">İncele</a>
  </div>`;
}
