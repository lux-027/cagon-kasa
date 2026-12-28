// Canlı veri yükleyici — admin panelinden gelen ürün/kategori verisini çeker.
// Başarısız olursa (örn. lokal) urunler.js içindeki gömülü liste kullanılır.
fetch('/api/data').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
  if (d && d.categories && d.products) {
    KATEGORILER = d.categories;
    URUNLER = d.products.map(p => ({
      id: p.id, ad: p.ad, kat: p.kat,
      img: p.kapak || (p.imgs && p.imgs[0]) || null,
      imgs: p.imgs || [],
      fiyat: p.fiyat, kisa: p.kisa, aciklama: p.aciklama, teknik: p.teknik
    }));
  }
  document.dispatchEvent(new Event('veri:ready'));
}).catch(() => document.dispatchEvent(new Event('veri:ready')));
