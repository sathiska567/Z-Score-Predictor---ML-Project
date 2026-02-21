import { C } from "../constants/colors";

export default function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
      body{background:${C.bg};font-family:'Plus Jakarta Sans',sans-serif;color:${C.text}}
      select option{background:${C.surface};color:${C.text}}
      @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      @keyframes spin{to{transform:rotate(360deg)}}
      .fade-up{animation:fadeUp .45s ease forwards}
      select:focus,input:focus{outline:none;border-color:${C.accent}!important}
    `}</style>
  );
}