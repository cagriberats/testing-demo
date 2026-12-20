// Ürün çizimleri (ürün id'sine göre).
const svg = (icerik) => `<svg viewBox="0 0 120 100" aria-hidden="true">${icerik}</svg>`;

export const cizimler = {
  // Defter
  1: svg(`<g transform="rotate(-6 60 50)"><rect x="34" y="14" width="56" height="72" rx="5" fill="#1b2a6b"/><rect x="34" y="14" width="11" height="72" rx="4" fill="#0f1a4a"/><rect x="54" y="27" width="27" height="17" rx="2" fill="#fff"/><path d="M58 33h19M58 38h12" stroke="#8b96c9" stroke-width="2"/><path d="M77 14v29l-4-4-4 4V14z" fill="#e5484d" transform="translate(7 43)"/></g>`),
  // Kalem
  2: svg(`<g transform="rotate(38 60 50)"><rect x="18" y="43" width="11" height="14" rx="3" fill="#f08a8d"/><rect x="28" y="43" width="7" height="14" fill="#b9c2cf"/><rect x="35" y="43" width="47" height="14" fill="#f5b800"/><rect x="35" y="47.500" width="47" height="5" fill="#ffd75e"/><path d="M82 43l20 7-20 7z" fill="#f3d9b1"/><path d="M95 47.500l7 2.500-7 2.500z" fill="#1d2333"/></g>`),
  // Sırt Çantası
  3: svg(`<path d="M49 22c0-14 22-14 22 0" fill="none" stroke="#8f2430" stroke-width="5"/><rect x="31" y="18" width="58" height="70" rx="20" fill="#e5484d"/><path d="M31 48h58" stroke="#b8323a" stroke-width="3"/><rect x="40" y="55" width="40" height="26" rx="7" fill="#c93b42"/><path d="M47 62h26" stroke="#ffcf33" stroke-width="3" stroke-linecap="round"/><rect x="55" y="30" width="10" height="10" rx="3" fill="#ffcf33"/>`),
  // Silgi
  4: svg(`<g transform="rotate(-14 60 50)"><rect x="27" y="34" width="66" height="32" rx="7" fill="#fff"/><path d="M50 34h36a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H50z" fill="#2f6fdb"/><path d="M62 45h20M62 54h13" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><circle cx="27" cy="82" r="2.500" fill="#7c8799"/><circle cx="36" cy="86" r="1.800" fill="#7c8799"/>`),
  // Cetvel
  5: svg(`<g transform="rotate(-20 60 50)"><rect x="12" y="37" width="96" height="26" rx="4" fill="#12936a"/><path d="M20 37v11M28 37v7M36 37v7M44 37v11M52 37v7M60 37v7M68 37v11M76 37v7M84 37v7M92 37v11M100 37v7" stroke="#fff" stroke-width="2"/></g>`),
  // Not Kağıdı
  6: svg(`<rect x="38" y="24" width="52" height="52" rx="2" fill="#f08a8d" transform="rotate(9 64 50)"/><path d="M32 22h54v40L72 76H32z" fill="#ffd75e"/><path d="M86 62H72v14z" fill="#e0ac14"/><path d="M41 36h34M41 45h34M41 54h20" stroke="#8a6a00" stroke-width="3" stroke-linecap="round"/>`),
};
