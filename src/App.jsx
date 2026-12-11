#import { useState, useEffect, useMemo, useRef } from "react";
import * as XLSX from "xlsx";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend, ReferenceLine, PieChart, Pie, ComposedChart, Line, Brush } from "recharts";
import { TrendingUp, ShoppingCart, BarChart2, DollarSign, AlertTriangle, Package, CheckCircle, Clock, XCircle, Plus, Save, Trash2, ChevronDown, ChevronUp, Edit2, Sun, Moon, Archive, ArrowUpRight, ArrowDownRight, Minus, Calendar, Download, Home as HomeIcon, Maximize2, X, Menu, LogOut, UserPlus, Shield, User, Eye, EyeOff, Lock, Users as UsersIcon } from "lucide-react";

// ─── CSS Global ───────────────────────────────────────────────
function useGlobalCSS() {
  useEffect(() => {
    if (document.getElementById("dg-css")) return;
    const el = document.createElement("style");
    el.id = "dg-css";
    el.textContent = `
      @keyframes shimmer {
        0%   { background-position: -400% 0 }
        100% { background-position:  400% 0 }
      }
      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(10px) }
        to   { opacity: 1; transform: translateY(0) }
      }
      @keyframes toastIn {
        from { opacity: 0; transform: translateY(12px) scale(.95) }
        to   { opacity: 1; transform: translateY(0) scale(1) }
      }
      @keyframes toastOut {
        from { opacity: 1; transform: translateY(0) scale(1) }
        to   { opacity: 0; transform: translateY(8px) scale(.95) }
      }
      @keyframes emptyPulse {
        0%,100% { transform: scale(1); opacity: .85 }
        50%     { transform: scale(1.05); opacity: 1 }
      }
      @keyframes glowPulse {
        0%,100% { box-shadow: 0 0 0 0 var(--glow, transparent); }
        50%     { box-shadow: 0 0 18px 1px var(--glow, transparent); }
      }
      @keyframes iconPop {
        0%   { transform: scale(.55); opacity: .3; }
        60%  { transform: scale(1.18); }
        100% { transform: scale(1); opacity: 1; }
      }
      .dg-glow {
        animation: glowPulse 2.8s ease-in-out infinite;
      }
      .dg-icon-pop {
        animation: iconPop .45s cubic-bezier(.34,1.56,.64,1);
      }
      .dg-lift {
        transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
        cursor: default;
      }
      .dg-lift:hover {
        transform: translateY(-4px) scale(1.012);
        box-shadow: 0 14px 32px rgba(0,0,0,.26);
      }
      .dg-toast {
        animation: toastIn .25s ease;
      }
      .dg-toast.dg-toast-leaving {
        animation: toastOut .2s ease forwards;
      }
      .dg-empty-icon {
        animation: emptyPulse 2.6s ease-in-out infinite;
      }
      .dg-page { animation: fadeUp .28s ease; }
      .dg-btn  { transition: opacity .15s, transform .12s; }
      .dg-btn:active { transform: scale(.96); }

      /* ── Responsive grids ─────────────────────────────── */
      .dg-grid-2 { grid-template-columns: repeat(2,1fr); }
      .dg-grid-3 { grid-template-columns: repeat(3,1fr); }
      .dg-grid-4 { grid-template-columns: repeat(4,1fr); }
      .dg-grid-5 { grid-template-columns: repeat(5,1fr); }
      .dg-grid-6 { grid-template-columns: repeat(6,1fr); }

      /* ── Sidebar / hamburger (mobile) ─────────────────── */
      .dg-hamburger { display: none; }
      .dg-overlay   { display: none; }

      @media (max-width: 1024px) {
        .dg-grid-4, .dg-grid-5, .dg-grid-6 { grid-template-columns: repeat(3,1fr); }
      }
      @media (max-width: 768px) {
        .dg-grid-3, .dg-grid-4, .dg-grid-5, .dg-grid-6 { grid-template-columns: repeat(2,1fr); }
        .dg-hamburger { display: flex !important; }
        .dg-sidebar {
          position: fixed; left: 0; top: 0; height: 100vh; z-index: 200;
          transform: translateX(-100%);
          transition: transform .22s ease;
        }
        .dg-sidebar.dg-sidebar-open { transform: translateX(0); box-shadow: 0 0 32px rgba(0,0,0,.4); }
        .dg-main { margin-left: 0 !important; }
        .dg-overlay.dg-overlay-open {
          display: block; position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 150;
        }
        .dg-topbar-label { display: none; }
        .dg-present { padding: 16px !important; }
      }
      @media (max-width: 520px) {
        .dg-grid-2, .dg-grid-3, .dg-grid-4, .dg-grid-5, .dg-grid-6 { grid-template-columns: repeat(1,1fr); }
      }

      @media print {
        .no-print { display: none !important; }
        .dg-sidebar   { display: none !important; }
        .dg-topbar    { display: none !important; }
        .dg-overlay   { display: none !important; }
        .dg-main      { margin-left: 0 !important; }
        .dg-page      { padding: 0 !important; }
        body, html    { background: #fff !important; }
        button        { display: none !important; }
        @page { margin: 12mm; size: A4 landscape; }
      }
    `;
    document.head.appendChild(el);
  }, []);
}

// ─── Skeleton ─────────────────────────────────────────────────
function Skelet({ w = "100%", h = 18, r = 6, T }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: r, flexShrink: 0,
      background: `linear-gradient(90deg, ${T.border} 25%, ${T.card2} 50%, ${T.border} 75%)`,
      backgroundSize: "400% 100%",
      animation: "shimmer 1.6s infinite",
    }} />
  );
}

function SkeletonCard({ T }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <Skelet w={110} h={11} r={4} T={T} />
        <Skelet w={32} h={32} r={8} T={T} />
      </div>
      <Skelet w="70%" h={26} r={6} T={T} />
      <div style={{ marginTop: 10 }}><Skelet w="50%" h={10} r={4} T={T} /></div>
      <div style={{ marginTop: 14 }}><Skelet w="100%" h={5} r={3} T={T} /></div>
    </div>
  );
}

function SkeletonChart({ T }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <Skelet w={160} h={14} r={4} T={T} />
        <div style={{ display: "flex", gap: 8 }}>
          {[80, 80, 80, 100, 110].map((w, i) => <Skelet key={i} w={w} h={28} r={20} T={T} />)}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 160 }}>
        {[60, 90, 50, 120, 80, 140, 70, 110, 55, 130].map((h, i) => (
          <div key={i} style={{ flex: 1, borderRadius: "4px 4px 0 0", overflow: "hidden" }}>
            <Skelet w="100%" h={h} r={4} T={T} />
          </div>
        ))}
      </div>
    </div>
  );
}

const THEMES = {
  dark:  { bg:"#0f172a", card:"#1e293b", card2:"#162032", border:"#334155", text:"#f1f5f9", sub:"#94a3b8", muted:"#64748b", faint:"#475569", inputBg:"#0f172a" },
  light: { bg:"#f1f5f9", card:"#ffffff",  card2:"#f8fafc",  border:"#e2e8f0", text:"#0f172a", sub:"#475569", muted:"#64748b", faint:"#94a3b8", inputBg:"#f8fafc" },
};

const MATERIAIS = ["Tubo","Barra","Vergalhão","Arame","Chapa","Laminado","Conexão","Diversos"];

// ── Calculadora de Pesos: densidades de referência (g/cm³) e geometrias ──
// ── Conversor de Unidades: fatores em relação à unidade-base de cada categoria ──
const CONVERSAO_CATEGORIAS = {
  peso: {label:"Peso", emoji:"⚖️", unidades:[
    {key:"g",  label:"Grama (g)",         factor:0.001},
    {key:"kg", label:"Quilograma (kg)",   factor:1},
    {key:"ton",label:"Tonelada (t)",      factor:1000},
    {key:"lb", label:"Libra (lb)",        factor:0.45359237},
  ]},
  comprimento: {label:"Comprimento", emoji:"📏", unidades:[
    {key:"mm", label:"Milímetro (mm)",    factor:1},
    {key:"cm", label:"Centímetro (cm)",   factor:10},
    {key:"m",  label:"Metro (m)",         factor:1000},
    {key:"pol",label:"Polegada (\")",      factor:25.4},
    {key:"pe", label:"Pé (ft)",           factor:304.8},
  ]},
};
const fmtConv=(n)=>{
  if(n==null||isNaN(n))return "";
  const opts=Math.abs(n)>=1000?{maximumFractionDigits:2}:{maximumFractionDigits:6};
  return new Intl.NumberFormat("pt-BR",opts).format(n);
};

// ── Conversor de Dureza ──
// Grupo "exato" (kgf/mm², HB, HV, MPa): matematicamente equivalentes/proporcionais, válido pra qualquer material.
// Grupo "Rockwell" (HRC, HRB, HR30T): tabela de referência ASTM E140 para aço-carbono/liga — aproximado, não linear,
// e não necessariamente preciso para cobre, latão, alumínio ou bronze (ligas não-ferrosas divergem da curva do aço).
const DUREZA_ACO_TABLE = [
  {hb:739,hv:832,hrc:65, hrb:null},
  {hb:654,hv:697,hrc:60, hrb:null},
  {hb:560,hv:595,hrc:55, hrb:null},
  {hb:481,hv:513,hrc:50, hrb:null},
  {hb:421,hv:446,hrc:45, hrb:null},
  {hb:371,hv:392,hrc:40, hrb:null},
  {hb:327,hv:345,hrc:35, hrb:null},
  {hb:286,hv:301,hrc:30, hrb:null},
  {hb:253,hv:266,hrc:25, hrb:100},
  {hb:226,hv:238,hrc:20, hrb:96},
  {hb:197,hv:207,hrc:null,hrb:90},
  {hb:150,hv:157,hrc:null,hrb:80},
  {hb:126,hv:132,hrc:null,hrb:70},
  {hb:106,hv:111,hrc:null,hrb:60},
];
// HRB ↔ HR30T (aço): equação ASTM E140 Apêndice X2 — HRB = -24,2568 + 1,49484 × HR30T
const hrbToHr30t=(hrb)=>hrb==null?null:(hrb+24.2568)/1.49484;
const hr30tToHrb=(t)=>t==null?null:1.49484*t-24.2568;
// Interpolação linear entre os pontos mais próximos da tabela (sem extrapolar além do intervalo coberto)
const interpDureza=(rows,xKey,yKey,xVal)=>{
  const pts=rows.map(r=>({x:r[xKey],y:r[yKey]})).filter(p=>p.x!=null&&p.y!=null).sort((a,b)=>a.x-b.x);
  if(pts.length===0||xVal==null)return null;
  if(xVal<=pts[0].x)return pts[0].y;
  if(xVal>=pts[pts.length-1].x)return pts[pts.length-1].y;
  for(let i=0;i<pts.length-1;i++){
    if(xVal>=pts[i].x&&xVal<=pts[i+1].x){
      const t=(xVal-pts[i].x)/(pts[i+1].x-pts[i].x);
      return pts[i].y+t*(pts[i+1].y-pts[i].y);
    }
  }
  return null;
};
const fmtDureza=(n)=>n==null?"":new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1}).format(n);
// Padrão do projeto: toda medida em mm exibida com exatamente 2 casas decimais (ex: 6,00mm · 12,70mm)
const fmtMM=(n)=>n==null?"—":new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+"mm";

// ── Cálculo de Matéria-Prima: ligas de fundição cadastradas pelo usuário (composição + perda de fusão) ──
// Composições fornecidas pelo próprio Caique — específicas do processo da usina, não são norma pública.
// ── Trefilação de Tubos: dados de equipamento (bancadas) e fórmulas da planilha CÁLCULOS.xlsx (aba CÁLCULO TUBOS) ──
// Capacidade máxima de comprimento (mm) de entrada e saída de cada bancada de trefila.
const TREFILAS_BANCADA = [
  {id:"TRF01",innMax:7100,outMax:11500},{id:"TRF02",innMax:7500,outMax:11500},
  {id:"TRF03",innMax:8200,outMax:12000},{id:"TRF04",innMax:8200,outMax:12000},
  {id:"TRF05",innMax:8200,outMax:11000},{id:"TRF06",innMax:6000,outMax:11000},
  {id:"TRF07",innMax:6530,outMax:9500}, {id:"TRF08",innMax:6530,outMax:9500},
  {id:"TRF09",innMax:6400,outMax:10600},{id:"TRF10",innMax:6400,outMax:10600},
  {id:"TRF14",innMax:6150,outMax:8550}, {id:"TRF15",innMax:6150,outMax:8550},
  {id:"TRF16",innMax:6150,outMax:8550}, {id:"TRF17",innMax:6150,outMax:8550},
  {id:"TRF19",innMax:8500,outMax:12300},{id:"TRF20",innMax:7000,outMax:10500},
  {id:"TRF23",innMax:8300,outMax:9100}, {id:"TRF24",innMax:9700,outMax:10800},
];
// Área da seção de tubo de parede fina, mm² — mesma aproximação da planilha: (Ø − parede) × parede × π
const areaSecaoTubo=(od,e)=>(od-e)*e*Math.PI;
// Comprimento máximo (mm) que passa no tanque de decapagem/recozimento — acima disso, corta ao meio (÷2 − 150mm de ponta)
const TREFILA_LIMITE_CORTE=7000;
const TREFILA_PERDA_CORTE=150;

const MATERIA_PRIMA_SEED = [
  {id:"c272",nome:"Latão C272",perda:3,componentes:[{elemento:"Cobre",percentual:63},{elemento:"Zinco",percentual:37}]},
  {id:"c360",nome:"Latão C360",perda:3,componentes:[{elemento:"Cobre",percentual:62},{elemento:"Zinco",percentual:35},{elemento:"Chumbo",percentual:3}]},
];

const LIGA_DENSIDADES = {
  "Cobre":        8.96,
  "Latão":        8.50,
  "Alumínio":     2.70,
  "Aço Inox":     7.90,
  "Aço Carbono":  7.85,
  "Bronze":       8.80,
};

// ── Tabela de Ligas — composição química de referência ──
// Fontes: Copper Development Association (UNS/CDA), Aluminum Association, SAE/AISI.
// Seleção curada das ligas comerciais mais usadas por família — não é uma lista exaustiva de normas.
const TABELA_LIGAS = {
  cobre: {
    label:"Cobre", emoji:"🟠", cor:"#c2703d",
    ligas:[
      {designacao:"UNS C11000 (ETP)", nome:"Cobre Eletrolítico Tenaz", composicao:"Cu ≥ 99,90%", densidade:8.94, aplicacoes:"Condutores elétricos, barramentos, cabos", fusao:"1065–1085 °C", tratamento:"Recozimento: 375–650 °C"},
      {designacao:"UNS C10100 (OFE)", nome:"Cobre Isento de Oxigênio", composicao:"Cu ≥ 99,99%", densidade:8.94, aplicacoes:"Eletrônica de precisão, semicondutores, vácuo", fusao:"1083–1085 °C", tratamento:"Recozimento: 375–650 °C"},
      {designacao:"UNS C12200 (DHP)", nome:"Cobre Fosforoso", composicao:"Cu ≥ 99,90% · P 0,015–0,040%", densidade:8.94, aplicacoes:"Tubos de refrigeração e ar-condicionado, hidráulica", fusao:"1065–1083 °C", tratamento:"Recozimento: 375–650 °C"},
      {designacao:"UNS C14500", nome:"Cobre ao Telúrio", composicao:"Cu ≥ 99,90% · Te 0,40–0,70% · P 0,004–0,012%", densidade:8.94, aplicacoes:"Usinagem de alta velocidade, contatos elétricos", fusao:"≈ 1080 °C", tratamento:"Recozimento: 375–650 °C"},
    ],
  },
  latao: {
    label:"Latão", emoji:"🟡", cor:"#c9a227",
    ligas:[
      {designacao:"UNS C26000", nome:"Latão Cartucho 70/30", composicao:"Cu 68,5–71,5% · Zn restante", densidade:8.53, aplicacoes:"Estampos profundos, cartuchos, radiadores", fusao:"915–955 °C", tratamento:"Recozimento: 425–750 °C"},
      {designacao:"UNS C22000", nome:"Bronze Comercial 90/10", composicao:"Cu 89,0–91,0% · Zn restante", densidade:8.80, aplicacoes:"Joalheria, ferragens, medalhas (nome histórico — é tecnicamente um latão)", fusao:"1020–1050 °C", tratamento:"Recozimento: 375–650 °C"},
      {designacao:"UNS C28000", nome:"Metal de Muntz 60/40", composicao:"Cu 59,0–63,0% · Zn restante", densidade:8.39, aplicacoes:"Estrutural naval, trocadores de calor, forjados", fusao:"880–920 °C", tratamento:"Recozimento: 425–600 °C"},
      {designacao:"UNS C36000", nome:"Latão de Usinagem Rápida", composicao:"Cu 60,0–63,0% · Pb 2,5–3,7% · Zn restante", densidade:8.49, aplicacoes:"Peças usinadas (parafusos, conexões, engrenagens)", fusao:"885–935 °C", tratamento:"Recozimento: 425–600 °C"},
      {designacao:"UNS C48500", nome:"Latão Naval Chumbado", composicao:"Cu 59,0–62,0% · Sn 0,50–1,0% · Pb 1,3–2,2% · Zn restante", densidade:8.41, aplicacoes:"Componentes navais e marítimos, hastes de válvula", fusao:"900–930 °C", tratamento:"Recozimento: 425–600 °C"},
    ],
  },
  aluminio: {
    label:"Alumínio", emoji:"⚪", cor:"#94a3b8",
    ligas:[
      {designacao:"AA 1100", nome:"Alumínio Comercialmente Puro", composicao:"Al ≥ 99,00% · Cu 0,05–0,20%", densidade:2.71, aplicacoes:"Chapas decorativas, refletores, trocadores de calor", fusao:"643–657 °C", tratamento:"Recozimento: ≈ 345 °C (não é tratável termicamente por precipitação)"},
      {designacao:"AA 3003", nome:"Al-Manganês", composicao:"Al base · Mn 1,0–1,5% · Cu 0,05–0,20%", densidade:2.73, aplicacoes:"Utensílios, tanques, chapas de uso geral", fusao:"643–654 °C", tratamento:"Recozimento: 345–415 °C (não tratável termicamente)"},
      {designacao:"AA 5052", nome:"Al-Magnésio", composicao:"Al base · Mg 2,2–2,8% · Cr 0,15–0,35%", densidade:2.68, aplicacoes:"Ambientes marinhos, tanques de combustível, painéis", fusao:"594–649 °C", tratamento:"Recozimento: ≈ 345 °C (não tratável termicamente)"},
      {designacao:"AA 6061", nome:"Al-Magnésio-Silício", composicao:"Al base · Mg 0,8–1,2% · Si 0,4–0,8% · Cu 0,15–0,40% · Cr 0,04–0,35%", densidade:2.70, aplicacoes:"Estrutural, náutica, uso geral tratável termicamente", fusao:"582–652 °C", tratamento:"Solubilização ≈ 530 °C + Envelhecimento 160–175 °C (têmpera T6)"},
      {designacao:"AA 6063", nome:"Al-Magnésio-Silício (Extrusão)", composicao:"Al base · Mg 0,45–0,90% · Si 0,20–0,60%", densidade:2.69, aplicacoes:"Perfis extrudados, esquadrias, arquitetura", fusao:"615–655 °C", tratamento:"Solubilização ≈ 520 °C + Envelhecimento 175–205 °C (têmpera T5/T6)"},
      {designacao:"AA 7075", nome:"Al-Zinco (Alta Resistência)", composicao:"Al base · Zn 5,6–6,1% · Mg 2,1–2,5% · Cu 1,2–1,6%", densidade:2.81, aplicacoes:"Aeronáutica, peças estruturais de alta resistência", fusao:"477–635 °C", tratamento:"Solubilização ≈ 480 °C + Envelhecimento 120 °C/24h (têmpera T6)"},
    ],
  },
  acoInox: {
    label:"Aço Inox", emoji:"🔘", cor:"#64748b",
    ligas:[
      {designacao:"AISI 304", nome:"Inox Austenítico 18-8", composicao:"Cr 18,0–20,0% · Ni 8,0–10,5% · C ≤ 0,08%", densidade:8.00, aplicacoes:"Uso geral, alimentício, arquitetônico", fusao:"1400–1450 °C", tratamento:"Solubilização: 1010–1120 °C + resfriamento rápido"},
      {designacao:"AISI 316", nome:"Inox Austenítico c/ Molibdênio", composicao:"Cr 16,0–18,0% · Ni 10,0–14,0% · Mo 2,0–3,0% · C ≤ 0,08%", densidade:8.00, aplicacoes:"Ambientes marítimos, químico, farmacêutico", fusao:"1375–1400 °C", tratamento:"Solubilização: 1010–1120 °C + resfriamento rápido"},
      {designacao:"AISI 430", nome:"Inox Ferrítico", composicao:"Cr 16,0–18,0% · Ni ≤ 0,75% · C ≤ 0,12%", densidade:7.70, aplicacoes:"Eletrodomésticos, decoração, automotivo (não estrutural)", fusao:"1425–1510 °C", tratamento:"Recozimento: 705–790 °C"},
      {designacao:"AISI 410", nome:"Inox Martensítico", composicao:"Cr 11,5–13,5% · C ≤ 0,15%", densidade:7.75, aplicacoes:"Cutelaria, componentes temperáveis, válvulas", fusao:"1480–1530 °C", tratamento:"Têmpera: 980–1040 °C + Revenido conforme dureza desejada"},
    ],
  },
  acoCarbono: {
    label:"Aço Carbono", emoji:"⚫", cor:"#334155",
    ligas:[
      {designacao:"SAE 1018", nome:"Aço Baixo Carbono", composicao:"C 0,15–0,20% · Mn 0,60–0,90%", densidade:7.87, aplicacoes:"Peças usinadas de uso geral, boa soldabilidade", fusao:"1425–1540 °C", tratamento:"Normalização: 880–930 °C"},
      {designacao:"SAE 1020", nome:"Aço Baixo Carbono", composicao:"C 0,17–0,23% · Mn 0,30–0,60%", densidade:7.87, aplicacoes:"Eixos, parafusos, peças estruturais leves", fusao:"1425–1540 °C", tratamento:"Normalização: 870–920 °C"},
      {designacao:"ASTM A36", nome:"Aço Estrutural", composicao:"C ≤ 0,25–0,29% · Mn ≈ 1,00%", densidade:7.85, aplicacoes:"Construção civil, estruturas metálicas, chapas", fusao:"1425–1540 °C", tratamento:"Normalização: 880–930 °C"},
      {designacao:"SAE 1045", nome:"Aço Médio Carbono", composicao:"C 0,43–0,50% · Mn 0,60–0,90%", densidade:7.85, aplicacoes:"Eixos, engrenagens, componentes de maior resistência", fusao:"1470–1500 °C", tratamento:"Têmpera: 820–850 °C + Revenido 400–650 °C"},
    ],
  },
  bronze: {
    label:"Bronze", emoji:"🟤", cor:"#a16207",
    ligas:[
      {designacao:"UNS C51000", nome:"Bronze Fosforoso 5%", composicao:"Cu base · Sn 4,2–5,8% · P 0,03–0,35%", densidade:8.86, aplicacoes:"Molas, contatos elétricos, buchas", fusao:"950–1050 °C", tratamento:"Recozimento: 425–750 °C"},
      {designacao:"UNS C93200 (SAE 660)", nome:"Bronze de Mancal (Chumbado)", composicao:"Cu ≈ 83% · Sn ≈ 7% · Pb ≈ 7% · Zn ≈ 3%", densidade:8.93, aplicacoes:"Mancais, buchas de deslizamento, bronzinas", fusao:"855–1000 °C", tratamento:"Geralmente usado como fundido — sem tratamento térmico usual"},
      {designacao:"UNS C95400", nome:"Bronze de Alumínio", composicao:"Cu base · Al 10,0–11,5% · Fe 3,0–5,0%", densidade:7.45, aplicacoes:"Alta resistência mecânica, engrenagens, hélices navais", fusao:"1040–1055 °C", tratamento:"Recozimento: 600–650 °C"},
    ],
  },
};

// ── Bitolas Comerciais Padrão (mercado brasileiro, aço-carbono como referência) ──
// Fontes: tabela de bolso Gerdau (barras trefiladas/laminadas NBR 8580), mercado de metalon (tubos quadrados/retangulares),
// fabricantes de tubo redondo mecânico. O peso por metro é CALCULADO ao vivo (mesma fórmula da Calculadora de Pesos),
// não é um valor digitado — assim qualquer erro de dimensão fica visível e a matemática já foi validada antes.
const BITOLAS_PADRAO = {
  barra_redonda:    { label:"Barra Redonda",    unidade:"Ø (mm)",  valores:[6,8,10,12,12.7,16,19,20,22,25,25.4,28,30,32,35,38.1,40,45,50,63.5,75,80,100] },
  barra_quadrada:   { label:"Barra Quadrada",   unidade:"Lado (mm)", valores:[6,8,10,12,14,16,19,20,22,25,28,30,32,35,38,40,45,50,63,75,80,100] },
  barra_sextavada:  { label:"Barra Sextavada",  unidade:"Chave/Distância entre faces (mm)", valores:[8,10,11,12,13,14,17,19,21,22,24,27,30,32,36,41,46,50] },
  barra_chata:      { label:"Barra Chata",      unidade:"Largura × Espessura (mm)", pares:[[20,3],[20,5],[25,3],[25,5],[32,3],[32,5],[38,5],[40,5],[50,5],[50,8],[63,5],[63,8],[75,8],[75,10],[100,8],[100,10]] },
  tubo_redondo:     { label:"Tubo Redondo",     unidade:"OD (mm)", parede:[1.2,1.5,2.0,2.65,3.0], valores:[12.7,15.9,19.1,21.3,25.4,31.8,38.1,42.4,48.3,50.8,60.3,63.5,73.0,76.2,88.9,101.6] },
  tubo_quadrado:    { label:"Tubo Quadrado (Metalon)", unidade:"Lado (mm)", parede:[0.9,1.2,1.5,2.0,3.0], valores:[20,25,30,40,50,60,80,100] },
  tubo_retangular:  { label:"Tubo Retangular (Metalon)", unidade:"Lados (mm)", parede:[0.9,1.2,1.5,2.0,3.0], pares:[[20,10],[30,10],[30,20],[40,20],[40,30],[50,20],[50,30],[60,30],[60,40],[80,40],[100,50]] },
  chapa:            { label:"Chapa / Fita",     unidade:"Espessura (mm)", valores:[0.30,0.40,0.50,0.60,0.75,0.80,0.90,1.06,1.20,1.50,1.90,2.25,2.65,3.00,3.75,4.75,6.30,8.00,9.50,12.50,16.00,19.00,25.40] },
  cantoneira:       { label:"Cantoneira Abas Iguais", unidade:"Aba (mm)", parede:[3,4,5,6,8,10], valores:[20,25,30,35,40,45,50,60,65,75,80,90,100] },
  perfil_u:         {
    label:"Perfil U Dobrado", tipo:"catalogo", unidade:"Designação / Alma (mm) / Espessura (mm)",
    // Fonte: catálogo comercial (Setefer) — perfil U dobrado a frio, peso de catálogo (não calculado)
    itens:[
      {designacao:'3" x 1 1/2"', alma:43.2, esp:2.0, peso:6.11},
      {designacao:'3" x 1 1/2"', alma:55.9, esp:2.2, peso:7.44},
      {designacao:'3" x 1 1/2"', alma:65.8, esp:2.5, peso:8.93},
      {designacao:'4" x 1 5/8"', alma:48.3, esp:2.0, peso:11.40},
      {designacao:'4" x 1 5/8"', alma:64.3, esp:2.2, peso:12.70},
      {designacao:'4" x 1 5/8"', alma:72.4, esp:2.5, peso:14.20},
      {designacao:'5" x 3"',     alma:88.1, esp:2.0, peso:18.20},
      {designacao:'5" x 3"',     alma:101.6,esp:2.2, peso:20.50},
      {designacao:'5" x 3"',     alma:115.1,esp:2.5, peso:23.10},
      {designacao:'6" x 2"',     alma:87.1, esp:2.0, peso:22.00},
      {designacao:'6" x 2"',     alma:101.6,esp:2.2, peso:25.70},
      {designacao:'6" x 2"',     alma:116.1,esp:2.5, peso:29.80},
    ],
  },
  bwg: {
    label:"BWG (Birmingham Wire Gauge)", tipo:"gauge", unidade:"Gauge → Espessura (mm)",
    // Fonte: tabela padrão BWG (fabricantes de tubos/trocadores de calor) — usado pra parede de tubo, não é fórmula matemática
    itens:[
      {gauge:"5/0",mm:12.70},{gauge:"4/0",mm:11.53},{gauge:"3/0",mm:10.80},{gauge:"2/0",mm:9.65},
      {gauge:"0",  mm:8.64}, {gauge:"1",  mm:7.62}, {gauge:"2",  mm:7.21}, {gauge:"3",  mm:6.58},
      {gauge:"4",  mm:6.05}, {gauge:"5",  mm:5.59}, {gauge:"6",  mm:5.16}, {gauge:"7",  mm:4.57},
      {gauge:"8",  mm:4.19}, {gauge:"9",  mm:3.76}, {gauge:"10", mm:3.40}, {gauge:"11", mm:3.05},
      {gauge:"12", mm:2.77}, {gauge:"13", mm:2.41}, {gauge:"14", mm:2.11}, {gauge:"15", mm:1.83},
      {gauge:"16", mm:1.65}, {gauge:"17", mm:1.47}, {gauge:"18", mm:1.24}, {gauge:"19", mm:1.07},
      {gauge:"20", mm:0.89}, {gauge:"21", mm:0.81}, {gauge:"22", mm:0.71}, {gauge:"23", mm:0.64},
      {gauge:"24", mm:0.56}, {gauge:"25", mm:0.51}, {gauge:"26", mm:0.46}, {gauge:"27", mm:0.41},
      {gauge:"28", mm:0.36}, {gauge:"29", mm:0.33}, {gauge:"30", mm:0.30}, {gauge:"31", mm:0.25},
      {gauge:"32", mm:0.23}, {gauge:"33", mm:0.20}, {gauge:"34", mm:0.18}, {gauge:"35", mm:0.13},
      {gauge:"36", mm:0.10},
    ],
  },
  awg: {
    label:"AWG (American Wire Gauge)", tipo:"gauge_calc", unidade:"Gauge → Diâmetro (mm)",
    // Calculado ao vivo pela fórmula oficial: d(mm) = 0,127 × 92^((36-n)/39)
    gauges:[-3,-2,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40],
  },
};
const calcAWG=(n)=>0.127*Math.pow(92,(36-n)/39);
const AWG_LABEL=(n)=>n===-3?"0000":n===-2?"000":n===-1?"00":String(n);

// ── Tolerâncias ISO 286 — calculado ao vivo pela fórmula oficial (não é tabela fixa digitada) ──
// Fonte: ISO 286-1:2010. i = 0,45×D^(1/3) + 0,001×D (µm), D = média geométrica da faixa de medida (mm).
// Faixas de medida nominal válidas até 500mm (acima disso a norma usa outra fórmula, fora do escopo comercial usual).
const ISO286_FAIXAS = [[1,3],[3,6],[6,10],[10,18],[18,30],[30,50],[50,80],[80,120],[120,180],[180,250],[250,315],[315,400],[400,500]];
const ISO286_GRAUS = {5:7,6:10,7:16,8:25,9:40,10:64,11:100,12:160,13:250,14:400,15:640,16:1000};
const ISO286_USO = {
  5:"Ajuste de precisão, rolamentos, calibres",6:"Ajuste fino, eixos de precisão",7:"Ajuste geral de máquinas, roscas",
  8:"Uso geral, mancais deslizantes",9:"Peças usinadas de uso geral",10:"Usinagem grosseira, furação",
  11:"Peças móveis com folga, uso geral",12:"Estampados, peças não-usinadas",13:"Fundição de precisão",
  14:"Fundição em areia, forjamento",15:"Extrusão, laminação a quente",16:"Processos muito grosseiros",
};
const calcISO286=(nominal)=>{
  const faixa=ISO286_FAIXAS.find(([min,max])=>nominal>min&&nominal<=max) || (nominal<=1?ISO286_FAIXAS[0]:null);
  if(!faixa)return null;
  const [min,max]=faixa;
  const D=Math.sqrt(min*max);
  const i=0.45*Math.pow(D,1/3)+0.001*D; // µm
  return {faixa,i,graus:Object.entries(ISO286_GRAUS).map(([grau,mult])=>({grau:+grau,mult,um:mult*i}))};
};

// ── Desvio fundamental (posição da zona em relação à medida nominal) ──
// Fonte: ISO 286-1 Tabelas 2/4 — valores de "es" (desvio superior do eixo) por faixa de medida, em µm.
// Escopo: letras de eixo mais usadas comercialmente (d,e,f,g,h) + furo H (base-furo, o mais comum na indústria).
// Não é o sistema completo de 28 letras da norma.
const ISO286_ES_EIXO = {
  d: [-20,-30,-40,-50,-65,-80,-100,-120,-145,-170,-190,-210,-230],
  e: [-14,-20,-25,-32,-40,-50,-60,-72,-85,-100,-110,-125,-135],
  f: [-6,-10,-13,-16,-20,-25,-30,-36,-43,-50,-56,-62,-68],
  g: [-2,-4,-5,-6,-7,-9,-10,-12,-14,-15,-17,-18,-20],
  h: [0,0,0,0,0,0,0,0,0,0,0,0,0],
};
// Classes de ajuste comuns pra exibir por padrão (furo sempre H — base-furo, EI=0; eixo variando a posição)
const ISO286_CLASSES_COMUNS=[
  {tipo:"furo",  letra:"H", grau:7,  label:"H7"},
  {tipo:"furo",  letra:"H", grau:8,  label:"H8"},
  {tipo:"furo",  letra:"H", grau:9,  label:"H9"},
  {tipo:"furo",  letra:"H", grau:11, label:"H11"},
  {tipo:"eixo",  letra:"h", grau:6,  label:"h6"},
  {tipo:"eixo",  letra:"h", grau:7,  label:"h7"},
  {tipo:"eixo",  letra:"h", grau:9,  label:"h9"},
  {tipo:"eixo",  letra:"h", grau:10, label:"h10"},
  {tipo:"eixo",  letra:"h", grau:11, label:"h11"},
  {tipo:"eixo",  letra:"g", grau:6,  label:"g6"},
  {tipo:"eixo",  letra:"f", grau:7,  label:"f7"},
  {tipo:"eixo",  letra:"e", grau:8,  label:"e8"},
  {tipo:"eixo",  letra:"d", grau:9,  label:"d9"},
];
const calcClasseAjuste=(nominal,classe)=>{
  const base=calcISO286(nominal);
  if(!base)return null;
  const idx=ISO286_FAIXAS.findIndex(f=>f===base.faixa);
  const IT=ISO286_GRAUS[classe.grau]*base.i;
  if(classe.tipo==="furo"){ // furo H: EI=0 sempre (base-furo)
    return {ei:0,es:IT};
  }
  const esEixo=ISO286_ES_EIXO[classe.letra]?.[idx];
  if(esEixo==null)return null;
  return {es:esEixo,ei:esEixo-IT};
};

const GEOMETRIAS = [
  {id:"tubo_redondo",    label:"Tubo Redondo",      emoji:"⭕", fields:[{k:"od",label:"Diâmetro Externo (mm)"},{k:"esp",label:"Espessura de Parede (mm)"}]},
  {id:"tubo_quadrado",   label:"Tubo Quadrado",     emoji:"◻️", fields:[{k:"lado",label:"Lado Externo (mm)"},{k:"esp",label:"Espessura de Parede (mm)"}]},
  {id:"tubo_retangular", label:"Tubo Retangular",   emoji:"▭", fields:[{k:"largura",label:"Largura Externa (mm)"},{k:"altura",label:"Altura Externa (mm)"},{k:"esp",label:"Espessura de Parede (mm)"}]},
  {id:"barra_redonda",   label:"Barra Redonda",     emoji:"🔵", fields:[{k:"d",label:"Diâmetro (mm)"}]},
  {id:"barra_quadrada",  label:"Barra Quadrada",    emoji:"🟦", fields:[{k:"lado",label:"Lado (mm)"}]},
  {id:"barra_retangular",label:"Barra Retangular",  emoji:"▬", fields:[{k:"largura",label:"Largura (mm)"},{k:"altura",label:"Altura (mm)"}]},
  {id:"barra_sextavada", label:"Barra Sextavada",   emoji:"⬡", fields:[{k:"faces",label:"Distância Entre Faces (mm)"}]},
  {id:"chapa_fita",      label:"Chapa / Fita",      emoji:"▯", fields:[{k:"largura",label:"Largura (mm)"},{k:"esp",label:"Espessura (mm)"}]},
  {id:"arame",           label:"Arame",             emoji:"➰", fields:[{k:"d",label:"Diâmetro (mm)"}]},
];
// Retorna a área da seção transversal em mm², ou null se faltar algum campo/medida inválida
const calcAreaSecao=(geoId,v)=>{
  switch(geoId){
    case "tubo_redondo": { const od=v.od,e=v.esp; if(!od||!e)return null; const id=od-2*e; if(id<0)return null; return Math.PI/4*(od*od-id*id); }
    case "tubo_quadrado": { const a=v.lado,e=v.esp; if(!a||!e)return null; const i=a-2*e; if(i<0)return null; return a*a-i*i; }
    case "tubo_retangular": { const a=v.largura,b=v.altura,e=v.esp; if(!a||!b||!e)return null; const ia=a-2*e,ib=b-2*e; if(ia<0||ib<0)return null; return a*b-ia*ib; }
    case "barra_redonda": { const d=v.d; if(!d)return null; return Math.PI/4*d*d; }
    case "barra_quadrada": { const a=v.lado; if(!a)return null; return a*a; }
    case "barra_retangular": { const a=v.largura,b=v.altura; if(!a||!b)return null; return a*b; }
    case "barra_sextavada": { const f=v.faces; if(!f)return null; return 0.8660254*f*f; }
    case "chapa_fita": { const a=v.largura,e=v.esp; if(!a||!e)return null; return a*e; }
    case "cantoneira": { const l=v.aba,e=v.esp; if(!l||!e)return null; return 2*l*e-e*e; } // aproximação sem raio de concordância
    case "arame": { const d=v.d; if(!d)return null; return Math.PI/4*d*d; }
    default: return null;
  }
};
const parseNum=(v)=>{ if(v==null||v==="")return null; const s=String(v).trim().replace(",","."); const n=parseFloat(s); return isNaN(n)||n<0?null:n; };
const fmtKg=(n)=>{ if(n==null)return "—"; const d=n<10?3:n<100?2:1; return new Intl.NumberFormat("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d}).format(n)+" kg"; };
const LIGAS     = ["Cobre","Latão","Alumínio","Inox","Diversas"];
const mkProdRow = (overrides={}) => ({id:"p_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),material:MATERIAIS[0],liga:LIGAS[0],vendidoRS:"",vendidoKG:"",faturadoRS:"",faturadoKG:"",...overrides});
// Mapeia categorias antigas (flat) para a nova taxonomia material×liga, na migração automática
const mapLegacyTipo = (tipo) => {
  const t=(tipo||"").toLowerCase();
  if(t==="cobre")return{material:"Diversos",liga:"Cobre"};
  if(t.startsWith("latã")||t.startsWith("lata"))return{material:"Diversos",liga:"Latão"};
  if(t.startsWith("alum"))return{material:"Diversos",liga:"Alumínio"};
  if(t.startsWith("tubo"))return{material:"Tubo",liga:"Diversas"};
  if(t.startsWith("barra"))return{material:"Barra",liga:"Diversas"};
  if(t.startsWith("lamin"))return{material:"Laminado",liga:"Diversas"};
  return{material:"Diversos",liga:"Diversas"};
};
const COLORS = ["#3b82f6","#06b6d4","#8b5cf6","#f59e0b","#10b981","#ef4444"];
const KPI_OPTIONS = [
  { key:"faturamento", label:"Faturamento",    color:"#3b82f6" },
  { key:"atrasos",     label:"Atrasos",         color:"#ef4444" },
  { key:"vendas",      label:"Vendas",          color:"#10b981" },
  { key:"prevMes",     label:"Prev. Fat. Mês",  color:"#8b5cf6" },
  { key:"prevProxMes", label:"Prev. Próx. Mês", color:"#06b6d4" },
];
const EMPTY_METAS      = { faturamento:"", atrasos:"", vendas:"", prevMes:"", prevProxMes:"" };
const EMPTY_FORM       = { date:"", faturamento:"", atrasos:"", vendas:"", prevMes:"", prevProxMes:"", obs:"" };
const EMPTY_PROD_METAS = Object.fromEntries(MATERIAIS.map(m => [m,""]));

// ── Autenticação (login simples: usuário/senha no Firestore) ──
const ROLES = { admin:"Administrador", operador:"Operador" };
const sha256 = async (str) => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
};
const isAdmin = (u) => u?.role === "admin";

const fmtRS  = (n) => n!=null ? new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(n) : "—";
const fmtN   = (n) => n!=null ? new Intl.NumberFormat("pt-BR").format(n) : "—";
const today  = () => new Date().toISOString().split("T")[0];
const toDisplay  = (iso) => { if(!iso)return""; const[y,m,d]=iso.split("-"); return`${d}/${m}/${y}`; };
const parseDisplayDate = (v) => {
  if(!v)return null;
  const s=String(v).trim();
  let m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); // dd/mm/yyyy
  if(m)return`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;
  m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); // yyyy-mm-dd (já no formato certo)
  if(m)return`${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
  return null;
};
const monthLabel = (iso) => { if(!iso)return""; const[y,m]=iso.split("-"); const ns=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]; return`${ns[+m-1]}/${y}`; };
const parseBRL   = (v) => { if(!v&&v!==0)return null; const s=String(v).replace(/[R$\s.]/g,"").replace(",","."); const n=parseFloat(s); return isNaN(n)?null:n; };
const rawPct     = (val,meta) => { const v=parseBRL(val??""),m=parseBRL(meta??""); if(!v||!m||m===0)return null; return(v/m)*100; };
const pctColor   = (p,inv) => { if(p==null)return"#64748b"; if(inv)return p<=80?"#10b981":p<=100?"#f59e0b":"#ef4444"; return p>=100?"#10b981":p>=70?"#f59e0b":"#ef4444"; };
const calcDelta  = (curr,prev) => { if(curr==null||prev==null||prev===0)return null; const d=curr-prev; return{d,pct:(d/prev)*100,up:d>=0}; };
const getDynDate = () => new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const getGreeting= () => { const h=new Date().getHours(); return h<12?"Bom dia":h<18?"Boa tarde":"Boa noite"; };
const calcSem    = (proj,meta) => { if(!proj||!meta)return null; const r=proj/meta; if(r>=1)return{emoji:"🟢",label:"No ritmo!",color:"#10b981",ratio:r}; if(r>=0.8)return{emoji:"🟡",label:"Atenção",color:"#f59e0b",ratio:r}; return{emoji:"🔴",label:"Abaixo do ritmo",color:"#ef4444",ratio:r}; };

const FERIADOS_BR = new Set([
  "2025-01-01","2025-04-18","2025-04-21","2025-05-01","2025-06-19",
  "2025-09-07","2025-10-12","2025-11-02","2025-11-15","2025-11-20","2025-12-25",
  "2026-01-01","2026-02-16","2026-02-17","2026-04-03","2026-04-21","2026-05-01",
  "2026-06-04","2026-09-07","2026-10-12","2026-11-02","2026-11-15","2026-11-20","2026-12-25",
  "2027-01-01","2027-04-02","2027-04-21","2027-05-01","2027-09-07",
  "2027-10-12","2027-11-02","2027-11-15","2027-11-20","2027-12-25",
]);

const getWDInfo = (year, month, extraHols = [], refDate = new Date()) => {
  const now  = new Date(refDate); now.setHours(23,59,59,0);
  const hols = new Set([...FERIADOS_BR, ...extraHols]);
  let total=0, passed=0;
  const d = new Date(year, month-1, 1);
  while (d.getMonth() === month-1) {
    const dow = d.getDay();
    const ds  = d.toISOString().split("T")[0];
    if (dow !== 0 && dow !== 6 && !hols.has(ds)) {
      total++;
      if (d <= now) passed++;
    }
    d.setDate(d.getDate()+1);
  }
  return { total, passed, remaining: total-passed };
};

const exportCSV = (rows,headers,filename) => {
  const csv=[headers,...rows].map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(";")).join("\n");
  const uri="data:text/csv;charset=utf-8,\uFEFF"+encodeURIComponent(csv);
  const a=document.createElement("a"); a.href=uri; a.download=filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
};
const exportXLSX = (rows,headers,filename,sheetName="Dados") => {
  const ws=XLSX.utils.aoa_to_sheet([headers,...rows]);
  ws["!cols"]=headers.map((h,i)=>({wch:Math.max(12,String(h).length+2,...rows.map(r=>String(r[i]??'').length+2))}));
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,sheetName);
  XLSX.writeFile(wb,filename);
};
let _pdfCb=null;
const exportPDF=(html,title)=>{ if(_pdfCb)_pdfCb(html,title); };
let _toastCb=null;
const toast=(msg,type="success")=>{ if(_toastCb)_toastCb(msg,type); };
// ── Log de auditoria: registra ações sensíveis no Firestore (chave "audit_log", capado em 500 registros) ──
const logAudit = async (user, action, details="") => {
  try{
    let log=[];
    try{const r=await window.storage.get("audit_log"); if(r) log=JSON.parse(r.value);}catch(_){}
    log.push({id:"a_"+Date.now()+"_"+Math.random().toString(36).slice(2,6), ts:new Date().toISOString(), userId:user?.id||null, userName:user?.nome||"Sistema", role:user?.role||null, action, details});
    if(log.length>500) log=log.slice(-500);
    await window.storage.set("audit_log", JSON.stringify(log));
  }catch(_){}
};

const printDashboard = () => { window.print(); };

// ── PDFModal ─────────────────────────────────────────────────
function PDFModal({content,title,onClose}) {
  if(!content) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{background:"#fff",borderRadius:12,width:"100%",maxWidth:880,maxHeight:"88vh",display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 25px 50px rgba(0,0,0,.5)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px",borderBottom:"1px solid #e2e8f0",flexShrink:0}}>
          <div style={{fontWeight:700,fontSize:15,color:"#0f172a"}}>{title}</div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{const f=document.getElementById("pdf-frame");if(f)f.contentWindow.print();}} style={{background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"7px 16px",cursor:"pointer",fontSize:13,fontWeight:600}}>🖨️ Imprimir / Salvar PDF</button>
            <button onClick={onClose} style={{background:"transparent",color:"#64748b",border:"1px solid #e2e8f0",borderRadius:8,padding:"7px 12px",cursor:"pointer",display:"flex",alignItems:"center"}}><X size={15}/></button>
          </div>
        </div>
        <iframe id="pdf-frame" style={{flex:1,border:"none"}}
          srcDoc={`<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;padding:24px;font-size:13px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left}th{background:#f1f5f9;font-weight:600;font-size:12px}h2{font-size:20px;margin-bottom:2px}p.sub{color:#64748b;font-size:12px;margin-bottom:4px}tr:nth-child(even){background:#f8fafc}.pdf-cover{border-bottom:3px solid #3b82f6;padding-bottom:16px;margin-bottom:20px}.pdf-kpis{display:flex;gap:12px;margin-top:16px;flex-wrap:wrap}.pdf-kpi{flex:1;min-width:120px;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;background:#f8fafc}.pdf-kpi .lbl{font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.4px}.pdf-kpi .val{font-size:19px;font-weight:700;color:#0f172a;margin-top:4px}.pdf-kpi.accent{border-left:4px solid #3b82f6}</style></head><body>${content}</body></html>`}
        />
      </div>
    </div>
  );
}

// ── ToastContainer ───────────────────────────────────────────
function ToastContainer({toasts}) {
  const cfg={
    success:{bg:"#10b981",icon:"✓"},
    error:  {bg:"#ef4444",icon:"✕"},
    info:   {bg:"#3b82f6",icon:"ℹ"},
  };
  return (
    <div className="no-print" style={{position:"fixed",bottom:20,right:20,zIndex:100000,display:"flex",flexDirection:"column",gap:10,alignItems:"flex-end",pointerEvents:"none"}}>
      {toasts.map(t=>{
        const c=cfg[t.type]||cfg.success;
        return (
          <div key={t.id} className={`dg-toast${t.leaving?" dg-toast-leaving":""}`} style={{display:"flex",alignItems:"center",gap:10,background:"#1e293b",color:"#f1f5f9",border:`1px solid ${c.bg}55`,borderLeft:`4px solid ${c.bg}`,borderRadius:10,padding:"12px 16px",boxShadow:"0 12px 28px rgba(0,0,0,.35)",fontSize:13.5,fontWeight:500,maxWidth:320,pointerEvents:"auto"}}>
            <span style={{background:c.bg,color:"#fff",borderRadius:"50%",width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,flexShrink:0}}>{c.icon}</span>
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}

// ── OnboardingModal: fluxo guiado para novos Operadores ────────
function OnboardingModal({T,userName,onDismiss}) {
  const steps=[
    {emoji:"📊",title:"1. Lance os KPIs do dia",desc:"No Fechamento Diário, registre Faturamento, Atrasos, Vendas e Previsões acumulados do dia."},
    {emoji:"📦",title:"2. Feche o mês",desc:"No fim do mês, use \"Fechar Mês\" e, se for Admin, lance também os produtos (Vendido e Faturado por material e liga)."},
    {emoji:"🗂️",title:"3. Consulte em Meses Fechados",desc:"Todo o histórico, comparativos e análises de produtos ficam arquivados e disponíveis para consulta."},
  ];
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div className="dg-page" style={{width:"100%",maxWidth:460,background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:32,boxShadow:"0 20px 50px rgba(0,0,0,.35)"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{fontSize:34,marginBottom:10}}>👋</div>
          <div style={{fontSize:18,fontWeight:700,color:T.text}}>Bem-vindo(a), {userName}!</div>
          <div style={{fontSize:13,color:T.muted,marginTop:4}}>Veja rapidinho como funciona o fluxo do dashboard:</div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:26}}>
          {steps.map(s=>(
            <div key={s.title} style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <div style={{fontSize:22,flexShrink:0}}>{s.emoji}</div>
              <div>
                <div style={{fontSize:13.5,fontWeight:600,color:T.text,marginBottom:2}}>{s.title}</div>
                <div style={{fontSize:12.5,color:T.sub,lineHeight:1.5}}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={onDismiss} style={{width:"100%",background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"12px",cursor:"pointer",fontWeight:700,fontSize:14}}>Entendi, vamos começar!</button>
      </div>
    </div>
  );
}

// ── CommandPalette: busca rápida (Ctrl/Cmd+K) ───────────────────
function CommandPalette({T,onClose,onNavigate,onNewEntry,onToggleTheme,dark,currentUser}) {
  const [query,setQuery]=useState("");
  const [selIdx,setSelIdx]=useState(0);
  const inputRef=useRef(null);

  const commands=useMemo(()=>{
    const base=[
      {id:"home",     label:"Ir para Início",           hint:"Página",  emoji:"🏠", action:()=>onNavigate("home")},
      {id:"diario",   label:"Ir para Fechamento Diário", hint:"Página",  emoji:"📊", action:()=>onNavigate("diario")},
      {id:"fechados", label:"Ir para Meses Fechados",    hint:"Página",  emoji:"🗂️", action:()=>onNavigate("fechados")},
      {id:"biblioteca",label:"Ir para Biblioteca",       hint:"Página",  emoji:"📚", action:()=>onNavigate("biblioteca")},
      {id:"novo",     label:"Novo Lançamento",           hint:"Atalho: N", emoji:"➕", action:()=>onNewEntry()},
      {id:"tema",     label:dark?"Mudar para Tema Claro":"Mudar para Tema Escuro", hint:"Aparência", emoji:dark?"☀️":"🌙", action:()=>onToggleTheme()},
    ];
    if(isAdmin(currentUser)){
      base.push({id:"usuarios",  label:"Ir para Usuários",         hint:"Administração", emoji:"👥", action:()=>onNavigate("usuarios")});
      base.push({id:"auditoria", label:"Ir para Log de Auditoria", hint:"Administração", emoji:"📋", action:()=>onNavigate("auditoria")});
    }
    return base;
  },[dark,currentUser]);

  const filtered=commands.filter(c=>c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(()=>{ inputRef.current?.focus(); },[]);
  useEffect(()=>{ setSelIdx(0); },[query]);
  useEffect(()=>{
    const fn=(e)=>{
      if(e.key==="Escape"){e.preventDefault();onClose();}
      else if(e.key==="ArrowDown"){e.preventDefault();setSelIdx(i=>Math.min(i+1,filtered.length-1));}
      else if(e.key==="ArrowUp"){e.preventDefault();setSelIdx(i=>Math.max(i-1,0));}
      else if(e.key==="Enter"){e.preventDefault();const c=filtered[selIdx];if(c){c.action();onClose();}}
    };
    window.addEventListener("keydown",fn);
    return()=>window.removeEventListener("keydown",fn);
  },[filtered,selIdx,onClose]);

  return (
    <div className="no-print" onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:99999,display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:"12vh"}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:520,background:T.card,border:`1px solid ${T.border}`,borderRadius:14,boxShadow:"0 24px 60px rgba(0,0,0,.4)",overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:`1px solid ${T.border}`}}>
          <span style={{fontSize:16,color:T.faint}}>🔍</span>
          <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Digite para buscar ou navegar…"
            style={{flex:1,background:"transparent",border:"none",outline:"none",color:T.text,fontSize:15}}/>
          <span style={{fontSize:10.5,color:T.faint,border:`1px solid ${T.border}`,borderRadius:5,padding:"2px 6px"}}>ESC</span>
        </div>
        <div style={{maxHeight:340,overflowY:"auto",padding:6}}>
          {filtered.length===0?(
            <div style={{padding:"24px 16px",textAlign:"center",color:T.faint,fontSize:13}}>Nada encontrado para "{query}"</div>
          ):filtered.map((c,i)=>(
            <div key={c.id} onClick={()=>{c.action();onClose();}} onMouseEnter={()=>setSelIdx(i)}
              style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:8,cursor:"pointer",background:i===selIdx?(T.card2):"transparent"}}>
              <span style={{fontSize:17,flexShrink:0}}>{c.emoji}</span>
              <span style={{flex:1,fontSize:13.5,color:T.text,fontWeight:i===selIdx?600:400}}>{c.label}</span>
              <span style={{fontSize:10.5,color:T.faint}}>{c.hint}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Shared UI ────────────────────────────────────────────────

// ── AuthScreen: login OU criação do primeiro admin (first-run) ──
function AuthScreen({dark,setDark,usersExist,onLogin}) {
  const T=THEMES[dark?"dark":"light"];
  const [mode,setMode]=useState(usersExist?"login":"setup"); // login | setup | recover
  const [nome,setNome]=useState("");
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [secQuestion,setSecQuestion]=useState("");
  const [secAnswer,setSecAnswer]=useState("");
  const [showPw,setShowPw]=useState(false);
  const [err,setErr]=useState("");
  const [busy,setBusy]=useState(false);

  // ── Recuperação de senha (pergunta de segurança) ──
  const [recStep,setRecStep]=useState("username"); // username | answer | done
  const [recUser,setRecUser]=useState(null);
  const [recAnswer,setRecAnswer]=useState("");
  const [recNewPw,setRecNewPw]=useState("");
  const [recConfirmPw,setRecConfirmPw]=useState("");

  const resetFields=()=>{setUsername("");setPassword("");setConfirm("");setSecQuestion("");setSecAnswer("");setErr("");setRecStep("username");setRecUser(null);setRecAnswer("");setRecNewPw("");setRecConfirmPw("");};
  const goTo=(m)=>{resetFields();setMode(m);};

  const doLogin=async()=>{
    setErr("");
    if(!username||!password){setErr("Preencha usuário e senha.");return;}
    setBusy(true);
    const uname=username.trim().toLowerCase();
    try{
      let users=[];
      try{const r=await window.storage.get("app_users");if(r)users=JSON.parse(r.value);}catch(_){}
      const hash=await sha256(password);
      const u=users.find(x=>x.username===uname&&x.passwordHash===hash);
      if(!u){
        setErr("Usuário ou senha inválidos.");
        await logAudit(null,"login_falhou",`Tentativa malsucedida para "${uname}"`);
        setBusy(false);return;
      }
      if(u.active===false){setErr("Este usuário está desativado. Fale com um administrador.");setBusy(false);return;}
      await logAudit(u,"login",`Login realizado`);
      onLogin(u);
    }catch(_){setErr("Erro ao autenticar. Tente novamente.");}
    setBusy(false);
  };

  const doSetup=async()=>{
    setErr("");
    if(!nome||!username||!password){setErr("Preencha todos os campos.");return;}
    if(password.length<4){setErr("A senha deve ter ao menos 4 caracteres.");return;}
    if(password!==confirm){setErr("As senhas não coincidem.");return;}
    if(!secQuestion||!secAnswer){setErr("Defina uma pergunta de segurança — ela será usada caso você esqueça a senha.");return;}
    setBusy(true);
    try{
      const hash=await sha256(password);
      const answerHash=await sha256(secAnswer.trim().toLowerCase());
      const admin={id:"u_"+Date.now(),nome,username:username.trim().toLowerCase(),passwordHash:hash,role:"admin",active:true,createdAt:today(),securityQuestion:secQuestion,securityAnswerHash:answerHash};
      try{await window.storage.set("app_users",JSON.stringify([admin]));}catch(_){}
      await logAudit(admin,"criar_admin",`Conta de administrador criada (primeiro acesso)`);
      onLogin(admin);
    }catch(_){setErr("Erro ao criar administrador. Tente novamente.");}
    setBusy(false);
  };

  // ── Fluxo "Esqueci minha senha" ──
  const findRecUser=async()=>{
    setErr("");
    if(!username){setErr("Digite seu usuário.");return;}
    setBusy(true);
    try{
      let users=[];
      try{const r=await window.storage.get("app_users");if(r)users=JSON.parse(r.value);}catch(_){}
      const u=users.find(x=>x.username===username.trim().toLowerCase());
      if(!u){setErr("Usuário não encontrado.");setBusy(false);return;}
      if(!u.securityQuestion){setErr("Este usuário não tem uma pergunta de segurança configurada. Peça a um administrador para redefinir sua senha em Usuários.");setBusy(false);return;}
      setRecUser(u);setRecStep("answer");
    }catch(_){setErr("Erro ao buscar usuário. Tente novamente.");}
    setBusy(false);
  };

  const confirmRecover=async()=>{
    setErr("");
    if(!recAnswer){setErr("Responda a pergunta de segurança.");return;}
    if(recNewPw.length<4){setErr("A nova senha deve ter ao menos 4 caracteres.");return;}
    if(recNewPw!==recConfirmPw){setErr("As senhas não coincidem.");return;}
    setBusy(true);
    try{
      const answerHash=await sha256(recAnswer.trim().toLowerCase());
      if(answerHash!==recUser.securityAnswerHash){setErr("Resposta incorreta.");setBusy(false);return;}
      const newHash=await sha256(recNewPw);
      let users=[];
      try{const r=await window.storage.get("app_users");if(r)users=JSON.parse(r.value);}catch(_){}
      const updated=users.map(u=>u.id===recUser.id?{...u,passwordHash:newHash}:u);
      try{await window.storage.set("app_users",JSON.stringify(updated));}catch(_){}
      await logAudit(recUser,"redefinir_senha",`Senha redefinida via "Esqueci minha senha"`);
      setRecStep("done");
    }catch(_){setErr("Erro ao redefinir a senha. Tente novamente.");}
    setBusy(false);
  };

  const iSt={width:"100%",padding:"11px 14px",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:14,boxSizing:"border-box"};
  const lSt={display:"block",fontSize:12,color:T.muted,marginBottom:6,fontWeight:600};

  const titleFor={login:"Entre com seu usuário e senha",setup:"Primeiro acesso — crie a conta de administrador",recover:"Recuperar senha"}[mode];

  return (
    <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div className="dg-page" style={{width:"100%",maxWidth:400,background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:32,boxShadow:"0 20px 50px rgba(0,0,0,.25)"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{background:"#3b82f620",borderRadius:14,width:56,height:56,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,margin:"0 auto 14px"}}>📊</div>
          <div style={{fontSize:19,fontWeight:700,color:T.text}}>Dashboard Gerencial</div>
          <div style={{fontSize:13,color:T.muted,marginTop:4}}>{titleFor}</div>
        </div>

        {mode==="setup"&&(
          <>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Seu nome</label>
              <input style={iSt} value={nome} onChange={e=>setNome(e.target.value)} placeholder="Ex: Caique Silva"/>
            </div>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Usuário</label>
              <input style={iSt} value={username} onChange={e=>setUsername(e.target.value)} placeholder="Ex: caique" autoCapitalize="none"/>
            </div>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Senha</label>
              <div style={{position:"relative"}}>
                <input type={showPw?"text":"password"} style={{...iSt,paddingRight:40}} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/>
                <button type="button" onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",color:T.muted,cursor:"pointer",display:"flex"}}>
                  {showPw?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Confirmar senha</label>
              <input type={showPw?"text":"password"} style={iSt} value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="••••••••"/>
            </div>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Pergunta de segurança <span style={{fontWeight:400,color:T.faint}}>(usada em "Esqueci minha senha")</span></label>
              <input style={iSt} value={secQuestion} onChange={e=>setSecQuestion(e.target.value)} placeholder="Ex: Nome do seu primeiro animal de estimação"/>
            </div>
            <div style={{marginBottom:8}}>
              <label style={lSt}>Resposta</label>
              <input style={iSt} value={secAnswer} onChange={e=>setSecAnswer(e.target.value)} placeholder="Sua resposta" onKeyDown={e=>{if(e.key==="Enter")doSetup();}}/>
            </div>
          </>
        )}

        {mode==="login"&&(
          <>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Usuário</label>
              <input style={iSt} value={username} onChange={e=>setUsername(e.target.value)} placeholder="Ex: caique" autoCapitalize="none" onKeyDown={e=>{if(e.key==="Enter")doLogin();}}/>
            </div>
            <div style={{marginBottom:8}}>
              <label style={lSt}>Senha</label>
              <div style={{position:"relative"}}>
                <input type={showPw?"text":"password"} style={{...iSt,paddingRight:40}} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e=>{if(e.key==="Enter")doLogin();}}/>
                <button type="button" onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",color:T.muted,cursor:"pointer",display:"flex"}}>
                  {showPw?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <div style={{textAlign:"right",marginBottom:8}}>
              <button onClick={()=>goTo("recover")} style={{background:"transparent",border:"none",color:"#3b82f6",cursor:"pointer",fontSize:12,fontWeight:600}}>Esqueci minha senha</button>
            </div>
          </>
        )}

        {mode==="recover"&&recStep==="username"&&(
          <div style={{marginBottom:8}}>
            <label style={lSt}>Usuário</label>
            <input style={iSt} value={username} onChange={e=>setUsername(e.target.value)} placeholder="Digite seu usuário" autoCapitalize="none" onKeyDown={e=>{if(e.key==="Enter")findRecUser();}}/>
          </div>
        )}
        {mode==="recover"&&recStep==="answer"&&(
          <>
            <div style={{marginBottom:14}}>
              <label style={lSt}>{recUser.securityQuestion}</label>
              <input style={iSt} value={recAnswer} onChange={e=>setRecAnswer(e.target.value)} placeholder="Sua resposta"/>
            </div>
            <div style={{marginBottom:14}}>
              <label style={lSt}>Nova senha</label>
              <input type={showPw?"text":"password"} style={iSt} value={recNewPw} onChange={e=>setRecNewPw(e.target.value)} placeholder="••••••••"/>
            </div>
            <div style={{marginBottom:8}}>
              <label style={lSt}>Confirmar nova senha</label>
              <input type={showPw?"text":"password"} style={iSt} value={recConfirmPw} onChange={e=>setRecConfirmPw(e.target.value)} placeholder="••••••••" onKeyDown={e=>{if(e.key==="Enter")confirmRecover();}}/>
            </div>
          </>
        )}
        {mode==="recover"&&recStep==="done"&&(
          <div style={{background:"#10b98115",border:"1px solid #10b98140",color:"#10b981",borderRadius:8,padding:"14px",fontSize:13,marginBottom:14,textAlign:"center"}}>
            ✓ Senha redefinida com sucesso! Você já pode entrar com a nova senha.
          </div>
        )}

        {err&&<div style={{background:"#ef444415",border:"1px solid #ef444440",color:"#ef4444",borderRadius:8,padding:"9px 12px",fontSize:12.5,marginBottom:14}}>{err}</div>}

        {mode!=="recover"&&(
          <button onClick={mode==="setup"?doSetup:doLogin} disabled={busy} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"12px",cursor:busy?"default":"pointer",fontWeight:700,fontSize:14,opacity:busy?.7:1,marginTop:8}}>
            <Lock size={15}/> {busy?"Aguarde...":mode==="setup"?"Criar Administrador e Entrar":"Entrar"}
          </button>
        )}
        {mode==="recover"&&recStep==="username"&&(
          <button onClick={findRecUser} disabled={busy} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"12px",cursor:busy?"default":"pointer",fontWeight:700,fontSize:14,opacity:busy?.7:1,marginTop:8}}>
            {busy?"Aguarde...":"Continuar"}
          </button>
        )}
        {mode==="recover"&&recStep==="answer"&&(
          <button onClick={confirmRecover} disabled={busy} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"12px",cursor:busy?"default":"pointer",fontWeight:700,fontSize:14,opacity:busy?.7:1,marginTop:8}}>
            {busy?"Aguarde...":"Redefinir Senha"}
          </button>
        )}
        {mode==="recover"&&recStep==="done"&&(
          <button onClick={()=>goTo("login")} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"12px",cursor:"pointer",fontWeight:700,fontSize:14}}>
            Ir para o Login
          </button>
        )}

        {mode==="recover"&&(
          <div style={{textAlign:"center",marginTop:14}}>
            <button onClick={()=>goTo("login")} style={{background:"transparent",border:"none",color:T.faint,cursor:"pointer",fontSize:12}}>← Voltar para o login</button>
          </div>
        )}

        <div style={{textAlign:"center",marginTop:20}}>
          <button onClick={()=>setDark(!dark)} style={{background:"transparent",border:"none",color:T.faint,cursor:"pointer",fontSize:12,display:"inline-flex",alignItems:"center",gap:5}}>
            {dark?<Sun size={13}/>:<Moon size={13}/>} Alternar tema
          </button>
        </div>
      </div>
    </div>
  );
}

// ── UsersPage: gestão de usuários (somente Admin) ──────────────
function UsersPage({T,currentUser,onUserUpdated}) {
  const [users,setUsers]=useState([]);
  const [loading,setLoading]=useState(true);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({nome:"",username:"",password:"",role:"operador"});
  const [resetId,setResetId]=useState(null);
  const [resetPw,setResetPw]=useState("");

  const load=async()=>{
    try{const r=await window.storage.get("app_users");if(r)setUsers(JSON.parse(r.value));}catch(_){}
    setLoading(false);
  };
  useEffect(()=>{load();},[]);

  const persist=async(d)=>{setUsers(d);try{await window.storage.set("app_users",JSON.stringify(d));}catch(_){}};

  const createUser=async()=>{
    if(!form.nome||!form.username||!form.password){toast("Preencha todos os campos.","error");return;}
    if(form.password.length<4){toast("A senha deve ter ao menos 4 caracteres.","error");return;}
    const uname=form.username.trim().toLowerCase();
    if(users.some(u=>u.username===uname)){toast("Já existe um usuário com esse login.","error");return;}
    const hash=await sha256(form.password);
    const novo={id:"u_"+Date.now(),nome:form.nome,username:uname,passwordHash:hash,role:form.role,active:true,createdAt:today()};
    await persist([...users,novo]);
    setForm({nome:"",username:"",password:"",role:"operador"});
    setShowForm(false);
    toast(`Usuário "${novo.nome}" criado com sucesso!`);
    logAudit(currentUser,"criar_usuario",`"${novo.nome}" (@${novo.username}) — ${ROLES[novo.role]}`);
  };

  const toggleActive=async(u)=>{
    if(u.id===currentUser.id){toast("Você não pode desativar seu próprio usuário.","error");return;}
    if(u.role==="admin"&&u.active!==false&&users.filter(x=>x.role==="admin"&&x.active!==false).length<=1){
      toast("É preciso manter ao menos um administrador ativo.","error");return;
    }
    await persist(users.map(x=>x.id===u.id?{...x,active:x.active===false}:x));
    toast(u.active===false?`"${u.nome}" reativado.`:`"${u.nome}" desativado.`,"info");
    logAudit(currentUser,u.active===false?"reativar_usuario":"desativar_usuario",`"${u.nome}" (@${u.username})`);
  };

  const changeRole=async(u,role)=>{
    if(u.id===currentUser.id&&role!=="admin"){toast("Você não pode remover seu próprio nível de administrador.","error");return;}
    if(u.role==="admin"&&role!=="admin"&&users.filter(x=>x.role==="admin"&&x.active!==false).length<=1){
      toast("É preciso manter ao menos um administrador ativo.","error");return;
    }
    await persist(users.map(x=>x.id===u.id?{...x,role}:x));
    toast(`Nível de "${u.nome}" alterado para ${ROLES[role]}.`,"info");
    logAudit(currentUser,"alterar_nivel",`"${u.nome}" (@${u.username}) — ${ROLES[u.role]} → ${ROLES[role]}`);
    if(u.id===currentUser.id&&onUserUpdated)onUserUpdated({...u,role});
  };

  const doResetPw=async(u)=>{
    if(resetPw.length<4){toast("A senha deve ter ao menos 4 caracteres.","error");return;}
    const hash=await sha256(resetPw);
    await persist(users.map(x=>x.id===u.id?{...x,passwordHash:hash}:x));
    setResetId(null);setResetPw("");
    toast(`Senha de "${u.nome}" redefinida.`);
    logAudit(currentUser,"redefinir_senha",`Senha de "${u.nome}" (@${u.username}) redefinida por administrador`);
  };

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={width:"100%",padding:"9px 12px",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:13.5,boxSizing:"border-box"};
  const lSt={display:"block",fontSize:11,color:T.muted,marginBottom:5,fontWeight:600,textTransform:"uppercase",letterSpacing:.4};

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:14}}>
        {Array.from({length:3}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
    </div>
  );

  return (
    <div className="dg-page">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:10}}>
        <div style={{fontSize:13,color:T.muted}}>{users.length} usuário{users.length!==1?"s":""} cadastrado{users.length!==1?"s":""}</div>
        <button onClick={()=>setShowForm(!showForm)} style={{display:"flex",alignItems:"center",gap:6,background:showForm?T.card2:"#3b82f6",color:showForm?T.sub:"#fff",border:showForm?`1px solid ${T.border}`:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}>
          <UserPlus size={15}/> {showForm?"Cancelar":"Novo Usuário"}
        </button>
      </div>

      {showForm&&(
        <div style={{...cSt,borderTop:"3px solid #3b82f6",marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:16,color:T.text}}>👤 Novo Usuário</div>
          <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:14}}>
            <div><label style={lSt}>Nome completo</label><input style={iSt} value={form.nome} onChange={e=>setForm(p=>({...p,nome:e.target.value}))} placeholder="Ex: João Souza"/></div>
            <div><label style={lSt}>Usuário (login)</label><input style={iSt} value={form.username} onChange={e=>setForm(p=>({...p,username:e.target.value}))} placeholder="Ex: joao.souza"/></div>
            <div><label style={lSt}>Senha</label><input type="password" style={iSt} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} placeholder="Mínimo 4 caracteres"/></div>
            <div>
              <label style={lSt}>Nível de acesso</label>
              <select style={iSt} value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))}>
                <option value="operador">Operador</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          <button onClick={createUser} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:600,fontSize:14}}><Save size={14}/> Criar Usuário</button>
        </div>
      )}

      {users.length===0?(
        <div style={{...cSt,textAlign:"center",padding:52}}>
          <div className="dg-empty-icon" style={{width:64,height:64,borderRadius:"50%",background:"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:30}}>👥</div>
          <div style={{color:T.text,fontSize:16,fontWeight:600}}>Nenhum usuário cadastrado</div>
        </div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {users.map(u=>(
            <div key={u.id} style={{...cSt,padding:16,opacity:u.active===false?.55:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{background:u.role==="admin"?"#8b5cf620":"#3b82f620",borderRadius:"50%",width:38,height:38,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {u.role==="admin"?<Shield size={16} color="#8b5cf6"/>:<User size={16} color="#3b82f6"/>}
                  </div>
                  <div>
                    <div style={{fontSize:14,fontWeight:600,color:T.text,display:"flex",alignItems:"center",gap:8}}>
                      {u.nome}
                      {u.id===currentUser.id&&<span style={{fontSize:10,background:"#3b82f620",color:"#3b82f6",borderRadius:6,padding:"2px 7px",fontWeight:700}}>VOCÊ</span>}
                      {u.active===false&&<span style={{fontSize:10,background:"#ef444420",color:"#ef4444",borderRadius:6,padding:"2px 7px",fontWeight:700}}>INATIVO</span>}
                    </div>
                    <div style={{fontSize:12,color:T.muted}}>@{u.username} · desde {toDisplay(u.createdAt)}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                  <select value={u.role} onChange={e=>changeRole(u,e.target.value)} style={{...iSt,width:"auto",padding:"7px 10px",fontSize:12.5}}>
                    <option value="operador">Operador</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <button onClick={()=>{setResetId(resetId===u.id?null:u.id);setResetPw("");}} style={{background:T.card2,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600}}>Redefinir Senha</button>
                  <button onClick={()=>toggleActive(u)} style={{background:u.active===false?"#10b98120":"#ef444420",color:u.active===false?"#10b981":"#ef4444",border:"none",borderRadius:8,padding:"7px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600}}>{u.active===false?"Reativar":"Desativar"}</button>
                </div>
              </div>
              {resetId===u.id&&(
                <div style={{display:"flex",gap:8,marginTop:12,paddingTop:12,borderTop:`1px solid ${T.border}`}}>
                  <input type="password" style={iSt} value={resetPw} onChange={e=>setResetPw(e.target.value)} placeholder="Nova senha (mín. 4 caracteres)"/>
                  <button onClick={()=>doResetPw(u)} style={{background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:13,whiteSpace:"nowrap"}}>Salvar</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── AuditLogPage: histórico de ações sensíveis (somente Admin) ──
const ACTION_LABELS = {
  login:"Login", login_falhou:"Login falhou", logout:"Logout", criar_admin:"Criar administrador",
  criar_lancamento:"Criar lançamento", editar_lancamento:"Editar lançamento", excluir_lancamento:"Excluir lançamento",
  fechar_mes:"Fechar mês", salvar_meta:"Salvar meta", adicionar_feriado:"Adicionar feriado", remover_feriado:"Remover feriado",
  criar_usuario:"Criar usuário", desativar_usuario:"Desativar usuário", reativar_usuario:"Reativar usuário",
  alterar_nivel:"Alterar nível de acesso", redefinir_senha:"Redefinir senha", editar_produtos_mes:"Editar produtos do mês",
  excluir_mes_fechado:"Excluir mês fechado",
};
const ACTION_COLORS = {
  login:"#10b981", login_falhou:"#ef4444", logout:"#64748b", criar_admin:"#8b5cf6",
  criar_lancamento:"#3b82f6", editar_lancamento:"#3b82f6", excluir_lancamento:"#ef4444",
  fechar_mes:"#10b981", salvar_meta:"#f59e0b", adicionar_feriado:"#8b5cf6", remover_feriado:"#ef4444",
  criar_usuario:"#3b82f6", desativar_usuario:"#ef4444", reativar_usuario:"#10b981",
  alterar_nivel:"#f59e0b", redefinir_senha:"#f59e0b", editar_produtos_mes:"#3b82f6", excluir_mes_fechado:"#ef4444",
};
function AuditLogPage({T}) {
  const [log,setLog]=useState([]);
  const [loading,setLoading]=useState(true);
  const [filterUser,setFilterUser]=useState("");
  const [filterAction,setFilterAction]=useState("");
  const [confirmClear,setConfirmClear]=useState(false);
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("audit_log");if(r)setLog(JSON.parse(r.value));}catch(_){}
      setLoading(false);
    })();
  },[]);
  const clearLog=async()=>{
    setLog([]);
    try{await window.storage.set("audit_log",JSON.stringify([]));}catch(_){}
    setConfirmClear(false);
    toast("Log de auditoria limpo.","info");
  };
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 10px",color:T.text,fontSize:12.5,outline:"none"};
  const users=[...new Set(log.map(l=>l.userName))].filter(Boolean).sort();
  const actions=[...new Set(log.map(l=>l.action))].sort();
  const filtered=[...log].reverse().filter(l=>(!filterUser||l.userName===filterUser)&&(!filterAction||l.action===filterAction));

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:14}}>
        {Array.from({length:3}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
    </div>
  );

  return (
    <div className="dg-page">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:10}}>
        <div style={{fontSize:13,color:T.muted}}>{log.length} registro(s) no log {log.length>=500&&<span style={{color:"#f59e0b"}}>(limite de 500 — registros mais antigos são descartados)</span>}</div>
        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          <select value={filterUser} onChange={e=>setFilterUser(e.target.value)} style={iSt}>
            <option value="">Todos os usuários</option>
            {users.map(u=><option key={u} value={u}>{u}</option>)}
          </select>
          <select value={filterAction} onChange={e=>setFilterAction(e.target.value)} style={iSt}>
            <option value="">Todas as ações</option>
            {actions.map(a=><option key={a} value={a}>{ACTION_LABELS[a]||a}</option>)}
          </select>
          {confirmClear?(
            <div style={{display:"flex",gap:4,alignItems:"center"}}>
              <span style={{fontSize:11,color:T.faint}}>Confirmar?</span>
              <button onClick={clearLog} style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:6,padding:"6px 10px",cursor:"pointer",fontSize:12,fontWeight:600}}>Sim</button>
              <button onClick={()=>setConfirmClear(false)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:6,padding:"6px 10px",cursor:"pointer",fontSize:12}}>Não</button>
            </div>
          ):(
            <button onClick={()=>setConfirmClear(true)} style={{display:"flex",alignItems:"center",gap:5,background:"#ef444420",color:"#ef4444",border:"none",borderRadius:8,padding:"7px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600}}><Trash2 size={12}/> Limpar Log</button>
          )}
        </div>
      </div>

      {filtered.length===0?(
        <div style={{...cSt,textAlign:"center",padding:52}}>
          <div className="dg-empty-icon" style={{width:64,height:64,borderRadius:"50%",background:"#64748b20",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:30}}>📋</div>
          <div style={{color:T.text,fontSize:16,fontWeight:600}}>Nenhum registro encontrado</div>
        </div>
      ):(
        <div style={cSt}>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>{["Data/Hora","Usuário","Ação","Detalhes"].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
              <tbody>{filtered.map(l=>{
                const color=ACTION_COLORS[l.action]||"#64748b";
                const dt=new Date(l.ts);
                return (
                  <tr key={l.id} style={{borderBottom:`1px solid ${T.border}50`}}>
                    <td style={{padding:"10px 12px",color:T.muted,whiteSpace:"nowrap",fontSize:12}}>{dt.toLocaleDateString("pt-BR")} {dt.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</td>
                    <td style={{padding:"10px 12px",color:T.text,fontWeight:600,whiteSpace:"nowrap"}}>{l.userName||"—"}{l.role&&<span style={{fontSize:10,color:T.faint,fontWeight:400,marginLeft:5}}>({ROLES[l.role]||l.role})</span>}</td>
                    <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}><span style={{background:color+"20",color,borderRadius:6,padding:"3px 9px",fontSize:11.5,fontWeight:600}}>{ACTION_LABELS[l.action]||l.action}</span></td>
                    <td style={{padding:"10px 12px",color:T.sub,fontSize:12.5}}>{l.details}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Shared UI ────────────────────────────────────────────────
function StatusBadge({s}) {
  const cfg={Pendente:{color:"#f59e0b",icon:<Clock size={11}/>},Aprovado:{color:"#10b981",icon:<CheckCircle size={11}/>},Recusado:{color:"#ef4444",icon:<XCircle size={11}/>}};
  const{color="#64748b",icon=null}=cfg[s]||{};
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 10px",borderRadius:20,fontSize:12,fontWeight:500,background:color+"20",color}}>{icon}{s}</span>;
}

// ── AnimatedNumber: conta suavemente de 0 até o valor final ao entrar em tela ──
function AnimatedNumber({value,format}) {
  const [display,setDisplay]=useState(0);
  const prevRef=useRef(0);
  useEffect(()=>{
    const target=typeof value==="number"?value:0;
    const start=prevRef.current;
    const startTime=performance.now();
    const DURATION=700;
    let raf;
    const tick=(now)=>{
      const t=Math.min(1,(now-startTime)/DURATION);
      const eased=1-Math.pow(1-t,3); // ease-out cubic
      setDisplay(start+(target-start)*eased);
      if(t<1)raf=requestAnimationFrame(tick);
      else prevRef.current=target;
    };
    raf=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[value]);
  if(value==null)return <>—</>;
  return <>{format?format(display):Math.round(display)}</>;
}

// ── Sparkline: mini-gráfico de tendência em SVG, sem dependências ──
function Sparkline({data,color="#3b82f6",width=90,height=28}) {
  if(!data||data.length<2)return <div style={{width,height}}/>;
  const min=Math.min(...data), max=Math.max(...data);
  const range=(max-min)||1;
  const step=width/(data.length-1);
  const pts=data.map((v,i)=>`${(i*step).toFixed(1)},${(height-((v-min)/range)*height).toFixed(1)}`);
  const last=data[data.length-1];
  const lastY=(height-((last-min)/range)*height).toFixed(1);
  return (
    <svg width={width} height={height} style={{overflow:"visible"}}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85"/>
      <circle cx={width} cy={lastY} r="2.5" fill={color}/>
    </svg>
  );
}

// ── HeatmapCalendar: mapa de calor do faturamento diário (incremento real) ──
function HeatmapCalendar({entries,T}) {
  if(!entries||entries.length===0)return null;
  const refDate=new Date(entries[0].date+"T12:00:00");
  const year=refDate.getFullYear(), month=refDate.getMonth();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const firstDow=new Date(year,month,1).getDay(); // 0=Dom

  // incremento diário real (o campo faturamento é acumulado)
  const byDate={};
  entries.forEach((e,i)=>{
    if(e.faturamento==null)return;
    const prev=i>0&&entries[i-1].faturamento!=null?entries[i-1].faturamento:0;
    const d=e.faturamento-prev;
    if(d>=0)byDate[e.date]=d;
  });
  const values=Object.values(byDate);
  const max=values.length?Math.max(...values):0;
  const bucketOf=(v)=>{
    if(v==null)return 0;
    if(max<=0)return 0;
    const r=v/max;
    if(r===0)return 1;
    if(r<0.25)return 1;
    if(r<0.5)return 2;
    if(r<0.75)return 3;
    return 4;
  };
  const BUCKET_COLORS=T.card==="#ffffff"
    ? ["#f1f5f9","#dbeafe","#93c5fd","#3b82f6","#1d4ed8"]
    : ["#1e293b","#1e3a5f","#1e5a8f","#2563eb","#3b82f6"];
  const dowLabels=["D","S","T","Q","Q","S","S"];
  const cells=[];
  for(let i=0;i<firstDow;i++)cells.push(null);
  for(let d=1;d<=daysInMonth;d++){
    const dateStr=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    cells.push({day:d,date:dateStr,val:byDate[dateStr]??null});
  }

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontSize:14,fontWeight:600,color:T.text}}>Mapa de Calor — {monthLabel(entries[0].date)}</div>
        <div style={{display:"flex",alignItems:"center",gap:4,fontSize:10.5,color:T.faint}}>
          Menos
          {BUCKET_COLORS.map((c,i)=><div key={i} style={{width:11,height:11,borderRadius:3,background:c}}/>)}
          Mais
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5,marginBottom:6}}>
        {dowLabels.map((l,i)=><div key={i} style={{textAlign:"center",fontSize:10,color:T.faint,fontWeight:600}}>{l}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5}}>
        {cells.map((c,i)=>{
          if(!c)return <div key={i}/>;
          const bucket=bucketOf(c.val);
          return (
            <div key={i} title={c.val!=null?`${toDisplay(c.date)}: ${fmtRS(c.val)}`:toDisplay(c.date)}
              style={{aspectRatio:"1",borderRadius:6,background:BUCKET_COLORS[bucket],display:"flex",alignItems:"center",justifyContent:"center",fontSize:10.5,fontWeight:600,
                color:bucket>=3?"#fff":T.faint,cursor:c.val!=null?"pointer":"default",transition:"transform .12s"}}
              onMouseEnter={e=>e.currentTarget.style.transform="scale(1.12)"}
              onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
              {c.day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── TopMonthsRanking: melhores meses de todos os tempos por faturamento ──
function TopMonthsRanking({months,T,limit=5}) {
  if(!months||months.length===0)return null;
  const top=[...months].sort((a,b)=>(b.summary.faturamento||0)-(a.summary.faturamento||0)).slice(0,limit);
  const medals=["🥇","🥈","🥉"];
  const maxVal=top[0]?.summary.faturamento||1;
  return (
    <div>
      <div style={{fontSize:14,fontWeight:600,marginBottom:14,color:T.text}}>🏆 Ranking Histórico — Melhores Meses</div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {top.map((m,i)=>{
          const pct=maxVal>0?((m.summary.faturamento||0)/maxVal)*100:0;
          return (
            <div key={m.id} style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:28,fontSize:i<3?18:13,fontWeight:700,color:T.faint,textAlign:"center",flexShrink:0}}>{medals[i]||`${i+1}º`}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12.5,marginBottom:4}}>
                  <span style={{fontWeight:600,color:T.text}}>{m.label}</span>
                  <span style={{color:"#3b82f6",fontWeight:700}}>{fmtRS(m.summary.faturamento)}</span>
                </div>
                <div style={{height:6,background:T.card2,borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:i===0?"#f59e0b":"#3b82f6",borderRadius:3,transition:"width .5s ease"}}/>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── ImportCSVModal: importação de lançamentos em lote via CSV ──
function ImportCSVModal({T,existingEntries,onClose,onImport}) {
  const [raw,setRaw]=useState("");
  const [rows,setRows]=useState(null); // parsed preview
  const [step,setStep]=useState("input"); // input | preview

  const template=()=>exportCSV(
    [["08/07/2026","1500000","12000","890000","3200000","3400000","Exemplo — apague esta linha"]],
    ["Data","Faturamento","Atrasos","Vendas","Prev.Mês","Prev.Próx.Mês","Obs"],
    "modelo_importacao.csv"
  );

  const handleFile=(file)=>{
    const reader=new FileReader();
    reader.onload=(e)=>setRaw(String(e.target.result||""));
    reader.readAsText(file,"utf-8");
  };

  const parse=()=>{
    const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
    if(lines.length===0){toast("Nenhum conteúdo para importar.","error");return;}
    const delim=(lines[0].match(/;/g)||[]).length>=(lines[0].match(/,/g)||[]).length?";":",";
    const dataLines=/data/i.test(lines[0])?lines.slice(1):lines; // pula cabeçalho se detectado
    const parsed=dataLines.map((line,i)=>{
      const cols=line.split(delim).map(c=>c.trim().replace(/^"|"$/g,""));
      const date=parseDisplayDate(cols[0]);
      const fat=parseBRL(cols[1]); const atr=parseBRL(cols[2]); const ven=parseBRL(cols[3]);
      const pm=parseBRL(cols[4]); const ppx=parseBRL(cols[5]); const obs=cols[6]||"";
      const issues=[];
      if(!date)issues.push("Data inválida");
      if(cols[1]&&fat==null)issues.push("Faturamento inválido");
      const exists=existingEntries.some(e=>e.date===date);
      return{line:i+1,date,faturamento:fat,atrasos:atr,vendas:ven,prevMes:pm,prevProxMes:ppx,obs,issues,exists};
    });
    setRows(parsed);
    setStep("preview");
  };

  const validRows=rows?rows.filter(r=>r.issues.length===0):[];
  const confirmImport=()=>{
    onImport(validRows);
    onClose();
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div className="dg-page" style={{width:"100%",maxWidth:680,maxHeight:"85vh",overflowY:"auto",background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:28,boxShadow:"0 20px 50px rgba(0,0,0,.35)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <div style={{fontSize:17,fontWeight:700,color:T.text}}>📥 Importar Lançamentos via CSV</div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:T.muted,cursor:"pointer"}}><X size={20}/></button>
        </div>

        {step==="input"&&(
          <>
            <div style={{fontSize:12.5,color:T.muted,marginBottom:16,lineHeight:1.5}}>
              Envie um arquivo <code>.csv</code> ou cole o conteúdo abaixo. Colunas esperadas, nessa ordem: <strong style={{color:T.text}}>Data (dd/mm/aaaa), Faturamento, Atrasos, Vendas, Prev.Mês, Prev.Próx.Mês, Obs</strong>. Lançamentos com data já existente serão <strong style={{color:T.text}}>atualizados</strong>; os demais serão criados.
            </div>
            <button onClick={template} style={{display:"flex",alignItems:"center",gap:6,background:"transparent",color:"#3b82f6",border:"1px solid #3b82f6",borderRadius:8,padding:"7px 14px",cursor:"pointer",fontSize:12.5,fontWeight:600,marginBottom:16}}>
              <Download size={13}/> Baixar modelo CSV
            </button>
            <div style={{marginBottom:14}}>
              <label style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center",border:`2px dashed ${T.border}`,borderRadius:10,padding:"20px",cursor:"pointer",color:T.muted,fontSize:13}}>
                <Download size={16}/> Escolher arquivo .csv
                <input type="file" accept=".csv,text/csv" style={{display:"none"}} onChange={e=>e.target.files[0]&&handleFile(e.target.files[0])}/>
              </label>
            </div>
            <div style={{fontSize:11,color:T.faint,textAlign:"center",marginBottom:14}}>— ou cole o conteúdo aqui —</div>
            <textarea value={raw} onChange={e=>setRaw(e.target.value)} rows={8} placeholder="Data;Faturamento;Atrasos;Vendas;Prev.Mês;Prev.Próx.Mês;Obs&#10;01/07/2026;150000;5000;90000;3200000;3400000;"
              style={{width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:10,color:T.text,fontSize:12,fontFamily:"monospace",boxSizing:"border-box",resize:"vertical"}}/>
            <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:16}}>
              <button onClick={onClose} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>Cancelar</button>
              <button onClick={parse} disabled={!raw.trim()} style={{display:"flex",alignItems:"center",gap:6,background:raw.trim()?"#3b82f6":T.card2,color:raw.trim()?"#fff":T.faint,border:"none",borderRadius:8,padding:"9px 18px",cursor:raw.trim()?"pointer":"default",fontWeight:600,fontSize:14}}>Analisar</button>
            </div>
          </>
        )}

        {step==="preview"&&rows&&(
          <>
            <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
              <div style={{background:"#10b98120",color:"#10b981",borderRadius:8,padding:"6px 12px",fontSize:12.5,fontWeight:600}}>✓ {validRows.length} válido(s)</div>
              {rows.length-validRows.length>0&&<div style={{background:"#ef444420",color:"#ef4444",borderRadius:8,padding:"6px 12px",fontSize:12.5,fontWeight:600}}>✕ {rows.length-validRows.length} com erro</div>}
              <div style={{background:"#f59e0b20",color:"#f59e0b",borderRadius:8,padding:"6px 12px",fontSize:12.5,fontWeight:600}}>↻ {validRows.filter(r=>r.exists).length} serão atualizados</div>
            </div>
            <div style={{overflowX:"auto",maxHeight:280,overflowY:"auto",border:`1px solid ${T.border}`,borderRadius:8}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead><tr style={{borderBottom:`1px solid ${T.border}`,position:"sticky",top:0,background:T.card}}>
                  {["Linha","Data","Faturamento","Atrasos","Vendas","Status"].map(h=><th key={h} style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:10.5,textTransform:"uppercase"}}>{h}</th>)}
                </tr></thead>
                <tbody>{rows.map(r=>(
                  <tr key={r.line} style={{borderBottom:`1px solid ${T.border}50`,opacity:r.issues.length?0.6:1}}>
                    <td style={{padding:"7px 10px",color:T.faint}}>{r.line}</td>
                    <td style={{padding:"7px 10px",color:T.text}}>{r.date?toDisplay(r.date):"—"}</td>
                    <td style={{padding:"7px 10px",color:T.sub}}>{fmtRS(r.faturamento)}</td>
                    <td style={{padding:"7px 10px",color:T.sub}}>{fmtRS(r.atrasos)}</td>
                    <td style={{padding:"7px 10px",color:T.sub}}>{fmtRS(r.vendas)}</td>
                    <td style={{padding:"7px 10px"}}>
                      {r.issues.length?<span style={{color:"#ef4444",fontSize:11}}>{r.issues.join(", ")}</span>:r.exists?<span style={{color:"#f59e0b",fontSize:11}}>Atualiza</span>:<span style={{color:"#10b981",fontSize:11}}>Novo</span>}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",gap:8,marginTop:16}}>
              <button onClick={()=>{setStep("input");setRows(null);}} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>← Voltar</button>
              <button onClick={confirmImport} disabled={validRows.length===0} style={{display:"flex",alignItems:"center",gap:6,background:validRows.length?"#10b981":T.card2,color:validRows.length?"#fff":T.faint,border:"none",borderRadius:8,padding:"9px 18px",cursor:validRows.length?"pointer":"default",fontWeight:700,fontSize:14}}>
                <Save size={14}/> Importar {validRows.length} lançamento(s)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


function PctBadge({p,inv=false,T}) {
  if(p==null)return <div style={{fontSize:11,color:T.faint,marginTop:6}}>Meta não definida</div>;
  const c=pctColor(p,inv);
  const label=inv?(p<=80?"✓ Abaixo da meta":p<=100?"⚠ Na meta":"✕ Acima da meta"):(p>=100?"✓ Meta atingida":p>=70?"⚠ Em andamento":"✕ Abaixo do esperado");
  const pct=Math.max(0,Math.min(p,100));
  const r=16,circ=2*Math.PI*r;
  const offset=circ*(1-pct/100);
  return (
    <div style={{marginTop:10,display:"flex",alignItems:"center",gap:10}}>
      <svg width="40" height="40" style={{flexShrink:0,transform:"rotate(-90deg)"}}>
        <circle cx="20" cy="20" r={r} fill="none" stroke={T.border} strokeWidth="4"/>
        <circle cx="20" cy="20" r={r} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} style={{transition:"stroke-dashoffset .6s ease"}}/>
      </svg>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:10.5,color:c,fontWeight:500,lineHeight:1.3}}>{label}</div>
        <div style={{fontSize:15,color:c,fontWeight:700}}>{Math.round(Math.min(p,999))}%</div>
      </div>
    </div>
  );
}

// ── SemGauge: anel de progresso pro "semáforo" de ritmo (projeção vs meta) ──
function SemGauge({sem,T,size=36}) {
  if(!sem)return null;
  const pct=Math.max(0,Math.min(sem.ratio*100,100));
  const r=(size-6)/2,circ=2*Math.PI*r,cx=size/2,cy=size/2;
  const offset=circ*(1-pct/100);
  return (
    <div style={{display:"flex",alignItems:"center",gap:8,marginTop:8,padding:"6px 10px",background:sem.color+"12",borderRadius:8}}>
      <svg width={size} height={size} style={{flexShrink:0,transform:"rotate(-90deg)"}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={T.border} strokeWidth="3.5"/>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={sem.color} strokeWidth="3.5" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} style={{transition:"stroke-dashoffset .6s ease"}}/>
        {sem.ratio>=1&&<circle cx={cx} cy={cy} r={r} fill="none" stroke={sem.color} strokeWidth="1" opacity="0.35"/>}
      </svg>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:11,color:sem.color,fontWeight:600}}>{sem.label}</div>
        <div style={{fontSize:10,color:T.faint}}>Projeção: {Math.round(sem.ratio*100)}% da meta</div>
      </div>
    </div>
  );
}

function DeltaCard({label,curr,prev,color,T,inv=false}) {
  const d=calcDelta(curr,prev);
  const good=d==null?null:(inv?!d.up:d.up);
  const gc=good===null?"#64748b":good?"#10b981":"#ef4444";
  const max=Math.max(Math.abs(curr||0),Math.abs(prev||0))||1;
  const currH=curr!=null?Math.max(4,(Math.abs(curr)/max)*38):0;
  const prevH=prev!=null?Math.max(4,(Math.abs(prev)/max)*38):0;
  return (
    <div style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-end"}}>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:11,color:T.muted,marginBottom:6,textTransform:"uppercase",letterSpacing:.4}}>{label}</div>
        <div style={{fontSize:18,fontWeight:700,color}}>{fmtRS(curr)}</div>
        {d!=null ? (
          <div style={{display:"flex",alignItems:"center",gap:4,marginTop:6}}>
            {d.d===0?<Minus size={14} color="#64748b"/>:d.up?<ArrowUpRight size={14} color={gc}/>:<ArrowDownRight size={14} color={gc}/>}
            <span style={{fontSize:12,color:gc,fontWeight:600}}>{d.up?"+":""}{fmtRS(d.d)}</span>
            <span style={{fontSize:11,color:T.faint}}>({d.up?"+":""}{d.pct.toFixed(1)}%)</span>
          </div>
        ):(
          <div style={{fontSize:11,color:T.faint,marginTop:6}}>Sem mês anterior</div>
        )}
        <div style={{fontSize:10,color:T.faint,marginTop:4}}>vs mês anterior</div>
      </div>
      {prev!=null&&curr!=null&&(
        <div style={{display:"flex",alignItems:"flex-end",gap:5,height:42,flexShrink:0}} title={`Anterior: ${fmtRS(prev)} · Atual: ${fmtRS(curr)}`}>
          <div style={{width:9,height:prevH,background:T.border,borderRadius:2,transition:"height .5s ease"}}/>
          <div style={{width:9,height:currH,background:color,borderRadius:2,transition:"height .5s ease"}}/>
        </div>
      )}
    </div>
  );
}

// ── TrendBadge ───────────────────────────────────────────────
function TrendBadge({ entries, T }) {
  const trend = useMemo(() => {
    const d = entries.filter(e => e.faturamento != null);
    if (d.length < 4) return null;
    const h = Math.max(2, Math.floor(d.length / 2));
    const recent = d.slice(-h);
    const older  = d.slice(Math.max(0, d.length - h * 2), d.length - h);
    if (!older.length) return null;
    const avgR = recent.reduce((s, e) => s + e.faturamento, 0) / recent.length;
    const avgO = older.reduce((s, e) => s + e.faturamento, 0) / older.length;
    const pct  = ((avgR - avgO) / avgO) * 100;
    return { pct, up: pct >= 0 };
  }, [entries]);
  if (!trend) return null;
  const c = trend.up ? "#10b981" : "#ef4444";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, padding:"4px 12px",
      background:c+"18", border:`1px solid ${c}`, borderRadius:20 }}>
      {trend.up ? <ArrowUpRight size={13} color={c}/> : <ArrowDownRight size={13} color={c}/>}
      <span style={{ fontSize:12, color:c, fontWeight:600 }}>
        {trend.up?"+":""}{trend.pct.toFixed(1)}% ritmo vs período anterior
      </span>
    </div>
  );
}

// ── Top5Days ──────────────────────────────────────────────────
function Top5Days({ entries, T }) {
  const top5 = useMemo(() => (
    [...entries].filter(e => e.faturamento != null)
      .sort((a, b) => b.faturamento - a.faturamento).slice(0, 5)
  ), [entries]);
  if (top5.length === 0) return null;
  const medals = ["🥇","🥈","🥉","4️⃣","5️⃣"];
  return (
    <div>
      <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:12 }}>
        🏆 Top 5 Melhores Dias do Período
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {top5.map((e, i) => (
          <div key={e.id} style={{ display:"flex", alignItems:"center", gap:12,
            padding:"10px 14px", background:T.card2, borderRadius:8,
            border:`1px solid ${T.border}` }}>
            <span style={{ fontSize:20, flexShrink:0 }}>{medals[i]}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:600, color:T.text }}>{toDisplay(e.date)}</div>
              {e.obs && <div style={{ fontSize:11, color:T.faint, fontStyle:"italic", marginTop:2 }}>{e.obs}</div>}
            </div>
            <div style={{ fontSize:15, fontWeight:700, color:"#3b82f6", flexShrink:0 }}>{fmtRS(e.faturamento)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── DailyChart ───────────────────────────────────────────────
function DailyChart({entries,T,metaFaturamento,extraHols=[],yoyEntries=null}) {
  const [active, setActive] = useState(["faturamento","prevMes"]);
  const [range,  setRange]  = useState(30);
  const [showMeta, setShowMeta] = useState(true);
  const [customFrom,setCustomFrom]=useState("");
  const [customTo,  setCustomTo]  =useState("");
  const toggle = (k) => setActive(p => p.includes(k) ? p.filter(x=>x!==k) : [...p,k]);
  const filtered = range==="custom"
    ? entries.filter(e=>(!customFrom||e.date>=customFrom)&&(!customTo||e.date<=customTo))
    : (range === 0 ? entries : entries.slice(-range));
  const metaVal = parseBRL(metaFaturamento);
  const yoyMap = useMemo(()=>{
    if(!yoyEntries)return null;
    const m={}; yoyEntries.forEach(e=>{m[e.date]=e;}); return m;
  },[yoyEntries]);
  const data = filtered.map((e,idx) => {
    let metaLinha=null;
    if(metaVal&&e.date){
      const d=new Date(e.date+"T12:00:00");
      const wd=getWDInfo(d.getFullYear(),d.getMonth()+1,extraHols,d);
      if(wd.total>0)metaLinha=(metaVal/wd.total)*wd.passed;
    }
    const prev=idx>0?filtered[idx-1]:null;
    const delta=prev&&e.faturamento!=null&&prev.faturamento!=null?e.faturamento-prev.faturamento:null;
    let yoyFat=null;
    if(yoyMap&&e.date){
      const d=new Date(e.date+"T12:00:00");
      const yoyKey=`${d.getFullYear()-1}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      if(yoyMap[yoyKey]?.faturamento!=null)yoyFat=yoyMap[yoyKey].faturamento;
    }
    return { dia:toDisplay(e.date), faturamento:e.faturamento, atrasos:e.atrasos,
      vendas:e.vendas, prevMes:e.prevMes, prevProxMes:e.prevProxMes, metaLinha, delta, yoyFat };
  });
  const RichTooltip=({active,payload,label})=>{
    if(!active||!payload||!payload.length)return null;
    const pt=payload[0]?.payload;
    return (
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",fontSize:12,boxShadow:"0 8px 20px rgba(0,0,0,.25)"}}>
        <div style={{color:T.text,fontWeight:700,marginBottom:6}}>{label}</div>
        {payload.filter(p=>p.dataKey!=="metaLinha").map(p=>(
          <div key={p.dataKey} style={{display:"flex",justifyContent:"space-between",gap:16,color:p.color,marginBottom:2}}>
            <span>{KPI_OPTIONS.find(o=>o.key===p.dataKey)?.label||p.dataKey}</span>
            <span style={{fontWeight:700}}>{fmtRS(p.value)}</span>
          </div>
        ))}
        {pt?.delta!=null&&active===true&&payload.some(p=>p.dataKey==="faturamento")&&(
          <div style={{display:"flex",justifyContent:"space-between",gap:16,color:T.faint,marginTop:4}}>
            <span>Incremento do dia</span>
            <span style={{fontWeight:600,color:pt.delta>=0?"#10b981":"#ef4444"}}>{pt.delta>=0?"+":""}{fmtRS(pt.delta)}</span>
          </div>
        )}
        {pt?.yoyFat!=null&&(
          <div style={{marginTop:6,paddingTop:6,borderTop:`1px dashed ${T.border}`,display:"flex",justifyContent:"space-between",gap:16,color:T.faint}}>
            <span>📅 Mesmo dia, ano anterior</span>
            <span style={{fontWeight:600}}>{fmtRS(pt.yoyFat)}</span>
          </div>
        )}
      </div>
    );
  };
  const RANGES  = [{l:"7d",v:7},{l:"15d",v:15},{l:"30d",v:30},{l:"Tudo",v:0},{l:"Personalizado",v:"custom"}];
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10, flexWrap:"wrap", gap:8 }}>
        <div style={{ fontSize:14, fontWeight:600, color:T.text }}>Evolução por Dia</div>
        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
          {RANGES.map(({l,v}) => (
            <button key={v} onClick={() => setRange(v)} style={{
              padding:"4px 10px", borderRadius:6, fontSize:12, cursor:"pointer",
              background: range===v ? "#3b82f6" : "transparent",
              color:      range===v ? "#fff"    : T.muted,
              border:     `1px solid ${range===v ? "#3b82f6" : T.border}`,
              transition: "all .15s",
            }}>{l}</button>
          ))}
        </div>
      </div>
      {range==="custom"&&(
        <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:14,flexWrap:"wrap"}}>
          <input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)} style={{background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"6px 10px",color:T.text,fontSize:12.5}}/>
          <span style={{fontSize:12,color:T.faint}}>até</span>
          <input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)} style={{background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"6px 10px",color:T.text,fontSize:12.5}}/>
          {(customFrom||customTo)&&<button onClick={()=>{setCustomFrom("");setCustomTo("");}} style={{background:"transparent",border:"none",color:T.faint,fontSize:12,cursor:"pointer",textDecoration:"underline"}}>Limpar</button>}
        </div>
      )}
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
        {KPI_OPTIONS.map(({key,label,color}) => {
          const on = active.includes(key);
          return (
            <button key={key} onClick={() => toggle(key)} style={{
              display:"flex", alignItems:"center", gap:5, padding:"5px 12px",
              borderRadius:20, fontSize:12, fontWeight:600, cursor:"pointer",
              background: on?color+"25":"transparent", color:on?color:T.faint,
              border:`1.5px solid ${on?color:T.border}`, transition:"all .15s",
            }}>
              <span style={{ width:8,height:8,borderRadius:"50%",background:on?color:T.border,display:"inline-block",flexShrink:0 }}/>{label}
            </button>
          );
        })}
        {metaVal>0&&(
          <button onClick={()=>setShowMeta(!showMeta)} style={{
            display:"flex", alignItems:"center", gap:5, padding:"5px 12px",
            borderRadius:20, fontSize:12, fontWeight:600, cursor:"pointer",
            background: showMeta?"#f59e0b25":"transparent", color:showMeta?"#f59e0b":T.faint,
            border:`1.5px dashed ${showMeta?"#f59e0b":T.border}`, transition:"all .15s",
          }}>
            <span style={{ width:8,height:8,borderRadius:"50%",background:showMeta?"#f59e0b":T.border,display:"inline-block",flexShrink:0 }}/>Meta Prorata
          </button>
        )}
      </div>
      {active.length===0 ? (
        <div style={{textAlign:"center",padding:"32px 0",color:T.faint,fontSize:13}}>Selecione ao menos um KPI.</div>
      ):(
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={data}>
            <defs>{KPI_OPTIONS.map(({key,color})=>(
              <linearGradient key={key} id={`g_${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={color} stopOpacity={0.25}/><stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            ))}</defs>
            <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
            <XAxis dataKey="dia" tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>"R$"+(v>=1000000?(v/1000000).toFixed(1)+"M":(v/1000).toFixed(0)+"k")}/>
            <Tooltip content={<RichTooltip/>}/>
            <Legend wrapperStyle={{color:T.sub,fontSize:12}} formatter={n=>n==="metaLinha"?"Meta Prorata":(KPI_OPTIONS.find(o=>o.key===n)?.label||n)}/>
            {KPI_OPTIONS.filter(o=>active.includes(o.key)).map(({key,color})=>(
              <Area key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={2} fill={`url(#g_${key})`} dot={{fill:color,r:4}} activeDot={{r:6}}/>
            ))}
            {showMeta&&metaVal>0&&(
              <Line type="monotone" dataKey="metaLinha" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 4" dot={false} activeDot={{r:5}} connectNulls/>
            )}
            {data.length>10&&(
              <Brush dataKey="dia" height={24} stroke="#3b82f6" fill={T.card2} travellerWidth={9}
                tickFormatter={()=>""} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      )}
      {data.length>10&&<div style={{fontSize:10.5,color:T.faint,textAlign:"center",marginTop:4}}>🔍 Arraste as bordas da barra abaixo do gráfico pra dar zoom no período</div>}
    </div>
  );
}

// ── AtrasoChart ──────────────────────────────────────────────
function AtrasoChart({entries,metaValue,T}) {
  const data=entries.map(e=>({dia:toDisplay(e.date),atrasos:e.atrasos}));
  const latest=entries.length>0?entries[entries.length-1]:null;
  const isOver=metaValue!=null&&latest?.atrasos!=null&&latest.atrasos>metaValue;
  const ttStyle={background:T.card,border:`1px solid ${T.border}`,borderRadius:8,color:T.text};
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:8}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <AlertTriangle size={16} color="#ef4444"/>
          <div style={{fontSize:14,fontWeight:600,color:T.text}}>Evolução de Atrasos</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {metaValue!=null&&<span style={{fontSize:12,color:T.muted}}>Meta: <strong style={{color:"#f59e0b"}}>{fmtRS(metaValue)}</strong></span>}
          {metaValue!=null&&(isOver
            ?<div style={{display:"flex",alignItems:"center",gap:5,padding:"4px 12px",background:"#ef444420",border:"1px solid #ef4444",borderRadius:20}}><AlertTriangle size={12} color="#ef4444"/><span style={{fontSize:12,color:"#ef4444",fontWeight:600}}>Acima da meta!</span></div>
            :<div style={{display:"flex",alignItems:"center",gap:5,padding:"4px 12px",background:"#10b98120",border:"1px solid #10b981",borderRadius:20}}><CheckCircle size={12} color="#10b981"/><span style={{fontSize:12,color:"#10b981",fontWeight:600}}>Dentro da meta</span></div>
          )}
        </div>
      </div>
      {data.length===0 ? (
        <div style={{textAlign:"center",padding:"24px 0",color:T.faint,fontSize:13}}>Sem dados de atrasos lançados.</div>
      ):(
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="gAtr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
            <XAxis dataKey="dia" tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>"R$"+(v>=1000000?(v/1000000).toFixed(1)+"M":(v/1000).toFixed(0)+"k")}/>
            <Tooltip formatter={v=>[fmtRS(v),"Atrasos"]} contentStyle={ttStyle} labelStyle={{color:T.sub}}/>
            {metaValue!=null&&<ReferenceLine y={metaValue} stroke="#f59e0b" strokeDasharray="5 3" strokeWidth={2} label={{value:`Meta: ${fmtRS(metaValue)}`,fill:"#f59e0b",fontSize:11,position:"insideTopRight"}}/>}
            <Area type="monotone" dataKey="atrasos" stroke="#ef4444" strokeWidth={2} fill="url(#gAtr)" dot={{fill:"#ef4444",r:4}} activeDot={{r:6}}/>
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ── WeekdayChart (NEW) ───────────────────────────────────────
function WeekdayChart({entries,T}) {
  const names=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const byDay={};
  entries.forEach(e=>{
    if(e.faturamento==null)return;
    const dow=new Date(e.date+"T12:00:00").getDay();
    if(!byDay[dow])byDay[dow]={count:0,total:0};
    byDay[dow].count++;byDay[dow].total+=e.faturamento;
  });
  const data=[1,2,3,4,5].map(d=>({dia:names[d],media:byDay[d]?Math.round(byDay[d].total/byDay[d].count):0,n:byDay[d]?.count||0}));
  const hasAny=data.some(d=>d.media>0);
  const ttStyle={background:T.card,border:`1px solid ${T.border}`,borderRadius:8,color:T.text};
  return (
    <div>
      <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:14}}>⚡ Ritmo por Dia da Semana</div>
      {!hasAny ? (
        <div style={{textAlign:"center",padding:"28px 0",color:T.faint,fontSize:13}}>Lance dados em múltiplos dias para ver o padrão semanal.</div>
      ):(
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} barSize={36}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
            <XAxis dataKey="dia" tick={{fill:T.muted,fontSize:12}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>"R$"+(v>=1000000?(v/1000000).toFixed(1)+"M":(v/1000).toFixed(0)+"k")}/>
            <Tooltip formatter={(v,_,p)=>[fmtRS(v),`Média (${p.payload.n} dia${p.payload.n!==1?"s":""})`]} contentStyle={ttStyle} labelStyle={{color:T.sub}}/>
            <Bar dataKey="media" radius={[4,4,0,0]}>
              {data.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ── ProductMixPie (NEW) ──────────────────────────────────────
function ProductMixPie({produtos,T}) {
  const data=produtos.filter(p=>p.rs&&p.rs>0);
  const totalRS=data.reduce((s,p)=>s+(p.rs||0),0);
  const ttStyle={background:T.card,border:`1px solid ${T.border}`,borderRadius:8,color:T.text};
  if(data.length===0)return <div style={{textAlign:"center",padding:"24px 0",color:T.faint,fontSize:13}}>Sem dados de faturamento por produto.</div>;
  return (
    <div>
      <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:14}}>Mix de Produtos — Participação no Faturamento</div>
      <div style={{display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}}>
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie data={data} dataKey="rs" nameKey="tipo" cx="50%" cy="50%" outerRadius={90} innerRadius={46}>
              {data.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
            </Pie>
            <Tooltip formatter={v=>[fmtRS(v),"Faturado"]} contentStyle={ttStyle}/>
          </PieChart>
        </ResponsiveContainer>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:7}}>
          {data.map((p,i)=>{
            const pct=totalRS>0?((p.rs/totalRS)*100):0;
            return (
              <div key={p.tipo} style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:COLORS[i%COLORS.length],flexShrink:0}}/>
                <div style={{flex:1,fontSize:12,color:T.text,fontWeight:500}}>{p.tipo}</div>
                <div style={{fontSize:12,fontWeight:600,color:COLORS[i%COLORS.length]}}>{fmtRS(p.rs)}</div>
                <div style={{fontSize:11,color:T.muted,minWidth:38,textAlign:"right"}}>{pct.toFixed(1)}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── ProductRanking (NEW) ─────────────────────────────────────
function ProductRanking({current,previous,prodMetas,T}) {
  if(!current?.produtos||current.produtos.length===0)return null;
  const sorted=[...current.produtos].filter(p=>p.rs!=null||p.kg!=null).sort((a,b)=>(b.rs||0)-(a.rs||0));
  const totalRS=sorted.reduce((s,p)=>s+(p.rs||0),0);
  return (
    <div>
      <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:14}}>🏆 Ranking de Produtos</div>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
          <thead>
            <tr style={{borderBottom:`1px solid ${T.border}`}}>
              {["#","Produto","Fat. R$","Fat. KG","% do Total","vs Mês Ant.","Meta R$","% Meta"].map(h=>(
                <th key={h} style={{padding:"9px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.4,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p,i)=>{
              const pct=totalRS>0?((p.rs||0)/totalRS*100):0;
              const prevP=previous?.produtos?.find(x=>x.tipo===p.tipo);
              const delta=calcDelta(p.rs,prevP?.rs);
              const meta=parseBRL(prodMetas?.[p.tipo]??"");
              const pctMeta=meta&&p.rs?(p.rs/meta*100):null;
              const mc=pctColor(pctMeta,false);
              return (
                <tr key={p.tipo} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"11px 12px",color:T.faint,fontWeight:800,fontSize:15}}>{i+1}</td>
                  <td style={{padding:"11px 12px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:10,height:10,borderRadius:"50%",background:COLORS[i%COLORS.length],flexShrink:0}}/>
                      <span style={{color:T.text,fontWeight:500}}>{p.tipo}</span>
                    </div>
                  </td>
                  <td style={{padding:"11px 12px",color:COLORS[i%COLORS.length],fontWeight:600}}>{fmtRS(p.rs)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtN(p.kg)} kg</td>
                  <td style={{padding:"11px 12px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:Math.max(pct/1.2,2)+"%",maxWidth:50,height:6,background:COLORS[i%COLORS.length],borderRadius:3,flexShrink:0}}/>
                      <span style={{color:T.muted,fontSize:12}}>{pct.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td style={{padding:"11px 12px"}}>
                    {delta!=null ? (
                      <div style={{display:"flex",alignItems:"center",gap:4}}>
                        {delta.up?<ArrowUpRight size={13} color="#10b981"/>:<ArrowDownRight size={13} color="#ef4444"/>}
                        <span style={{fontSize:12,color:delta.up?"#10b981":"#ef4444",fontWeight:600}}>{delta.up?"+":""}{delta.pct.toFixed(1)}%</span>
                      </div>
                    ):<span style={{fontSize:12,color:T.faint}}>—</span>}
                  </td>
                  <td style={{padding:"11px 12px",color:T.muted,fontSize:12}}>{meta?fmtRS(meta):"—"}</td>
                  <td style={{padding:"11px 12px"}}>
                    {pctMeta!=null ? (
                      <div>
                        <div style={{fontSize:12,color:mc,fontWeight:600,marginBottom:3}}>{pctMeta.toFixed(0)}%</div>
                        <div style={{background:T.border,borderRadius:3,height:4,width:56}}>
                          <div style={{width:Math.min(pctMeta,100)+"%",height:"100%",borderRadius:3,background:mc}}/>
                        </div>
                      </div>
                    ):<span style={{fontSize:12,color:T.faint}}>—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── DiasUteisProjecao ────────────────────────────────────────
function DiasUteisProjecao({entries,metaFaturamento,T,extraHols=[]}) {
  if(entries.length===0)return null;
  const latest=entries[entries.length-1];
  const d=new Date((latest.date||today())+"T12:00:00");
  const wd=getWDInfo(d.getFullYear(),d.getMonth()+1,extraHols,d);
  const fat=latest.faturamento;
  const meta=parseBRL(metaFaturamento);
  let dailyAvg=null,projecao=null,neededPerDay=null;
  if(fat!=null&&wd.passed>0){dailyAvg=fat/wd.passed;projecao=dailyAvg*wd.total;if(meta&&wd.remaining>0)neededPerDay=(meta-fat)/wd.remaining;}
  const pctDias=(wd.passed/wd.total)*100;
  const pctProj=meta&&projecao?(projecao/meta)*100:null;
  const projColor=pctProj==null?"#64748b":pctProj>=100?"#10b981":pctProj>=80?"#f59e0b":"#ef4444";
  const sem=calcSem(projecao,meta);
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  return (
    <div className="dg-grid dg-grid-2" style={{display:"grid",gap:14,marginBottom:16}}>
      <div style={cSt}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div>
            <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>Dias Úteis do Mês</div>
            <div style={{fontSize:22,fontWeight:700,color:T.text}}>{wd.passed} <span style={{fontSize:14,color:T.muted,fontWeight:400}}>/ {wd.total} dias</span></div>
          </div>
          <div style={{background:"#3b82f620",borderRadius:8,padding:7}}><Calendar size={15} color="#3b82f6"/></div>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:T.muted,marginBottom:6}}>
          <span>{wd.passed} passados</span><span style={{color:"#f59e0b"}}>{wd.remaining} restantes</span>
        </div>
        <div style={{background:T.border,borderRadius:4,height:8}}>
          <div style={{width:pctDias+"%",height:"100%",borderRadius:4,background:"linear-gradient(90deg,#3b82f6,#06b6d4)"}}/>
        </div>
        {dailyAvg!=null&&(
          <div style={{marginTop:12,padding:"10px 12px",background:T.card2,borderRadius:8,fontSize:13}}>
            <span style={{color:T.muted}}>Média diária: </span><strong style={{color:"#3b82f6"}}>{fmtRS(dailyAvg)}/dia útil</strong>
          </div>
        )}
      </div>
      <div style={{...cSt,borderLeft:`4px solid ${projColor}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12,gap:16}}>
          <div>
            <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>Projeção de Fechamento</div>
            <div style={{fontSize:22,fontWeight:700,color:projColor}}>{projecao!=null?fmtRS(projecao):"—"}</div>
            {meta!=null&&<div style={{fontSize:11,color:T.faint,marginTop:2}}>Meta: {fmtRS(meta)}</div>}
          </div>
          {sem&&(()=>{
            const pct=Math.max(0,Math.min(sem.ratio*100,100));
            const r=25,circ=2*Math.PI*r,size=60;
            const offset=circ*(1-pct/100);
            return (
              <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
                <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
                  <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.border} strokeWidth="5"/>
                  <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={sem.color} strokeWidth="5" strokeLinecap="round"
                    strokeDasharray={circ} strokeDashoffset={offset} style={{transition:"stroke-dashoffset .6s ease"}}/>
                </svg>
                <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:sem.color}}>{Math.round(sem.ratio*100)}%</div>
              </div>
            );
          })()}
        </div>
        {sem&&<div style={{fontSize:12,fontWeight:600,color:sem.color,marginBottom:meta!=null&&projecao!=null?10:0}}>{sem.label}</div>}
        {neededPerDay!=null&&(
          <div style={{marginTop:12,padding:"10px 12px",background:neededPerDay>0?"#ef444415":"#10b98115",borderRadius:8,fontSize:13}}>
            <span style={{color:T.muted}}>Necessário/dia restante: </span>
            <strong style={{color:neededPerDay>0?"#ef4444":"#10b981"}}>{fmtRS(Math.max(neededPerDay,0))}</strong>
          </div>
        )}
        {meta==null&&<div style={{fontSize:12,color:T.faint,marginTop:8}}>Configure uma meta para ver a comparação.</div>}
      </div>
    </div>
  );
}

// ── PresentMode ──────────────────────────────────────────────
function PresentMode({onExit}) {
  const [entries,setEntries]=useState([]);
  const [metasByMonth,setMetasByMonth]=useState({});
  const [holidays,setHolidays]=useState([]);
  const [loading,setLoading]=useState(true);
  const [slide,setSlide]=useState(0);
  const [isFullscreen,setIsFullscreen]=useState(false);
  const T=THEMES.dark;
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("diario_entries");if(r)setEntries(JSON.parse(r.value));}catch(_){}
      let mbm={};
      try{const r=await window.storage.get("diario_metas_by_month");if(r)mbm=JSON.parse(r.value);}catch(_){}
      if(Object.keys(mbm).length===0){try{const m=await window.storage.get("diario_metas");if(m)mbm={default:JSON.parse(m.value)};}catch(_){}}
      setMetasByMonth(mbm);
      try{const h=await window.storage.get("custom_holidays");if(h)setHolidays(JSON.parse(h.value));}catch(_){}
      setLoading(false);
    })();
    const fn=(e)=>{if(e.key==="Escape")onExit();};
    window.addEventListener("keydown",fn);
    const fsChange=()=>setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange",fsChange);
    return()=>{window.removeEventListener("keydown",fn);document.removeEventListener("fullscreenchange",fsChange);};
  },[]);
  const latest=entries.length>0?entries[entries.length-1]:null;
  const activeMonth=latest?latest.date.slice(0,7):today().slice(0,7);
  const metas=metasByMonth[activeMonth]||metasByMonth.default||EMPTY_METAS;
  const extraHols=holidays.map(h=>h.date);
  const metaFat=parseBRL(metas.faturamento);
  let projecao=null,wd=null;
  if(latest?.faturamento&&latest?.date){
    const dd=new Date(latest.date+"T12:00:00");
    wd=getWDInfo(dd.getFullYear(),dd.getMonth()+1,extraHols,dd);
    if(wd.passed>0)projecao=(latest.faturamento/wd.passed)*wd.total;
  }
  const sem=calcSem(projecao,metaFat);
  const kpiDefs=[
    {title:"Faturamento Acumulado",val:latest?.faturamento,color:"#3b82f6",emoji:"💰"},
    {title:"Atrasos",              val:latest?.atrasos,    color:"#ef4444",emoji:"⏰"},
    {title:"Vendas Acumuladas",    val:latest?.vendas,     color:"#10b981",emoji:"🛒"},
    {title:"Prev. Fat. Mês",       val:latest?.prevMes,    color:"#8b5cf6",emoji:"📈"},
    {title:"Prev. Fat. Próx. Mês", val:latest?.prevProxMes,color:"#06b6d4",emoji:"🔮"},
  ];

  // ── Rotação automática de telas (modo TV/kiosk) ──
  const SLIDES=[
    {id:"kpis",label:"KPIs"},
    ...(entries.length>1?[{id:"evolucao",label:"Evolução"}]:[]),
    ...(entries.length>2?[{id:"heatmap",label:"Mapa de Calor"}]:[]),
  ];
  useEffect(()=>{
    if(SLIDES.length<=1)return;
    const t=setInterval(()=>setSlide(s=>(s+1)%SLIDES.length),15000);
    return()=>clearInterval(t);
  },[SLIDES.length]);
  useEffect(()=>{ if(slide>=SLIDES.length)setSlide(0); },[SLIDES.length]);

  const toggleFullscreen=()=>{
    if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});
    else document.exitFullscreen?.().catch(()=>{});
  };

  return (
    <div className="dg-present" style={{position:"fixed",inset:0,background:"#080e1a",zIndex:9999,display:"flex",flexDirection:"column",padding:36,overflowY:"auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:28}}>
        <div>
          <div style={{fontSize:26,fontWeight:800,color:"#f1f5f9",letterSpacing:-0.5}}>Dashboard Gerencial</div>
          <div style={{fontSize:13,color:"#64748b",marginTop:4,textTransform:"capitalize"}}>{getDynDate()}</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {SLIDES.length>1&&(
            <div style={{display:"flex",gap:6}}>
              {SLIDES.map((s,i)=>(
                <button key={s.id} onClick={()=>setSlide(i)} title={s.label} style={{
                  width:i===slide?24:8,height:8,borderRadius:4,border:"none",cursor:"pointer",
                  background:i===slide?"#3b82f6":"#334155",transition:"all .3s ease",
                }}/>
              ))}
            </div>
          )}
          <button onClick={toggleFullscreen} style={{display:"flex",alignItems:"center",gap:6,background:"#1e293b",color:"#94a3b8",border:"1px solid #334155",borderRadius:10,padding:"10px 14px",cursor:"pointer",fontSize:14}}>
            <Maximize2 size={15}/> {isFullscreen?"Sair da Tela Cheia":"Tela Cheia"}
          </button>
          <button onClick={onExit} style={{display:"flex",alignItems:"center",gap:6,background:"#1e293b",color:"#94a3b8",border:"1px solid #334155",borderRadius:10,padding:"10px 18px",cursor:"pointer",fontSize:14}}>
            <X size={16}/> Sair
          </button>
        </div>
      </div>
      {loading ? (
        <div style={{color:"#64748b",textAlign:"center",marginTop:80,fontSize:16}}>Carregando...</div>
      ):SLIDES[slide]?.id==="evolucao"?(
        <div className="dg-page" style={{background:"#1e293b",border:"1px solid #334155",borderRadius:14,padding:24,flex:1}}>
          <DailyChart entries={entries} T={T} metaFaturamento={metas.faturamento} extraHols={extraHols}/>
        </div>
      ):SLIDES[slide]?.id==="heatmap"?(
        <div className="dg-page" style={{background:"#1e293b",border:"1px solid #334155",borderRadius:14,padding:24,flex:1}}>
          <HeatmapCalendar entries={entries} T={T}/>
        </div>
      ):(
        <div className="dg-page">
          <div className="dg-grid dg-grid-5" style={{display:"grid",gap:16,marginBottom:20}}>
            {kpiDefs.map(({title,val,color,emoji})=>(
              <div key={title} style={{background:"#1e293b",border:`1px solid #334155`,borderTop:`4px solid ${color}`,borderRadius:14,padding:24}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                  <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:.8}}>{title}</div>
                  <div style={{background:color+"30",borderRadius:8,padding:7,display:"flex",alignItems:"center",justifyContent:"center",width:30,height:30}}><span style={{fontSize:17,lineHeight:1}}>{emoji}</span></div>
                </div>
                <div style={{fontSize:26,fontWeight:800,color:val!=null?color:"#334155"}}>{val!=null?fmtRS(val):"—"}</div>
                <div style={{fontSize:11,color:"#475569",marginTop:8}}>{latest?`Até ${toDisplay(latest.date)}`:"Sem dados"}</div>
              </div>
            ))}
          </div>
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:16}}>
            <div style={{background:"#1e293b",border:"1px solid #334155",borderLeft:"4px solid #3b82f6",borderRadius:14,padding:24}}>
              <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:.8,marginBottom:12}}>Projeção de Fechamento</div>
              <div style={{fontSize:30,fontWeight:800,color:"#3b82f6"}}>{projecao!=null?fmtRS(projecao):"—"}</div>
              {sem&&<div style={{fontSize:14,color:sem.color,fontWeight:600,marginTop:8}}>{sem.emoji} {sem.label}</div>}
              {metaFat&&projecao&&(
                <>
                  <div style={{fontSize:13,color:"#64748b",marginTop:8,marginBottom:6}}>Meta: {fmtRS(metaFat)} · {((projecao/metaFat)*100).toFixed(1)}%</div>
                  <div style={{background:"#334155",borderRadius:4,height:6}}>
                    <div style={{width:Math.min((projecao/metaFat)*100,100)+"%",height:"100%",borderRadius:4,background:projecao>=metaFat?"#10b981":"#3b82f6"}}/>
                  </div>
                </>
              )}
            </div>
            <div style={{background:"#1e293b",border:"1px solid #334155",borderRadius:14,padding:24}}>
              <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:.8,marginBottom:12}}>Dias Úteis do Mês</div>
              {wd ? (
                <>
                  <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:12}}>
                    <div style={{fontSize:30,fontWeight:800,color:"#f1f5f9"}}>{wd.passed}</div>
                    <div style={{fontSize:15,color:"#64748b"}}>/ {wd.total} úteis</div>
                  </div>
                  <div style={{background:"#334155",borderRadius:4,height:8,marginBottom:10}}>
                    <div style={{width:`${(wd.passed/wd.total)*100}%`,height:"100%",borderRadius:4,background:"linear-gradient(90deg,#3b82f6,#06b6d4)"}}/>
                  </div>
                  <div style={{fontSize:13,color:"#f59e0b"}}>{wd.remaining} dias úteis restantes</div>
                </>
              ):(
                <div style={{fontSize:13,color:"#475569"}}>Lance dados para calcular.</div>
              )}
            </div>
            <div style={{background:"#1e293b",border:"1px solid #334155",borderRadius:14,padding:24}}>
              <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:.8,marginBottom:12}}>Último Lançamento</div>
              {latest ? (
                <>
                  <div style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:8}}>{toDisplay(latest.date)}</div>
                  {latest.obs&&<div style={{fontSize:12,color:"#94a3b8",fontStyle:"italic",marginTop:8,borderLeft:"2px solid #334155",paddingLeft:10}}>{latest.obs}</div>}
                </>
              ):(
                <div style={{fontSize:13,color:"#475569"}}>Sem dados lançados.</div>
              )}
            </div>
          </div>
        </div>
      )}
      <div style={{marginTop:"auto",textAlign:"center",color:"#334155",fontSize:12,paddingTop:24}}>
        Pressione <kbd style={{background:"#1e293b",border:"1px solid #334155",borderRadius:4,padding:"2px 6px",color:"#64748b"}}>ESC</kbd> para sair {SLIDES.length>1&&"· Rotação automática a cada 15s"}
      </div>
    </div>
  );
}

// ── HomePage ─────────────────────────────────────────────────
function HomePage({T,onNavigate}) {
  const [daily,  setDaily]  =useState([]);
  const [metasByMonth,setMetasByMonth]=useState({});
  const [closed, setClosed] =useState([]);
  const [produtosByMonth,setProdutosByMonth]=useState({});
  const [loading,setLoading]=useState(true);
  const [cardOrder,setCardOrder]=useState(null); // array de labels, ordem preferida do usuário
  const [dragId,   setDragId]   =useState(null);
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("diario_entries");if(r)setDaily(JSON.parse(r.value));}catch(_){}
      let mbm={};
      try{const r=await window.storage.get("diario_metas_by_month");if(r)mbm=JSON.parse(r.value);}catch(_){}
      if(Object.keys(mbm).length===0){try{const m=await window.storage.get("diario_metas");if(m)mbm={default:JSON.parse(m.value)};}catch(_){}}
      setMetasByMonth(mbm);
      try{const r=await window.storage.get("closed_months");if(r)setClosed(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("diario_produtos_mensais");if(r)setProdutosByMonth(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("home_card_order");if(r)setCardOrder(JSON.parse(r.value));}catch(_){}
      setLoading(false);
    })();
  },[]);
  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-4" style={{display:"grid",gap:14,marginBottom:16}}>
        {Array.from({length:4}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
      <div style={{marginBottom:16}}><SkeletonChart T={T}/></div>
    </div>
  );

  const latest=daily.length>0?daily[daily.length-1]:null;
  const activeMonth=latest?latest.date.slice(0,7):today().slice(0,7);
  const metas=metasByMonth[activeMonth]||metasByMonth.default||EMPTY_METAS;
  const metaAtr=parseBRL(metas.atrasos);
  const atrasoAlt=metaAtr!=null&&latest?.atrasos!=null&&latest.atrasos>metaAtr;
  const lastClosed=closed.length>0?closed[closed.length-1]:null;
  const prevFat=lastClosed?.summary?.faturamento;
  const prevVendas=lastClosed?.summary?.vendas;
  const currFat=latest?.faturamento;
  const currVendas=latest?.vendas;
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};

  // Mix de produtos do mês fechado mais recente que tiver produtos lançados
  const mixMonthKey=[...Object.keys(produtosByMonth)].filter(k=>produtosByMonth[k]?.length>0).sort().slice(-1)[0];
  const mixProdutos=mixMonthKey?(()=>{
    const rows=produtosByMonth[mixMonthKey];
    return MATERIAIS.map(m=>{
      const rs=rows.filter(r=>r.material===m).reduce((s,r)=>s+(parseBRL(r.faturadoRS)||0),0);
      const kg=rows.filter(r=>r.material===m).reduce((s,r)=>s+(parseBRL(r.faturadoKG)||0),0);
      return rs||kg?{tipo:m,rs,kg}:null;
    }).filter(Boolean);
  })():[];

  // Lembrete: existe lançamento de um mês anterior ao atual que ainda não foi fechado?
  const monthNotClosed=latest&&activeMonth<today().slice(0,7)?activeMonth:null;

  // Sparklines: para campos acumulados, usamos o incremento diário real (não o valor bruto)
  const deltaSeries=(field)=>daily.map((e,i)=>{
    if(e[field]==null)return null;
    const prev=i>0&&daily[i-1][field]!=null?daily[i-1][field]:0;
    const d=e[field]-prev; return d>=0?d:null;
  }).filter(v=>v!=null).slice(-14);
  const fatSpark=deltaSeries("faturamento");
  const venSpark=deltaSeries("vendas");
  const atrSpark=daily.filter(e=>e.atrasos!=null).slice(-14).map(e=>e.atrasos);

  // Resumo do Dia: só aparece quando o último lançamento é de hoje
  const isToday=latest?.date===today();
  const fatSparkFull=deltaSeries("faturamento"); // reaproveita, já tem só valores válidos
  const venSparkFull=deltaSeries("vendas");
  const todayFatDelta=isToday&&fatSparkFull.length>0?fatSparkFull[fatSparkFull.length-1]:null;
  const todayVenDelta=isToday&&venSparkFull.length>0?venSparkFull[venSparkFull.length-1]:null;
  const week7=fatSparkFull.slice(-7);

  const summaryCards=[
    {label:"Faturamento Acumulado",val:currFat,       color:"#3b82f6",emoji:"💰",   sub:latest?`Até ${toDisplay(latest.date)}`:"Sem lançamentos",isRS:true,spark:fatSpark,glow:false},
    {label:"Atrasos",               val:latest?.atrasos,color:atrasoAlt?"#ef4444":"#10b981",emoji:"⏰",sub:atrasoAlt?"⚠ Acima da meta":"✓ Dentro da meta",isRS:true,spark:atrSpark,glow:latest!=null&&!atrasoAlt},
    {label:"Vendas Acumuladas",     val:currVendas,   color:"#10b981",emoji:"🛒",  sub:latest?`Até ${toDisplay(latest.date)}`:"Sem lançamentos",isRS:true,spark:venSpark,glow:false},
    {label:"Meses Fechados",        val:closed.length,color:"#8b5cf6",emoji:"🗂️",        sub:"no histórico",isRS:false,spark:null,glow:false},
  ].sort((a,b)=>{
    if(!cardOrder)return 0;
    const ia=cardOrder.indexOf(a.label),ib=cardOrder.indexOf(b.label);
    if(ia===-1&&ib===-1)return 0; if(ia===-1)return 1; if(ib===-1)return -1;
    return ia-ib;
  });
  const reorderCards=async(fromLabel,toLabel)=>{
    if(fromLabel===toLabel)return;
    const labels=summaryCards.map(c=>c.label);
    const from=labels.indexOf(fromLabel),to=labels.indexOf(toLabel);
    const next=[...labels]; next.splice(from,1); next.splice(to,0,fromLabel);
    setCardOrder(next);
    try{await window.storage.set("home_card_order",JSON.stringify(next));}catch(_){}
  };
  const quickLinks=[
    {id:"diario",    label:"Fechamento Diário", emoji:"📊",  color:"#3b82f6", desc:"Lançar KPIs e fechar o mês"},
    {id:"fechados",  label:"Meses Fechados",    emoji:"🗄️",    color:"#8b5cf6", desc:"Histórico de meses arquivados"},
    {id:"biblioteca",label:"Biblioteca",        emoji:"📚",    color:"#06b6d4", desc:"Ferramentas e tabelas técnicas"},
  ];

  return (
    <>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:22,fontWeight:700,color:T.text,marginBottom:4}}>{getGreeting()}! 👋</div>
        <div style={{fontSize:14,color:T.muted,textTransform:"capitalize"}}>{getDynDate()}</div>
      </div>

      {monthNotClosed&&(
        <div onClick={()=>onNavigate("diario")} style={{display:"flex",alignItems:"center",gap:12,background:"#f59e0b15",border:"1px solid #f59e0b50",borderRadius:10,padding:"14px 16px",marginBottom:20,cursor:"pointer"}}>
          <span style={{fontSize:22,flexShrink:0}}>⏰</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13.5,fontWeight:600,color:"#f59e0b"}}>{monthLabel(monthNotClosed+"-01")} já terminou e ainda não foi fechado</div>
            <div style={{fontSize:12,color:T.muted,marginTop:2}}>Vá até o Fechamento Diário e use "Fechar Mês" para arquivar os dados.</div>
          </div>
          <span style={{fontSize:12,color:"#f59e0b",fontWeight:600,flexShrink:0}}>Resolver →</span>
        </div>
      )}

      {atrasoAlt&&(
        <div style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",background:"#ef444415",border:"1px solid #ef4444",borderRadius:10,marginBottom:20}}>
          <AlertTriangle size={18} color="#ef4444"/>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600,color:"#ef4444"}}>⚠ Atrasos acima da meta!</div>
            <div style={{fontSize:12,color:T.muted}}>O valor de atrasos atual ultrapassou a meta configurada.</div>
          </div>
          <button onClick={()=>onNavigate("diario")} style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:8,padding:"6px 14px",cursor:"pointer",fontSize:13,fontWeight:600,flexShrink:0}}>Ver</button>
        </div>
      )}

      {isToday&&(
        <div style={{background:"linear-gradient(135deg,#3b82f6 0%,#1d4ed8 100%)",borderRadius:16,padding:24,marginBottom:20,boxShadow:"0 12px 32px rgba(59,130,246,.28)",color:"#fff"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16}}>
            <div>
              <div style={{fontSize:12,opacity:.85,textTransform:"uppercase",letterSpacing:.6,marginBottom:4}}>✨ Resumo do Dia</div>
              <div style={{fontSize:17,fontWeight:700,marginBottom:14,textTransform:"capitalize"}}>{getDynDate()}</div>
              <div style={{display:"flex",gap:28,flexWrap:"wrap"}}>
                <div>
                  <div style={{fontSize:11,opacity:.8,marginBottom:3}}>Faturado hoje</div>
                  <div style={{fontSize:24,fontWeight:800}}>{todayFatDelta!=null?<AnimatedNumber value={todayFatDelta} format={fmtRS}/>:"—"}</div>
                </div>
                <div>
                  <div style={{fontSize:11,opacity:.8,marginBottom:3}}>Vendido hoje</div>
                  <div style={{fontSize:24,fontWeight:800}}>{todayVenDelta!=null?<AnimatedNumber value={todayVenDelta} format={fmtRS}/>:"—"}</div>
                </div>
              </div>
            </div>
            {week7.length>=2&&(
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:10.5,opacity:.8,marginBottom:6}}>Últimos {week7.length} dias</div>
                <div style={{background:"rgba(255,255,255,.12)",borderRadius:10,padding:"8px 12px"}}>
                  <Sparkline data={week7} color="#ffffff" width={110} height={34}/>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8,color:T.faint,fontSize:11.5}}>
        <Menu size={12}/> Arraste os cards pelo cabeçalho para reordenar
      </div>
      <div className="dg-grid dg-grid-4" style={{display:"grid",gap:14,marginBottom:16}}>
        {summaryCards.map(({label,val,color,emoji,sub,isRS,spark,glow})=>(
          <div key={label}
            draggable
            onDragStart={()=>setDragId(label)}
            onDragOver={e=>e.preventDefault()}
            onDrop={()=>{reorderCards(dragId,label);setDragId(null);}}
            onDragEnd={()=>setDragId(null)}
            className={`dg-lift${glow?" dg-glow":""}`} style={{...cSt,borderTop:`3px solid ${color}`,opacity:dragId===label?0.4:1,cursor:"grab","--glow":color+"80"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8,display:"flex",alignItems:"center",gap:5}}>
                <Menu size={10} style={{opacity:.5}}/>{label}
              </div>
              <div key={val} className="dg-icon-pop" style={{background:color+"20",borderRadius:8,padding:7,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",width:29,height:29}}><span style={{fontSize:16,lineHeight:1}}>{emoji}</span></div>
            </div>
            <div style={{fontSize:22,fontWeight:700,color}}>{val!=null?<AnimatedNumber value={val} format={isRS?fmtRS:fmtN}/>:"—"}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginTop:4,gap:8}}>
              <div style={{fontSize:12,color:T.muted}}>{sub}</div>
              {spark&&spark.length>=2&&<Sparkline data={spark} color={color}/>}
            </div>
          </div>
        ))}
      </div>

      {/* Comparativo Diário vs Mensal (NEW) */}
      {(currFat!=null||prevFat!=null)&&(
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <TrendingUp size={16} color="#3b82f6"/>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>
              Mês Atual vs Mês Anterior
              {lastClosed&&<span style={{fontSize:12,fontWeight:400,color:T.muted,marginLeft:8}}>comparando com {lastClosed.label}</span>}
            </div>
          </div>
          <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12}}>
            {[
              {label:"Faturamento",curr:currFat,prev:prevFat,color:"#3b82f6",inv:false},
              {label:"Vendas",     curr:currVendas,prev:prevVendas,color:"#10b981",inv:false},
            ].map(({label,curr,prev,color,inv})=>{
              const d=calcDelta(curr,prev);
              const gc=d==null?"#64748b":(!inv?d.up:"not up")===true?"#10b981":"#ef4444";
              return (
                <div key={label} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:16}}>
                  <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.4,marginBottom:8}}>{label} — Acumulado vs Fechamento Anterior</div>
                  <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:12}}>
                    <div>
                      <div style={{fontSize:10,color:T.faint,marginBottom:4}}>Mês Atual</div>
                      <div style={{fontSize:18,fontWeight:700,color}}>{curr!=null?fmtRS(curr):"—"}</div>
                    </div>
                    <div>
                      <div style={{fontSize:10,color:T.faint,marginBottom:4}}>Mês Anterior</div>
                      <div style={{fontSize:18,fontWeight:600,color:T.sub}}>{prev!=null?fmtRS(prev):"—"}</div>
                    </div>
                  </div>
                  {d!=null&&(
                    <div style={{display:"flex",alignItems:"center",gap:6,padding:"8px 12px",background:d.up?"#10b98115":"#ef444415",borderRadius:8}}>
                      {d.up?<ArrowUpRight size={14} color="#10b981"/>:<ArrowDownRight size={14} color="#ef4444"/>}
                      <span style={{fontSize:13,color:d.up?"#10b981":"#ef4444",fontWeight:600}}>{d.up?"+":""}{fmtRS(d.d)} ({d.up?"+":""}{d.pct.toFixed(1)}%)</span>
                    </div>
                  )}
                  {!d&&<div style={{fontSize:12,color:T.faint}}>Feche um mês para comparar.</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mixProdutos.length>0&&(
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #8b5cf6"}}>
          <div style={{fontSize:11,color:T.faint,marginBottom:2}}>Dados de {monthLabel(mixMonthKey+"-01")}</div>
          <ProductMixPie produtos={mixProdutos} T={T}/>
        </div>
      )}

      <div style={{...cSt,marginBottom:16}}>
        <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:16}}>Acesso Rápido</div>
        <div className="dg-grid dg-grid-4" style={{display:"grid",gap:12}}>
          {quickLinks.map(({id,label,emoji,color,desc})=>(
            <button key={id} onClick={()=>onNavigate(id)} className="dg-lift" style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:8,padding:16,background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,cursor:"pointer",textAlign:"left"}}>
              <div style={{background:color+"20",borderRadius:8,padding:8,display:"flex",alignItems:"center",justifyContent:"center",width:34,height:34}}><span style={{fontSize:18,lineHeight:1}}>{emoji}</span></div>
              <div style={{fontSize:13,fontWeight:600,color:T.text}}>{label}</div>
              <div style={{fontSize:11,color:T.muted}}>{desc}</div>
            </button>
          ))}
        </div>
      </div>

      {daily.length>0&&(
        <div style={cSt}>
          <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:14}}>Últimos Lançamentos Diários</div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead>
                <tr style={{borderBottom:`1px solid ${T.border}`}}>
                  {["Data","Faturamento","Atrasos","Vendas","Prev. Mês","Obs."].map(h=>(
                    <th key={h} style={{padding:"8px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...daily].reverse().slice(0,5).map(e=>(
                  <tr key={e.id} style={{borderBottom:`1px solid ${T.border}50`}}>
                    <td style={{padding:"10px 12px",color:"#60a5fa",fontWeight:600}}>{toDisplay(e.date)}</td>
                    <td style={{padding:"10px 12px",color:T.text}}>{fmtRS(e.faturamento)}</td>
                    <td style={{padding:"10px 12px",color:"#ef4444"}}>{fmtRS(e.atrasos)}</td>
                    <td style={{padding:"10px 12px",color:T.sub}}>{fmtRS(e.vendas)}</td>
                    <td style={{padding:"10px 12px",color:T.sub}}>{fmtRS(e.prevMes)}</td>
                    <td style={{padding:"10px 12px",color:T.faint,fontSize:12,fontStyle:"italic",maxWidth:140}}>{e.obs||"—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// ── FechamentoDiario ─────────────────────────────────────────
function FechamentoDiario({T,onMonthClosed,onAtrasoAlert,currentUser,newEntrySignal}) {
  const canManage=isAdmin(currentUser);
  const initForm={...EMPTY_FORM,date:today()};
  const [entries,    setEntries]    =useState([]);
  const [form,       setForm]       =useState(initForm);
  const [showForm,   setShowForm]   =useState(false);
  const [loading,    setLoading]    =useState(true);
  const [editId,     setEditId]     =useState(null);
  const [showHist,   setShowHist]   =useState(false);
  const [showMetas,  setShowMetas]  =useState(false);
  // ── Metas por período: mapa {mesYYYY-MM: {faturamento,...}}, "default" = meta padrão ──
  const [metasByMonth,  setMetasByMonth]  =useState({});
  const [metaMonth,     setMetaMonth]     =useState(today().slice(0,7));
  const [metasForm,     setMetasForm]     =useState(EMPTY_METAS);
  const [showFechar, setShowFechar] =useState(false);
  const [clearAfter, setClearAfter] =useState(true);
  const [showImport, setShowImport] =useState(false);
  // ── Feriados customizados ──
  const [holidays,     setHolidays]     =useState([]); // [{date,desc}]
  const [showFeriados, setShowFeriados] =useState(false);
  const [holForm,       setHolForm]      =useState({date:"",desc:""});
  // ── Produtos do Mês (Vendido/Faturado por material×liga, lançado só no fechamento) ──
  const [produtosMes,   setProdutosMes]  =useState([]);
  const [prodLoading,   setProdLoading]  =useState(false);

  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("diario_entries");if(r)setEntries(JSON.parse(r.value));}catch(_){}
      let mbm={};
      try{const r=await window.storage.get("diario_metas_by_month");if(r)mbm=JSON.parse(r.value);}catch(_){}
      if(Object.keys(mbm).length===0){
        // migração: metas antigas (globais) viram a meta "default"
        try{const m=await window.storage.get("diario_metas");if(m){const v=JSON.parse(m.value);mbm={default:v};}}catch(_){}
      }
      setMetasByMonth(mbm);
      try{const h=await window.storage.get("custom_holidays");if(h)setHolidays(JSON.parse(h.value));}catch(_){}
      setLoading(false);
    })();
  },[]);

  // Meta efetiva do mês do último lançamento (cai para "default" se não houver meta específica)
  const activeMonth = entries.length>0 ? entries[entries.length-1].date.slice(0,7) : metaMonth;
  const metas = metasByMonth[activeMonth] || metasByMonth.default || EMPTY_METAS;
  const extraHols = holidays.map(h=>h.date);

  useEffect(()=>{
    // Sincroniza o formulário de metas com o mês selecionado para edição
    setMetasForm(metasByMonth[metaMonth] || metasByMonth.default || EMPTY_METAS);
  },[metaMonth,metasByMonth]);

  useEffect(()=>{
    if(entries.length>0&&metas.atrasos){
      const lat=entries[entries.length-1];
      const mv=parseBRL(metas.atrasos);
      onAtrasoAlert&&onAtrasoAlert(mv!=null&&lat.atrasos!=null&&lat.atrasos>mv);
    }else{onAtrasoAlert&&onAtrasoAlert(false);}
  },[entries,metas]);

  const persist  =async(d)=>{try{await window.storage.set("diario_entries",JSON.stringify(d));}catch(_){}};
  const setField =(k)=>(e)=>setForm(p=>({...p,[k]:e.target.value}));

  // Faturamento e Vendas são campos acumulados — nunca deveriam cair em relação ao lançamento vizinho.
  // Retorna avisos (não bloqueia o salvamento, apenas alerta contra erro de digitação).
  const checkMonotonic=(dateStr,fatVal,venVal,excludeId)=>{
    if(!dateStr)return[];
    const others=entries.filter(e=>e.id!==excludeId).sort((a,b)=>a.date.localeCompare(b.date));
    const prevE=[...others].reverse().find(e=>e.date<dateStr);
    const nextE=others.find(e=>e.date>dateStr);
    const issues=[];
    [{label:"Faturamento",val:fatVal},{label:"Vendas",val:venVal}].forEach(({label,val})=>{
      if(val==null)return;
      if(prevE&&prevE[label==="Faturamento"?"faturamento":"vendas"]!=null&&val<prevE[label==="Faturamento"?"faturamento":"vendas"]){
        issues.push(`${label} (${fmtRS(val)}) é menor que o lançamento anterior de ${toDisplay(prevE.date)} (${fmtRS(prevE[label==="Faturamento"?"faturamento":"vendas"])})`);
      }
      if(nextE&&nextE[label==="Faturamento"?"faturamento":"vendas"]!=null&&val>nextE[label==="Faturamento"?"faturamento":"vendas"]){
        issues.push(`${label} (${fmtRS(val)}) é maior que o lançamento seguinte de ${toDisplay(nextE.date)} (${fmtRS(nextE[label==="Faturamento"?"faturamento":"vendas"])})`);
      }
    });
    return issues;
  };
  const formIssues=showForm?checkMonotonic(form.date,parseBRL(form.faturamento),parseBRL(form.vendas),editId):[];
  const setMetaF =(k)=>(e)=>setMetasForm(p=>({...p,[k]:e.target.value}));

  const saveMetas=async(asDefault=false)=>{
    const key=asDefault?"default":metaMonth;
    const updated={...metasByMonth,[key]:metasForm};
    setMetasByMonth(updated);
    try{await window.storage.set("diario_metas_by_month",JSON.stringify(updated));}catch(_){}
    toast(asDefault?"Meta padrão salva com sucesso!":`Meta de ${monthLabel(metaMonth+"-01")} salva com sucesso!`);
    logAudit(currentUser,"salvar_meta",asDefault?"Meta padrão atualizada":`Meta de ${monthLabel(metaMonth+"-01")} atualizada`);
  };

  const persistHolidays=async(d)=>{try{await window.storage.set("custom_holidays",JSON.stringify(d));}catch(_){}};
  const addHoliday=async()=>{
    if(!holForm.date)return;
    const updated=[...holidays.filter(h=>h.date!==holForm.date),{date:holForm.date,desc:holForm.desc||"Feriado customizado"}].sort((a,b)=>a.date.localeCompare(b.date));
    setHolidays(updated);await persistHolidays(updated);
    setHolForm({date:"",desc:""});
    toast("Feriado adicionado!");
    logAudit(currentUser,"adicionar_feriado",`${toDisplay(holForm.date)} — ${holForm.desc||"Feriado customizado"}`);
  };
  const removeHoliday=async(date)=>{
    const updated=holidays.filter(h=>h.date!==date);
    setHolidays(updated);await persistHolidays(updated);
    toast("Feriado removido.","info");
    logAudit(currentUser,"remover_feriado",toDisplay(date));
  };

  const saveEntry=async()=>{
    if(!form.date)return;
    const entry={id:editId||form.date,date:form.date,faturamento:parseBRL(form.faturamento),atrasos:parseBRL(form.atrasos),vendas:parseBRL(form.vendas),prevMes:parseBRL(form.prevMes),prevProxMes:parseBRL(form.prevProxMes),obs:form.obs||""};
    let updated=editId?entries.map(e=>e.id===editId?entry:e):(()=>{const ex=entries.find(e=>e.date===form.date);return ex?entries.map(e=>e.date===form.date?entry:e):[...entries,entry];})();
    updated=updated.sort((a,b)=>a.date.localeCompare(b.date));
    setEntries(updated);await persist(updated);
    setForm(initForm);setShowForm(false);setEditId(null);
    toast(editId?"Lançamento atualizado!":"Lançamento salvo com sucesso!");
    logAudit(currentUser,editId?"editar_lancamento":"criar_lancamento",`${toDisplay(entry.date)} — Faturamento: ${fmtRS(entry.faturamento)}`);
  };

  const deleteEntry=async(id)=>{const e=entries.find(x=>x.id===id);const u=entries.filter(x=>x.id!==id);setEntries(u);await persist(u);toast("Lançamento excluído.","info");logAudit(currentUser,"excluir_lancamento",e?toDisplay(e.date):id);};

  const importEntries=async(validRows)=>{
    let updated=[...entries];
    let novos=0,atualizados=0;
    validRows.forEach(r=>{
      const entry={id:r.date,date:r.date,faturamento:r.faturamento,atrasos:r.atrasos,vendas:r.vendas,prevMes:r.prevMes,prevProxMes:r.prevProxMes,obs:r.obs||""};
      const idx=updated.findIndex(e=>e.date===r.date);
      if(idx>=0){updated[idx]=entry;atualizados++;}else{updated.push(entry);novos++;}
    });
    updated=updated.sort((a,b)=>a.date.localeCompare(b.date));
    setEntries(updated);await persist(updated);
    toast(`Importação concluída: ${novos} novo(s), ${atualizados} atualizado(s).`);
    logAudit(currentUser,"importar_csv",`${novos} criados, ${atualizados} atualizados`);
  };
  const startEdit=(e)=>{setForm({date:e.date,faturamento:e.faturamento??"",atrasos:e.atrasos??"",vendas:e.vendas??"",prevMes:e.prevMes??"",prevProxMes:e.prevProxMes??"",obs:e.obs||""});setEditId(e.id);setShowForm(true);setShowHist(false);setShowMetas(false);setShowFechar(false);setShowFeriados(false);};
  const closeAll=(which)=>{setShowForm(which==="form");setShowMetas(which==="metas");setShowHist(which==="hist");setShowFechar(which==="fechar");setShowFeriados(which==="feriados");if(which!=="form")setEditId(null);};

  // Atalho de teclado "N" / comando "Novo Lançamento": abre o formulário automaticamente
  useEffect(()=>{
    if(newEntrySignal>0){setForm(initForm);setEditId(null);closeAll("form");}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[newEntrySignal]);

  const loadProdutosMes=async(monthKey)=>{
    setProdLoading(true);
    let all={};
    try{const r=await window.storage.get("diario_produtos_mensais");if(r)all=JSON.parse(r.value);}catch(_){}
    const rows=all[monthKey];
    setProdutosMes(rows&&rows.length>0?rows:[mkProdRow()]);
    setProdLoading(false);
  };
  const openFechar=()=>{
    if(entries.length>0)loadProdutosMes(entries[0].date.slice(0,7));
    closeAll(showFechar?"":"fechar");
  };
  const addProdRow    =()=>setProdutosMes(p=>[...p,mkProdRow()]);
  const removeProdRow =(id)=>setProdutosMes(p=>p.filter(r=>r.id!==id));
  const setProdField  =(id,k)=>(e)=>setProdutosMes(p=>p.map(r=>r.id===id?{...r,[k]:e.target.value}:r));
  const persistProdutosMes=async(monthKey,rows)=>{
    let all={};
    try{const r=await window.storage.get("diario_produtos_mensais");if(r)all=JSON.parse(r.value);}catch(_){}
    all={...all,[monthKey]:rows};
    try{await window.storage.set("diario_produtos_mensais",JSON.stringify(all));}catch(_){}
  };

  const confirmarFechamento=async()=>{
    if(entries.length===0)return;
    const monthKey=entries[0].date.slice(0,7);
    const lastEntry=entries[entries.length-1];
    const record={id:monthKey,label:monthLabel(entries[0].date),closedAt:today(),entries:[...entries],summary:{faturamento:lastEntry.faturamento,atrasos:lastEntry.atrasos,vendas:lastEntry.vendas,prevMes:lastEntry.prevMes,prevProxMes:lastEntry.prevProxMes}};
    let list=[];
    try{const ex=await window.storage.get("closed_months");list=ex?JSON.parse(ex.value):[];}catch(_){}
    try{await window.storage.set("closed_months",JSON.stringify([...list.filter(m=>m.id!==monthKey),record]));}catch(_){}
    // Produtos do mês (Vendido/Faturado por material×liga) — fonte única também usada em Meses Fechados
    const validRows=produtosMes.filter(r=>parseBRL(r.vendidoRS)||parseBRL(r.vendidoKG)||parseBRL(r.faturadoRS)||parseBRL(r.faturadoKG));
    await persistProdutosMes(monthKey,validRows);
    if(clearAfter){setEntries([]);await persist([]);}
    setShowFechar(false);
    if(onMonthClosed)onMonthClosed();
    toast(`Mês de ${monthLabel(entries[0].date)} fechado com sucesso!`);
    logAudit(currentUser,"fechar_mes",`${monthLabel(entries[0].date)} — ${entries.length} lançamentos, ${validRows.length} produtos`);
  };

  const doCSV=()=>exportCSV(entries.map(e=>[toDisplay(e.date),e.faturamento??'',e.atrasos??'',e.vendas??'',e.prevMes??'',e.prevProxMes??'',e.obs||'']),["Data","Faturamento R$","Atrasos R$","Vendas R$","Prev.Mês R$","Prev.Próx.Mês R$","Obs"],"fechamento_diario.csv");
  const doXLSX=()=>exportXLSX(entries.map(e=>[toDisplay(e.date),e.faturamento??'',e.atrasos??'',e.vendas??'',e.prevMes??'',e.prevProxMes??'',e.obs||'']),["Data","Faturamento R$","Atrasos R$","Vendas R$","Prev.Mês R$","Prev.Próx.Mês R$","Obs"],"fechamento_diario.xlsx","Fechamento Diário");
  const doPDF=()=>exportPDF(`
    <div class="pdf-cover">
      <h2>Fechamento Diário</h2>
      <p class="sub">Gerado em ${new Date().toLocaleDateString("pt-BR")} · ${entries.length} lançamento(s) · Último: ${hasData?toDisplay(latest.date):"—"}</p>
      <div class="pdf-kpis">
        <div class="pdf-kpi accent"><div class="lbl">Faturamento Acumulado</div><div class="val">${fmtRS(latest?.faturamento)}</div></div>
        <div class="pdf-kpi"><div class="lbl">Atrasos</div><div class="val">${fmtRS(latest?.atrasos)}</div></div>
        <div class="pdf-kpi"><div class="lbl">Vendas Acumuladas</div><div class="val">${fmtRS(latest?.vendas)}</div></div>
        <div class="pdf-kpi"><div class="lbl">Ticket Médio Diário</div><div class="val">${ticketMedio!=null?fmtRS(ticketMedio):"—"}</div></div>
      </div>
    </div>
    <table><thead><tr><th>Data</th><th>Faturamento</th><th>Atrasos</th><th>Vendas</th><th>Prev. Mês</th><th>Prev. Próx. Mês</th><th>Observações</th></tr></thead><tbody>${entries.map(e=>`<tr><td>${toDisplay(e.date)}</td><td>${fmtRS(e.faturamento)}</td><td>${fmtRS(e.atrasos)}</td><td>${fmtRS(e.vendas)}</td><td>${fmtRS(e.prevMes)}</td><td>${fmtRS(e.prevProxMes)}</td><td>${e.obs||''}</td></tr>`).join('')}</tbody></table>`,"Fechamento Diário");

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:14,width:"100%",boxSizing:"border-box",outline:"none"};
  const lSt={fontSize:12,color:T.sub,marginBottom:4,display:"block"};
  const latest=entries.length>0?entries[entries.length-1]:null;
  const hasData=!!latest;
  const metaAtr=parseBRL(metas.atrasos);

  // Incrementos diários reais (o campo faturamento é acumulado) → ticket médio e melhor dia
  const dailyDeltas=entries.map((e,i)=>{
    if(e.faturamento==null)return null;
    const prev=i>0&&entries[i-1].faturamento!=null?entries[i-1].faturamento:0;
    const d=e.faturamento-prev;
    return d>=0?{date:e.date,delta:d}:null;
  }).filter(Boolean);
  const ticketMedio=dailyDeltas.length?dailyDeltas.reduce((s,d)=>s+d.delta,0)/dailyDeltas.length:null;
  const melhorDia=dailyDeltas.length?dailyDeltas.reduce((a,b)=>b.delta>a.delta?b:a):null;

  // Dias úteis decorridos no mês do último lançamento (para prorata da meta)
  let wdInfo=null;
  if(latest?.date){
    const dd=new Date(latest.date+"T12:00:00");
    wdInfo=getWDInfo(dd.getFullYear(),dd.getMonth()+1,extraHols,dd);
  }
  // Meta do dia = meta mensal ÷ dias úteis do mês. Meta esperada até a data = meta do dia × dias úteis decorridos.
  const metaDiaria   =(metaStr)=>{const m=parseBRL(metaStr);if(!m||!wdInfo||wdInfo.total===0)return null;return m/wdInfo.total;};
  const metaProrated =(metaStr)=>{const md=metaDiaria(metaStr);if(md==null||!wdInfo)return null;return md*Math.max(wdInfo.passed,0)||null;};
  const pcts={
    fat:rawPct(latest?.faturamento,metaProrated(metas.faturamento)??metas.faturamento),
    atr:rawPct(latest?.atrasos,    metaProrated(metas.atrasos)    ??metas.atrasos),
    ven:rawPct(latest?.vendas,     metaProrated(metas.vendas)     ??metas.vendas),
    pm: rawPct(latest?.prevMes,    metas.prevMes),
    ppx:rawPct(latest?.prevProxMes,metas.prevProxMes),
  };

  // Semáforo (ritmo de faturamento projetado para o mês inteiro)
  let semaforo=null;
  if(latest?.faturamento&&wdInfo?.passed>0){
    const proj=(latest.faturamento/wdInfo.passed)*wdInfo.total;
    semaforo=calcSem(proj,parseBRL(metas.faturamento));
  }

  const kpiDefs=[
    {title:"Faturamento Acumulado",val:latest?.faturamento,p:pcts.fat,color:"#3b82f6",emoji:"💰",inv:false,showSem:true, prorated:true, metaRaw:metas.faturamento},
    {title:"Atrasos",              val:latest?.atrasos,    p:pcts.atr,color:"#ef4444",emoji:"⏰",inv:true, showSem:false,prorated:true, metaRaw:metas.atrasos},
    {title:"Vendas Acumuladas",    val:latest?.vendas,     p:pcts.ven,color:"#10b981",emoji:"🛒",inv:false,showSem:false,prorated:true, metaRaw:metas.vendas},
    {title:"Prev. Fat. Mês",       val:latest?.prevMes,    p:pcts.pm, color:"#8b5cf6",emoji:"📈",inv:false,showSem:false,prorated:false,metaRaw:metas.prevMes},
    {title:"Prev. Fat. Próx. Mês", val:latest?.prevProxMes,p:pcts.ppx,color:"#06b6d4",emoji:"🔮",inv:false,showSem:false,prorated:false,metaRaw:metas.prevProxMes},
  ];

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-5" style={{display:"grid",gap:14,marginBottom:16}}>
        {Array.from({length:5}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
      <div style={{marginBottom:16}}><SkeletonChart T={T}/></div>
      <div style={{marginBottom:16}}><SkeletonChart T={T}/></div>
    </div>
  );

  return (
    <>
      {hasData&&canManage&&latest.date.slice(0,7)<today().slice(0,7)&&(
        <div style={{display:"flex",alignItems:"center",gap:12,background:"#f59e0b15",border:"1px solid #f59e0b50",borderRadius:10,padding:"14px 16px",marginBottom:16}}>
          <span style={{fontSize:22,flexShrink:0}}>⏰</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13.5,fontWeight:600,color:"#f59e0b"}}>{monthLabel(latest.date)} já terminou e ainda não foi fechado</div>
            <div style={{fontSize:12,color:T.muted,marginTop:2}}>Use o botão "Fechar Mês" abaixo para arquivar os lançamentos deste mês.</div>
          </div>
          <button onClick={openFechar} style={{background:"#f59e0b",color:"#000",border:"none",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontWeight:600,fontSize:13,flexShrink:0}}>Fechar agora</button>
        </div>
      )}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16, flexWrap:"wrap", gap:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
          <div style={{ color:T.muted, fontSize:14 }}>
            {hasData ? `Último lançamento: ${toDisplay(latest.date)}` : "Nenhum lançamento cadastrado"}
          </div>
          {hasData && <TrendBadge entries={entries} T={T}/>}
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {entries.length>0&&(
            <div style={{display:"flex",gap:4}}>
              <button onClick={doCSV} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> CSV</button>
              <button onClick={doXLSX} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> Excel</button>
              <button onClick={doPDF} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> PDF</button>
            </div>
          )}
          {canManage&&<button onClick={()=>setShowImport(true)} style={{display:"flex",alignItems:"center",gap:6,background:"#06b6d420",color:"#06b6d4",border:"1px solid #06b6d4",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}><Download size={15} style={{transform:"rotate(180deg)"}}/> Importar CSV</button>}
          {canManage&&<button onClick={()=>closeAll(showMetas?"":"metas")} style={{display:"flex",alignItems:"center",gap:6,background:showMetas?"#f59e0b":"#f59e0b20",color:showMetas?"#000":"#f59e0b",border:"1px solid #f59e0b",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}>⚙ Metas por Período</button>}
          {canManage&&<button onClick={()=>closeAll(showFeriados?"":"feriados")} style={{display:"flex",alignItems:"center",gap:6,background:showFeriados?"#8b5cf6":"#8b5cf620",color:showFeriados?"#fff":"#8b5cf6",border:"1px solid #8b5cf6",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}><Calendar size={15}/> Feriados</button>}
          {entries.length>0&&(
            <>
              <button onClick={()=>closeAll(showHist?"":"hist")} style={{display:"flex",alignItems:"center",gap:6,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>
                <BarChart2 size={15}/> Histórico {showHist?<ChevronUp size={13}/>:<ChevronDown size={13}/>}
              </button>
              {canManage&&<button onClick={openFechar} style={{display:"flex",alignItems:"center",gap:6,background:showFechar?"#10b981":"#10b98120",color:showFechar?"#fff":"#10b981",border:"1px solid #10b981",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}>
                <Archive size={15}/> Fechar Mês
              </button>}
            </>
          )}
          <button onClick={()=>closeAll(showForm?"":"form")} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}>
            <Plus size={15}/>{showForm?"Cancelar":"Lançar KPIs"}
          </button>
        </div>
      </div>

      {showMetas&&(
        <div style={{...cSt,borderTop:"3px solid #f59e0b",marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:4,color:T.text}}>⚙ Metas por Período</div>
          <div style={{fontSize:12,color:T.muted,marginBottom:16}}>Configure metas específicas para cada mês, ou salve como meta padrão para meses sem configuração própria.</div>
          <div style={{display:"flex",alignItems:"flex-end",gap:12,marginBottom:16,flexWrap:"wrap"}}>
            <div style={{minWidth:160}}>
              <label style={lSt}>Mês de referência da meta</label>
              <input type="month" style={iSt} value={metaMonth} onChange={e=>setMetaMonth(e.target.value)}/>
            </div>
            <div style={{fontSize:12,color:T.faint,paddingBottom:10}}>
              {metasByMonth[metaMonth]
                ? <span style={{color:"#10b981"}}>✓ Este mês tem meta específica configurada.</span>
                : <span>Sem meta específica — usando a <strong style={{color:T.text}}>meta padrão</strong> {Object.keys(metasByMonth).length?"":"(ainda não definida)"}.</span>}
            </div>
          </div>
          {(()=>{const[my,mm]=metaMonth.split("-").map(Number);const wdCfg=getWDInfo(my,mm,extraHols);return(
            <div style={{display:"flex",alignItems:"center",gap:8,background:"#f59e0b12",border:"1px solid #f59e0b30",borderRadius:8,padding:"9px 12px",marginBottom:14,fontSize:12,color:T.sub}}>
              <Calendar size={13} color="#f59e0b"/>
              <span><strong style={{color:T.text}}>{wdCfg.total} dias úteis</strong> em {monthLabel(metaMonth+"-01")} — a meta de Faturamento, Atrasos e Vendas é dividida por esse número para calcular a meta esperada de cada dia.</span>
            </div>
          );})()}
          <div className="dg-grid dg-grid-5" style={{display:"grid",gap:12,marginBottom:14}}>
            {[{k:"faturamento",label:"Faturamento",prorated:true},{k:"atrasos",label:"Atrasos",prorated:true},{k:"vendas",label:"Vendas",prorated:true},{k:"prevMes",label:"Prev. Mês",prorated:false},{k:"prevProxMes",label:"Prev. Próx. Mês",prorated:false}].map(({k,label,prorated})=>{
              const[my,mm]=metaMonth.split("-").map(Number);
              const wdCfg=getWDInfo(my,mm,extraHols);
              const mVal=parseBRL(metasForm[k]);
              const diaria=prorated&&mVal&&wdCfg.total>0?mVal/wdCfg.total:null;
              return (
                <div key={k}>
                  <label style={lSt}>{label} (R$)</label>
                  <input style={iSt} value={metasForm[k]} onChange={setMetaF(k)} placeholder="Ex: 3200000"/>
                  {diaria!=null&&<div style={{fontSize:10.5,color:T.faint,marginTop:4}}>≈ {fmtRS(diaria)}/dia útil</div>}
                </div>
              );
            })}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
            <div style={{fontSize:12,color:T.faint}}>Faturamento, Atrasos e Vendas comparam o acumulado à meta <strong style={{color:T.text}}>prorata até a data do último lançamento</strong>. Atrasos: verde quando <strong style={{color:T.text}}>abaixo</strong> da meta do dia.</div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>saveMetas(true)} style={{display:"flex",alignItems:"center",gap:6,background:"transparent",color:"#f59e0b",border:"1px solid #f59e0b",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}>Salvar como Padrão</button>
              <button onClick={()=>saveMetas(false)} style={{display:"flex",alignItems:"center",gap:6,background:"#f59e0b",color:"#000",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:700,fontSize:14}}><Save size={14}/> Salvar Meta de {monthLabel(metaMonth+"-01")}</button>
            </div>
          </div>
        </div>
      )}

      {showFeriados&&(
        <div style={{...cSt,borderTop:"3px solid #8b5cf6",marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:4,color:T.text}}>📅 Feriados Customizados</div>
          <div style={{fontSize:12,color:T.muted,marginBottom:16}}>Além dos feriados nacionais já considerados automaticamente, adicione feriados estaduais, municipais ou pontos facultativos da empresa — eles serão descontados dos dias úteis nas projeções.</div>
          <div style={{display:"flex",gap:10,alignItems:"flex-end",marginBottom:16,flexWrap:"wrap"}}>
            <div><label style={lSt}>Data</label><input type="date" style={iSt} value={holForm.date} onChange={e=>setHolForm(p=>({...p,date:e.target.value}))}/></div>
            <div style={{flex:1,minWidth:160}}><label style={lSt}>Descrição</label><input style={iSt} value={holForm.desc} onChange={e=>setHolForm(p=>({...p,desc:e.target.value}))} placeholder="Ex: Aniversário da cidade"/></div>
            <button onClick={addHoliday} style={{display:"flex",alignItems:"center",gap:6,background:"#8b5cf6",color:"#fff",border:"none",borderRadius:8,padding:"10px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}><Plus size={15}/> Adicionar</button>
          </div>
          {holidays.length===0 ? (
            <div style={{fontSize:13,color:T.faint,textAlign:"center",padding:"16px 0"}}>Nenhum feriado customizado cadastrado.</div>
          ):(
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {holidays.map(h=>(
                <div key={h.date} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:13,fontWeight:600,color:"#a78bfa"}}>{toDisplay(h.date)}</span>
                    <span style={{fontSize:13,color:T.sub}}>{h.desc}</span>
                  </div>
                  <button onClick={()=>removeHoliday(h.date)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer"}}><Trash2 size={12}/></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showFechar&&entries.length>0&&(
        <div style={{...cSt,borderTop:"3px solid #10b981",marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><Archive size={18} color="#10b981"/><div style={{fontSize:15,fontWeight:700,color:T.text}}>Fechar Mês</div></div>
          <div style={{fontSize:13,color:T.muted,marginBottom:16}}>Irá arquivar <strong style={{color:T.text}}>{entries.length} lançamento(s)</strong> em <strong style={{color:"#10b981"}}>Meses Fechados</strong>, junto com a análise de produtos.</div>
          <div style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:16,marginBottom:16}}>
            <div style={{fontSize:12,color:T.muted,marginBottom:12,textTransform:"uppercase",letterSpacing:.5}}>Resumo do Período</div>
            <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12}}>
              {[{label:"Período",value:`${toDisplay(entries[0].date)} → ${toDisplay(entries[entries.length-1].date)}`},{label:"Faturamento Final",value:fmtRS(latest?.faturamento)},{label:"Vendas Finais",value:fmtRS(latest?.vendas)},{label:"Atrasos Finais",value:fmtRS(latest?.atrasos)},{label:"Prev. Fat. Mês",value:fmtRS(latest?.prevMes)},{label:"Prev. Próx. Mês",value:fmtRS(latest?.prevProxMes)}].map(({label,value})=>(
                <div key={label}><div style={{fontSize:11,color:T.muted,marginBottom:3}}>{label}</div><div style={{fontSize:14,fontWeight:600,color:T.text}}>{value}</div></div>
              ))}
            </div>
          </div>

          <div style={{marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <div style={{fontSize:13,fontWeight:600,color:T.text}}>📦 Produtos do Mês — Vendido e Faturado</div>
              <button onClick={addProdRow} style={{display:"flex",alignItems:"center",gap:5,background:"#3b82f620",color:"#3b82f6",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:12,fontWeight:600}}><Plus size={12}/> Produto</button>
            </div>
            <div style={{fontSize:11.5,color:T.faint,marginBottom:10}}>Um produto vendido pode ser faturado só no mês seguinte — por isso Vendido e Faturado são lançados separadamente. Esses dados alimentam automaticamente a análise de produtos em Meses Fechados.</div>
            {prodLoading?(
              <div style={{padding:16,textAlign:"center",color:T.faint,fontSize:12}}>Carregando produtos do mês…</div>
            ):(
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {produtosMes.map(row=>(
                  <div key={row.id} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:10}}>
                    <div className="dg-grid dg-grid-6" style={{display:"grid",gap:8,alignItems:"end"}}>
                      <div>
                        <label style={{...lSt,fontSize:10}}>Material</label>
                        <select style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.material} onChange={setProdField(row.id,"material")}>
                          {MATERIAIS.map(m=><option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{...lSt,fontSize:10}}>Liga</label>
                        <select style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.liga} onChange={setProdField(row.id,"liga")}>
                          {LIGAS.map(l=><option key={l} value={l}>{l}</option>)}
                        </select>
                      </div>
                      <div><label style={{...lSt,fontSize:10}}>Vendido R$</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.vendidoRS} onChange={setProdField(row.id,"vendidoRS")} placeholder="0,00"/></div>
                      <div><label style={{...lSt,fontSize:10}}>Vendido KG</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.vendidoKG} onChange={setProdField(row.id,"vendidoKG")} placeholder="0,00"/></div>
                      <div><label style={{...lSt,fontSize:10}}>Faturado R$</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.faturadoRS} onChange={setProdField(row.id,"faturadoRS")} placeholder="0,00"/></div>
                      <div style={{display:"flex",gap:6,alignItems:"end"}}>
                        <div style={{flex:1}}><label style={{...lSt,fontSize:10}}>Faturado KG</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.faturadoKG} onChange={setProdField(row.id,"faturadoKG")} placeholder="0,00"/></div>
                        {produtosMes.length>1&&<button onClick={()=>removeProdRow(row.id)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"7px 9px",cursor:"pointer",flexShrink:0}}><Trash2 size={12}/></button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16,padding:"12px 14px",background:T.card2,border:`1px solid ${T.border}`,borderRadius:8}}>
            <input type="checkbox" id="clearAfter" checked={clearAfter} onChange={e=>setClearAfter(e.target.checked)} style={{width:16,height:16,cursor:"pointer",accentColor:"#10b981"}}/>
            <label htmlFor="clearAfter" style={{fontSize:13,color:T.sub,cursor:"pointer"}}>Limpar lançamentos após o fechamento <span style={{color:T.faint}}>(recomendado)</span></label>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <button onClick={()=>setShowFechar(false)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 18px",cursor:"pointer",fontSize:14}}>Cancelar</button>
            <button onClick={confirmarFechamento} style={{display:"flex",alignItems:"center",gap:6,background:"#10b981",color:"#fff",border:"none",borderRadius:8,padding:"9px 20px",cursor:"pointer",fontWeight:700,fontSize:14}}><Archive size={14}/> Confirmar Fechamento</button>
          </div>
        </div>
      )}

      {showForm&&(
        <div style={{...cSt,borderTop:"3px solid #3b82f6",marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:16,color:T.text}}>{editId?"Editar Lançamento":"Novo Lançamento — KPIs Acumulados"}</div>
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12,marginBottom:12}}>
            <div><label style={lSt}>Data *</label><input type="date" style={iSt} value={form.date} onChange={setField("date")}/></div>
            <div><label style={lSt}>Faturamento Acumulado (R$)</label><input style={iSt} value={form.faturamento} onChange={setField("faturamento")} placeholder="Ex: 287450,00"/></div>
            <div><label style={lSt}>Atrasos (R$)</label><input style={iSt} value={form.atrasos} onChange={setField("atrasos")} placeholder="Ex: 45200,00"/></div>
            <div><label style={lSt}>Vendas Acumuladas (R$)</label><input style={iSt} value={form.vendas} onChange={setField("vendas")} placeholder="Ex: 150000,00"/></div>
            <div><label style={lSt}>Previsão Fat. Mês (R$)</label><input style={iSt} value={form.prevMes} onChange={setField("prevMes")} placeholder="Ex: 3240000,00"/></div>
            <div><label style={lSt}>Previsão Fat. Próx. Mês (R$)</label><input style={iSt} value={form.prevProxMes} onChange={setField("prevProxMes")} placeholder="Ex: 3850000,00"/></div>
          </div>
          <div style={{marginBottom:14}}>
            <label style={lSt}>Observações do dia</label>
            <input style={iSt} value={form.obs} onChange={setField("obs")} placeholder="Ex: feriado, pedido grande, variação pontual…"/>
          </div>
          {formIssues.length>0&&(
            <div style={{background:"#f59e0b15",border:"1px solid #f59e0b50",borderRadius:8,padding:"10px 14px",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                <span style={{fontSize:14}}>⚠️</span>
                <span style={{fontSize:12.5,fontWeight:600,color:"#f59e0b"}}>Confira antes de salvar — pode ser erro de digitação:</span>
              </div>
              {formIssues.map((msg,i)=>(
                <div key={i} style={{fontSize:12,color:T.sub,marginLeft:20}}>• {msg}</div>
              ))}
            </div>
          )}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:12,color:T.faint}}>* Valores acumulados até a data selecionada</div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>{setShowForm(false);setEditId(null);}} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>Cancelar</button>
              <button onClick={saveEntry} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:600,fontSize:14}}><Save size={14}/>{editId?"Salvar Edição":"Salvar Lançamento"}</button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="dg-grid dg-grid-5" style={{display:"grid",gap:14,marginBottom:16}}>
        {kpiDefs.map(({title,val,p,color,emoji,inv,showSem,prorated,metaRaw})=>{
          const glow=p!=null&&pctColor(p,inv)==="#10b981";
          return (
          <div key={title} className={`dg-lift${glow?" dg-glow":""}`} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,borderTop:`3px solid ${color}`,minWidth:0,opacity:hasData?1:0.45,"--glow":"#10b98180"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>{title}</div>
              <div key={val} className="dg-icon-pop" style={{background:color+"20",borderRadius:8,padding:7,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",width:29,height:29}}><span style={{fontSize:16,lineHeight:1}}>{emoji}</span></div>
            </div>
            <div style={{fontSize:20,fontWeight:700,color:T.text,wordBreak:"break-word"}}>{val!=null?<AnimatedNumber value={val} format={fmtRS}/>:"—"}</div>
            <div style={{fontSize:11,color:T.muted,marginTop:2}}>{hasData?`Até ${toDisplay(latest.date)}`:"Sem dados"}</div>
            {prorated&&wdInfo&&metaDiaria(metaRaw)!=null&&(
              <div style={{fontSize:10.5,color:T.faint,marginTop:3}}>Meta do dia: {fmtRS(metaDiaria(metaRaw))} · {wdInfo.passed}/{wdInfo.total}d úteis</div>
            )}
            {showSem&&<SemGauge sem={semaforo} T={T}/>}
            <PctBadge p={p} inv={inv} T={T}/>
          </div>
          );
        })}
      </div>

      {hasData&&<DiasUteisProjecao entries={entries} metaFaturamento={metas.faturamento} T={T} extraHols={extraHols}/>}

      {dailyDeltas.length>1&&(
        <div className="dg-grid dg-grid-2" style={{display:"grid",gap:14,marginBottom:16}}>
          <div className="dg-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,borderTop:"3px solid #f59e0b"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <span style={{fontSize:16}}>🎯</span>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5}}>Ticket Médio Diário</div>
            </div>
            <div style={{fontSize:20,fontWeight:700,color:T.text}}>{fmtRS(ticketMedio)}</div>
            <div style={{fontSize:11,color:T.faint,marginTop:2}}>Média do incremento diário de faturamento ({dailyDeltas.length} dias)</div>
          </div>
          <div className="dg-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,borderTop:"3px solid #10b981"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <span style={{fontSize:16}}>🏆</span>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5}}>Melhor Dia do Mês</div>
            </div>
            <div style={{fontSize:20,fontWeight:700,color:T.text}}>{fmtRS(melhorDia?.delta)}</div>
            <div style={{fontSize:11,color:T.faint,marginTop:2}}>{melhorDia?toDisplay(melhorDia.date):"—"}</div>
          </div>
        </div>
      )}

      {entries.length>0&&(
        <div style={{...cSt,marginBottom:16}}>
          <DailyChart entries={entries} T={T} metaFaturamento={metas.faturamento} extraHols={extraHols}/>
        </div>
      )}
      {entries.length>1&&(
        <div style={{...cSt,marginBottom:16}}>
          <WeekdayChart entries={entries} T={T}/>
        </div>
      )}
      {entries.length>2&&(
        <div style={{...cSt,marginBottom:16}}>
          <HeatmapCalendar entries={entries} T={T}/>
        </div>
      )}
      {entries.length>0&&(
        <div style={{...cSt,borderLeft:"4px solid #ef4444",marginBottom:16}}>
          <AtrasoChart entries={entries} metaValue={metaAtr} T={T}/>
        </div>
      )}

      {showHist&&entries.length>0&&(
        <div style={cSt}>
          <div style={{fontSize:14,fontWeight:600,marginBottom:14,color:T.text}}>Histórico de Lançamentos</div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>{["Data / Obs","Faturamento","Atrasos","Vendas","Prev. Mês","Prev. Próx. Mês",""].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
              <tbody>{[...entries].reverse().map(e=>(
                <tr key={e.id} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"11px 12px"}}>
                    <div style={{color:"#60a5fa",fontWeight:600}}>{toDisplay(e.date)}</div>
                    {e.obs&&<div style={{color:T.faint,fontSize:11,fontStyle:"italic",marginTop:2,maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={e.obs}>{e.obs}</div>}
                  </td>
                  <td style={{padding:"11px 12px",color:T.text}}>{fmtRS(e.faturamento)}</td>
                  <td style={{padding:"11px 12px",color:"#ef4444"}}>{fmtRS(e.atrasos)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.vendas)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.prevMes)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.prevProxMes)}</td>
                  <td style={{padding:"11px 12px"}}>
                    <div style={{display:"flex",gap:4}}>
                      <button onClick={()=>startEdit(e)} style={{background:"#3b82f620",color:"#60a5fa",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer"}}><Edit2 size={12}/></button>
                      {canManage&&<button onClick={()=>deleteEntry(e.id)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer"}}><Trash2 size={12}/></button>}
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {!hasData&&!showForm&&(
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:52,textAlign:"center"}}>
          <div className="dg-empty-icon" style={{width:64,height:64,borderRadius:"50%",background:"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:30}}>📊</div>
          <div style={{color:T.text,fontSize:16,fontWeight:600,marginBottom:6}}>Nenhum dado lançado ainda</div>
          <div style={{color:T.faint,fontSize:13}}>Clique em <strong style={{color:"#60a5fa"}}>Lançar KPIs</strong> para começar a acompanhar seu mês</div>
        </div>
      )}
      {showImport&&<ImportCSVModal T={T} existingEntries={entries} onClose={()=>setShowImport(false)} onImport={importEntries}/>}
    </>
  );
}

// ── BibliotecaPage ───────────────────────────────────────────
// ── PesoCalculadora: calculadora de peso por geometria + tabela de ligas ──
function PesoCalculadora({T}) {
  const [geoId,setGeoId]=useState("barra_redonda");
  const [liga,setLiga]=useState("Aço Carbono");
  const [densOverride,setDensOverride]=useState(null); // permite ajustar a densidade manualmente
  const [vals,setVals]=useState({});
  const [comprimento,setComprimento]=useState("");
  const [qtd,setQtd]=useState("1");
  const [precoKg,setPrecoKg]=useState("");
  const [showLigas,setShowLigas]=useState(false);

  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("peso_calc_prefs");if(r){const p=JSON.parse(r.value);if(p.geoId)setGeoId(p.geoId);if(p.liga)setLiga(p.liga);}}catch(_){}
    })();
  },[]);
  useEffect(()=>{
    (async()=>{
      try{await window.storage.set("peso_calc_prefs",JSON.stringify({geoId,liga}));}catch(_){}
    })();
    setVals({});
  },[geoId]);
  useEffect(()=>{ setDensOverride(null); },[liga]);

  const geo=GEOMETRIAS.find(g=>g.id===geoId);
  const densidade=densOverride??LIGA_DENSIDADES[liga];
  const setField=(k)=>(e)=>setVals(p=>({...p,[k]:e.target.value}));
  const parsedVals=Object.fromEntries(geo.fields.map(f=>[f.k,parseNum(vals[f.k])]));

  const areaMM2=calcAreaSecao(geoId,parsedVals);
  const compM=parseNum(comprimento);
  const q=Math.max(1,parseInt(qtd)||1);
  const pesoPorMetro=areaMM2!=null?(areaMM2*1000*densidade)/1_000_000:null; // kg/m
  const pesoUnit=areaMM2!=null&&compM!=null?(areaMM2*(compM*1000)*densidade)/1_000_000:null; // kg (1 peça)
  const pesoTotal=pesoUnit!=null?pesoUnit*q:null;
  const preco=parseNum(precoKg);
  const valorUnit=pesoUnit!=null&&preco!=null?pesoUnit*preco:null;
  const valorTotal=pesoTotal!=null&&preco!=null?pesoTotal*preco:null;

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 11px",color:T.text,fontSize:14,boxSizing:"border-box",outline:"none"};
  const lSt={display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600};

  return (
    <div>
      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>⚖️ Calculadora de Pesos</div>
        <div style={{fontSize:12,color:T.muted,marginBottom:18}}>Selecione a geometria e a liga, informe as medidas e o comprimento (em metros).</div>

        <label style={lSt}>Geometria</label>
        <div className="dg-grid dg-grid-3" style={{display:"grid",gap:8,marginBottom:16}}>
          {GEOMETRIAS.map(g=>(
            <button key={g.id} onClick={()=>setGeoId(g.id)} style={{
              display:"flex",alignItems:"center",gap:8,padding:"9px 12px",borderRadius:8,cursor:"pointer",textAlign:"left",
              background:geoId===g.id?"#3b82f620":T.card2,color:geoId===g.id?"#3b82f6":T.sub,
              border:`1.5px solid ${geoId===g.id?"#3b82f6":T.border}`,fontSize:12.5,fontWeight:geoId===g.id?600:400,transition:"all .15s",
            }}>
              <span style={{fontSize:16}}>{g.emoji}</span>{g.label}
            </button>
          ))}
        </div>

        <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:16}}>
          <div>
            <label style={lSt}>Liga / Material</label>
            <select value={liga} onChange={e=>setLiga(e.target.value)} style={iSt}>
              {Object.keys(LIGA_DENSIDADES).map(l=><option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label style={lSt}>Densidade (g/cm³) <span style={{color:T.faint,fontWeight:400}}>— ajustável</span></label>
            <input value={densOverride??densidade} onChange={e=>setDensOverride(parseNum(e.target.value)??densidade)} style={iSt}/>
          </div>
        </div>

        <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12,marginBottom:16}}>
          {geo.fields.map(f=>(
            <div key={f.k}>
              <label style={lSt}>{f.label}</label>
              <input value={vals[f.k]||""} onChange={setField(f.k)} placeholder="Ex: 25,4" style={iSt}/>
            </div>
          ))}
          <div>
            <label style={lSt}>Comprimento (m)</label>
            <input value={comprimento} onChange={e=>setComprimento(e.target.value)} placeholder="Ex: 6" style={iSt}/>
          </div>
          <div>
            <label style={lSt}>Quantidade de peças</label>
            <input value={qtd} onChange={e=>setQtd(e.target.value)} placeholder="1" style={iSt}/>
          </div>
          <div>
            <label style={lSt}>Preço por kg (R$) <span style={{color:T.faint,fontWeight:400}}>— opcional</span></label>
            <input value={precoKg} onChange={e=>setPrecoKg(e.target.value)} placeholder="Ex: 42,50" style={iSt}/>
          </div>
        </div>

        {areaMM2==null&&Object.values(vals).some(v=>v)&&(
          <div style={{background:"#ef444415",border:"1px solid #ef444440",color:"#ef4444",borderRadius:8,padding:"9px 12px",fontSize:12.5,marginBottom:16}}>
            Confira as medidas — para tubos, a espessura de parede não pode ser maior que metade da dimensão externa.
          </div>
        )}

        <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12}}>
          <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #06b6d4"}}>
            <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>Peso por Metro</div>
            <div style={{fontSize:19,fontWeight:700,color:"#06b6d4"}}>{pesoPorMetro!=null?fmtKg(pesoPorMetro):"—"}</div>
          </div>
          <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #3b82f6"}}>
            <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>Peso por Peça</div>
            <div style={{fontSize:19,fontWeight:700,color:"#3b82f6"}}>{pesoUnit!=null?fmtKg(pesoUnit):"—"}</div>
          </div>
          <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #10b981"}}>
            <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>Peso Total ({q}x)</div>
            <div style={{fontSize:19,fontWeight:700,color:"#10b981"}}>{pesoTotal!=null?fmtKg(pesoTotal):"—"}</div>
          </div>
        </div>
        {areaMM2!=null&&(
          <div style={{fontSize:11.5,color:T.faint,marginTop:12}}>Área da seção transversal: {new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2}).format(areaMM2)} mm² ({new Intl.NumberFormat("pt-BR",{maximumFractionDigits:4}).format(areaMM2/100)} cm²)</div>
        )}

        {preco!=null&&(
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12,marginTop:12}}>
            <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #f59e0b"}}>
              <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>💰 Valor por Metro</div>
              <div style={{fontSize:19,fontWeight:700,color:"#f59e0b"}}>{pesoPorMetro!=null?fmtRS(pesoPorMetro*preco):"—"}</div>
            </div>
            <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #f59e0b"}}>
              <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>💰 Valor por Peça</div>
              <div style={{fontSize:19,fontWeight:700,color:"#f59e0b"}}>{valorUnit!=null?fmtRS(valorUnit):"—"}</div>
            </div>
            <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #f59e0b"}}>
              <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>💰 Valor Total ({q}x)</div>
              <div style={{fontSize:19,fontWeight:700,color:"#f59e0b"}}>{valorTotal!=null?fmtRS(valorTotal):"—"}</div>
            </div>
          </div>
        )}
      </div>

      <div style={cSt}>
        <button onClick={()=>setShowLigas(!showLigas)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:"transparent",border:"none",cursor:"pointer",padding:0}}>
          <div style={{fontSize:14,fontWeight:600,color:T.text}}>🪙 Tabela de Ligas — Densidades de Referência</div>
          {showLigas?<ChevronUp size={16} color={T.muted}/>:<ChevronDown size={16} color={T.muted}/>}
        </button>
        {showLigas&&(
          <>
            <div style={{fontSize:11.5,color:T.faint,margin:"10px 0 14px"}}>Valores médios de referência. Ligas específicas do fornecedor podem variar — ajuste a densidade na calculadora acima se necessário.</div>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                <thead><tr style={{borderBottom:`1px solid ${T.border}`}}><th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Liga</th><th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Densidade (g/cm³)</th></tr></thead>
                <tbody>{Object.entries(LIGA_DENSIDADES).map(([l,d])=>(
                  <tr key={l} style={{borderBottom:`1px solid ${T.border}50`}}>
                    <td style={{padding:"8px 10px",color:T.text,fontWeight:500}}>{l}</td>
                    <td style={{padding:"8px 10px",color:T.sub}}>{d.toFixed(2)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── ConversorUnidades: conversão em tempo real, todos os campos editáveis ──
function ConversorUnidades({T}) {
  const [categoria,setCategoria]=useState("peso");
  const [fromUnit, setFromUnit] =useState(Object.values(CONVERSAO_CATEGORIAS)[0].unidades[1]?.key||CONVERSAO_CATEGORIAS.peso.unidades[1].key);
  const [valor,    setValor]    =useState("1");
  const [durUnit,  setDurUnit]  =useState("hb");
  const [durValor, setDurValor] =useState("200");

  const cat=CONVERSAO_CATEGORIAS[categoria];
  const changeCategoria=(c)=>{
    setCategoria(c);
    if(c!=="dureza")setFromUnit(CONVERSAO_CATEGORIAS[c].unidades[1]?.key||CONVERSAO_CATEGORIAS[c].unidades[0].key);
    setValor("1");
  };

  const fromDef=cat?.unidades.find(u=>u.key===fromUnit);
  const baseValue=(()=>{ const n=parseNum(valor); return n==null||!fromDef?null:n*fromDef.factor; })();

  // ── Dureza: kgf/mm²=HB=HV (exato/proporcional) + MPa (exato) + HRC/HRB/HR30T (tabela de referência p/ aço) ──
  const dVal=parseNum(durValor);
  let baseHB=null;
  if(dVal!=null){
    if(durUnit==="kgfmm2"||durUnit==="hb")baseHB=dVal;
    else if(durUnit==="mpa")baseHB=dVal/9.80665;
    else if(durUnit==="hv")baseHB=interpDureza(DUREZA_ACO_TABLE,"hv","hb",dVal)??dVal;
    else if(durUnit==="hrc")baseHB=interpDureza(DUREZA_ACO_TABLE,"hrc","hb",dVal);
    else if(durUnit==="hrb")baseHB=interpDureza(DUREZA_ACO_TABLE,"hrb","hb",dVal);
    else if(durUnit==="hr30t")baseHB=interpDureza(DUREZA_ACO_TABLE,"hrb","hb",hr30tToHrb(dVal));
  }
  const dHV=baseHB!=null?(interpDureza(DUREZA_ACO_TABLE,"hb","hv",baseHB)??baseHB):null;
  const dHRC=baseHB!=null?interpDureza(DUREZA_ACO_TABLE,"hb","hrc",baseHB):null;
  const dHRB=baseHB!=null?interpDureza(DUREZA_ACO_TABLE,"hb","hrb",baseHB):null;
  const dHR30T=hrbToHr30t(dHRB);
  const dMPA=baseHB!=null?baseHB*9.80665:null;
  const durezaRows=[
    {key:"kgfmm2",label:"kgf/mm²",             val:baseHB, group:"exato"},
    {key:"hb",    label:"HB (Brinell)",        val:baseHB, group:"exato"},
    {key:"hv",    label:"HV (Vickers)",        val:dHV,    group:"exato"},
    {key:"mpa",   label:"MPa",                 val:dMPA,   group:"exato"},
    {key:"hrc",   label:"HRC (Rockwell C)",    val:dHRC,   group:"steel"},
    {key:"hrb",   label:"HRB (Rockwell B)",    val:dHRB,   group:"steel"},
    {key:"hr30t", label:"HR30T (Superficial)", val:dHR30T, group:"steel"},
  ];

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:16,fontWeight:600,boxSizing:"border-box",outline:"none"};

  const TABS=[...Object.entries(CONVERSAO_CATEGORIAS),["dureza",{label:"Dureza",emoji:"🔨"}]];

  return (
    <div style={{...cSt,borderTop:"3px solid #3b82f6"}}>
      <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>🔄 Conversor de Unidades</div>
      <div style={{fontSize:12,color:T.muted,marginBottom:18}}>Digite um valor em qualquer campo — os demais convertem automaticamente.</div>

      <div style={{display:"flex",gap:8,marginBottom:18,flexWrap:"wrap"}}>
        {TABS.map(([key,c])=>(
          <button key={key} onClick={()=>changeCategoria(key)} style={{
            display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:8,cursor:"pointer",
            background:categoria===key?"#3b82f620":T.card2,color:categoria===key?"#3b82f6":T.sub,
            border:`1.5px solid ${categoria===key?"#3b82f6":T.border}`,fontSize:13,fontWeight:categoria===key?600:400,
          }}>
            <span style={{fontSize:15}}>{c.emoji}</span>{c.label}
          </button>
        ))}
      </div>

      {categoria==="dureza"?(
        <>
          <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:8,padding:"10px 12px",marginBottom:16,fontSize:11.5,color:T.sub,lineHeight:1.5}}>
            <strong style={{color:"#f59e0b"}}>⚠️ kgf/mm², HB, HV e MPa</strong> são conversões exatas, válidas pra qualquer material.
            Já <strong style={{color:"#f59e0b"}}>HRC, HRB e HR30T</strong> usam uma tabela de referência calibrada pra <strong>aço-carbono/liga</strong> — pra cobre, latão, alumínio e bronze o valor real pode divergir.
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {durezaRows.map((r,i)=>{
              const isFrom=r.key===durUnit;
              const displayVal=isFrom?durValor:fmtDureza(r.val);
              const prevGroup=i>0?durezaRows[i-1].group:r.group;
              return (
                <div key={r.key}>
                  {r.group!==prevGroup&&<div style={{borderTop:`1px dashed ${T.border}`,margin:"6px 0 10px"}}/>}
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:170,flexShrink:0,fontSize:13,color:isFrom?"#3b82f6":T.muted,fontWeight:isFrom?700:500}}>{r.label}</div>
                    <input
                      value={displayVal}
                      onChange={e=>{setDurUnit(r.key);setDurValor(e.target.value);}}
                      onFocus={()=>{if(!isFrom){setDurUnit(r.key);setDurValor(displayVal.replace(/\./g,"").replace(",","."));}}}
                      placeholder="0"
                      style={{...iSt,borderColor:isFrom?"#3b82f6":T.border,background:isFrom?T.inputBg:T.card2}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {cat.unidades.map(u=>{
            const isFrom=u.key===fromUnit;
            const displayVal=isFrom?valor:(baseValue!=null?fmtConv(baseValue/u.factor):"");
            return (
              <div key={u.key} style={{display:"flex",alignItems:"center",gap:12,padding:"4px 0"}}>
                <div style={{width:150,flexShrink:0,fontSize:13,color:isFrom?"#3b82f6":T.muted,fontWeight:isFrom?700:500}}>{u.label}</div>
                <input
                  value={displayVal}
                  onChange={e=>{setFromUnit(u.key);setValor(e.target.value);}}
                  onFocus={()=>{if(!isFrom){setFromUnit(u.key);setValor(displayVal.replace(/\./g,"").replace(",","."));}}}
                  placeholder="0"
                  style={{...iSt,borderColor:isFrom?"#3b82f6":T.border,background:isFrom?T.inputBg:T.card2}}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── ConversorPage: wrapper de página completa ──
function ConversorPage({T,onBack}) {
  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>
      <ConversorUnidades T={T}/>
    </div>
  );
}

// ── TabelaLigasPage: composição química por família de material, com busca ──
function TabelaLigasPage({T,onBack}) {
  const familias=Object.entries(TABELA_LIGAS);
  const [fam,setFam]=useState(familias[0][0]);
  const [busca,setBusca]=useState("");

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const dados=TABELA_LIGAS[fam];
  const filtradas=dados.ligas.filter(l=>{
    const q=busca.trim().toLowerCase();
    if(!q)return true;
    return l.designacao.toLowerCase().includes(q)||l.nome.toLowerCase().includes(q)||l.composicao.toLowerCase().includes(q);
  });

  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>

      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>🪙 Tabela de Ligas — Composição Química</div>
        <div style={{fontSize:12,color:T.muted}}>
          Seleção curada de ligas comerciais mais usadas, com dados de referência (CDA/UNS, Aluminum Association, SAE/AISI). Não é uma lista exaustiva de todas as normas existentes.
        </div>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {familias.map(([key,f])=>(
          <button key={key} onClick={()=>{setFam(key);setBusca("");}} style={{
            display:"flex",alignItems:"center",gap:6,padding:"8px 14px",borderRadius:8,cursor:"pointer",
            background:fam===key?f.cor+"20":T.card2,color:fam===key?f.cor:T.sub,
            border:`1.5px solid ${fam===key?f.cor:T.border}`,fontSize:13,fontWeight:fam===key?600:400,
          }}>
            <span style={{fontSize:15}}>{f.emoji}</span>{f.label}
          </button>
        ))}
      </div>

      <div style={{...cSt,marginBottom:16,borderTop:`3px solid ${dados.cor}`}}>
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder={`Buscar em ${dados.label}... (designação, nome ou elemento)`}
          style={{width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:14,boxSizing:"border-box",outline:"none",marginBottom:16}}/>

        {filtradas.length===0?(
          <div style={{textAlign:"center",padding:30,color:T.faint,fontSize:13}}>Nenhuma liga encontrada para "{busca}".</div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {filtradas.map(l=>(
              <div key={l.designacao} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8,marginBottom:8}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:T.text}}>{l.designacao}</div>
                    <div style={{fontSize:12.5,color:dados.cor,fontWeight:600}}>{l.nome}</div>
                  </div>
                  <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"4px 10px",fontSize:12,color:T.sub,whiteSpace:"nowrap"}}>
                    ρ ≈ {l.densidade.toFixed(2)} g/cm³
                  </div>
                </div>
                <div style={{fontSize:12.5,color:T.sub,marginBottom:10,fontFamily:"monospace"}}>{l.composicao}</div>
                <div className="dg-grid dg-grid-2" style={{display:"grid",gap:8,marginBottom:10}}>
                  <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px"}}>
                    <div style={{fontSize:10,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:2}}>🔥 Faixa de Fusão</div>
                    <div style={{fontSize:12.5,color:"#ef4444",fontWeight:600}}>{l.fusao}</div>
                  </div>
                  <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px"}}>
                    <div style={{fontSize:10,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:2}}>🌡️ Tratamento Térmico</div>
                    <div style={{fontSize:12.5,color:"#f59e0b",fontWeight:600}}>{l.tratamento}</div>
                  </div>
                </div>
                <div style={{fontSize:11.5,color:T.faint}}><strong style={{color:T.muted}}>Aplicações:</strong> {l.aplicacoes}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{fontSize:11,color:T.faint,textAlign:"center"}}>
        Valores de composição em % de massa, faixas típicas de norma. Densidades, faixas de fusão e temperaturas de tratamento são valores de referência — podem variar conforme têmpera, elementos residuais e fornecedor. Consulte o certificado de qualidade para aplicações críticas.
      </div>
    </div>
  );
}

// ── TabelaMedidasPage: bitolas comerciais (Barras, Tubos, Chapas), peso/m calculado ao vivo ──
function TabelaMedidasPage({T,onBack}) {
  const ABAS=[
    {key:"barras", label:"Barras",         emoji:"📏", cor:"#3b82f6", subs:["barra_redonda","barra_quadrada","barra_sextavada","barra_chata"]},
    {key:"tubos",  label:"Tubos",           emoji:"🔩", cor:"#06b6d4", subs:["tubo_redondo","tubo_quadrado","tubo_retangular"]},
    {key:"chapas", label:"Chapas / Fitas",  emoji:"▯",  cor:"#8b5cf6", subs:["chapa"]},
    {key:"laminados", label:"Laminados",    emoji:"📊", cor:"#f59e0b", subs:["cantoneira","perfil_u"]},
    {key:"gauges", label:"Fios (BWG/AWG)",  emoji:"🧵", cor:"#ec4899", subs:["bwg","awg"]},
  ];
  const [aba,setAba]=useState("barras");
  const [sub,setSub]=useState("barra_redonda");
  const [liga,setLiga]=useState("Aço Carbono");
  const [parede,setParede]=useState(null);

  const changeAba=(a)=>{setAba(a);const first=ABAS.find(x=>x.key===a).subs[0];setSub(first);setParede(BITOLAS_PADRAO[first].parede?BITOLAS_PADRAO[first].parede[0]:null);};
  const changeSub=(s)=>{setSub(s);setParede(BITOLAS_PADRAO[s].parede?BITOLAS_PADRAO[s].parede[0]:null);};

  const dados=BITOLAS_PADRAO[sub];
  const isCatalogo=dados.tipo==="catalogo";
  const isGauge=dados.tipo==="gauge";
  const isGaugeCalc=dados.tipo==="gauge_calc";
  const densidade=LIGA_DENSIDADES[liga];
  const abaAtual=ABAS.find(a=>a.key===aba);

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const SUB_LABELS={barra_redonda:"Redonda",barra_quadrada:"Quadrada",barra_sextavada:"Sextavada",barra_chata:"Chata",tubo_redondo:"Redondo",tubo_quadrado:"Quadrado",tubo_retangular:"Retangular",chapa:"Chapa/Fita",cantoneira:"Cantoneira (L)",perfil_u:"Perfil U",bwg:"BWG",awg:"AWG"};

  // Calcula peso/m (ou peso/m² para chapa) usando as mesmas fórmulas da Calculadora de Pesos
  const pesoPorMetro=(valOrPar)=>{
    let area=null;
    if(sub==="barra_redonda")     area=calcAreaSecao("barra_redonda",{d:valOrPar});
    else if(sub==="barra_quadrada") area=calcAreaSecao("barra_quadrada",{lado:valOrPar});
    else if(sub==="barra_sextavada")area=calcAreaSecao("barra_sextavada",{faces:valOrPar});
    else if(sub==="barra_chata")  area=calcAreaSecao("chapa_fita",{largura:valOrPar[0],esp:valOrPar[1]});
    else if(sub==="tubo_redondo") area=calcAreaSecao("tubo_redondo",{od:valOrPar,esp:parede});
    else if(sub==="tubo_quadrado")area=calcAreaSecao("tubo_quadrado",{lado:valOrPar,esp:parede});
    else if(sub==="tubo_retangular")area=calcAreaSecao("tubo_retangular",{largura:valOrPar[0],altura:valOrPar[1],esp:parede});
    else if(sub==="chapa")        area=calcAreaSecao("chapa_fita",{largura:1000,esp:valOrPar}); // kg/m² (largura=1m)
    else if(sub==="cantoneira")   area=calcAreaSecao("cantoneira",{aba:valOrPar,esp:parede});
    else if(sub==="awg")          area=calcAreaSecao("arame",{d:valOrPar});
    if(area==null)return null;
    return (area*1000*densidade)/1_000_000;
  };

  const linhas=(isCatalogo||isGauge)?[]:isGaugeCalc?dados.gauges.map(g=>({gauge:AWG_LABEL(g),mm:calcAWG(g)})):(dados.pares||dados.valores).map(v=>({key:Array.isArray(v)?v.join("×"):v, val:v, peso:pesoPorMetro(v)}));

  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>

      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>📐 Tabela de Medidas Padronizadas</div>
        <div style={{fontSize:12,color:T.muted}}>
          Bitolas comerciais mais usadas no mercado brasileiro (referência Gerdau/NBR 8580 e mercado de metalon). O peso por metro de Barras, Tubos, Chapas e Arame (AWG) é <strong style={{color:T.text}}>calculado ao vivo</strong> com a mesma fórmula da Calculadora de Pesos. Perfis Laminados usam peso de catálogo, e BWG é tabela de referência de espessura de parede.
        </div>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        {ABAS.map(a=>(
          <button key={a.key} onClick={()=>changeAba(a.key)} style={{
            display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:8,cursor:"pointer",
            background:aba===a.key?a.cor+"20":T.card2,color:aba===a.key?a.cor:T.sub,
            border:`1.5px solid ${aba===a.key?a.cor:T.border}`,fontSize:13,fontWeight:aba===a.key?600:400,
          }}>
            <span style={{fontSize:15}}>{a.emoji}</span>{a.label}
          </button>
        ))}
      </div>

      <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
        {abaAtual.subs.map(s=>(
          <button key={s} onClick={()=>changeSub(s)} style={{
            padding:"6px 12px",borderRadius:20,cursor:"pointer",fontSize:12.5,fontWeight:sub===s?600:400,
            background:sub===s?abaAtual.cor+"20":"transparent",color:sub===s?abaAtual.cor:T.faint,
            border:`1px solid ${sub===s?abaAtual.cor:T.border}`,
          }}>{SUB_LABELS[s]}</button>
        ))}
      </div>

      {aba==="laminados"&&(
        <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:8,padding:"10px 12px",marginBottom:16,fontSize:11.5,color:T.sub,lineHeight:1.5}}>
          <strong style={{color:"#f59e0b"}}>⚠️ Cobertura parcial:</strong> por enquanto só temos Cantoneira de Abas Iguais (calculada) e Perfil U Dobrado (catálogo). Perfil I e Perfil T ainda não têm dado de catálogo confiável levantado — podem ser adicionados depois.
        </div>
      )}
      {sub==="bwg"&&(
        <div style={{background:"#ec489915",border:"1px solid #ec489940",borderRadius:8,padding:"10px 12px",marginBottom:16,fontSize:11.5,color:T.sub,lineHeight:1.5}}>
          Tabela de referência (não é fórmula matemática — o BWG é histórico). Usado principalmente pra especificar <strong style={{color:T.text}}>espessura de parede de tubos</strong> em trocadores de calor e caldeiras.
        </div>
      )}
      {sub==="awg"&&(
        <div style={{background:"#ec489915",border:"1px solid #ec489940",borderRadius:8,padding:"10px 12px",marginBottom:16,fontSize:11.5,color:T.sub,lineHeight:1.5}}>
          Calculado ao vivo pela fórmula oficial: d(mm) = 0,127 × 92^((36-n)/39). Peso por metro calculado como arame (seção circular maciça).
        </div>
      )}

      <div style={{...cSt,borderTop:`3px solid ${abaAtual.cor}`}}>
        {(!isCatalogo&&!isGauge)&&(
          <div style={{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap",alignItems:"flex-end"}}>
            <div style={{minWidth:180}}>
              <label style={{display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600}}>Material (densidade)</label>
              <select value={liga} onChange={e=>setLiga(e.target.value)} style={{width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px",color:T.text,fontSize:13.5}}>
                {Object.keys(LIGA_DENSIDADES).map(l=><option key={l} value={l}>{l} ({LIGA_DENSIDADES[l].toFixed(2)} g/cm³)</option>)}
              </select>
            </div>
            {dados.parede&&(
              <div>
                <label style={{display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600}}>{sub==="cantoneira"?"Espessura (mm)":"Espessura de Parede (mm)"}</label>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {dados.parede.map(p=>(
                    <button key={p} onClick={()=>setParede(p)} style={{
                      padding:"7px 12px",borderRadius:6,cursor:"pointer",fontSize:12.5,fontWeight:parede===p?600:400,
                      background:parede===p?abaAtual.cor+"20":T.card2,color:parede===p?abaAtual.cor:T.sub,
                      border:`1px solid ${parede===p?abaAtual.cor:T.border}`,
                    }}>{fmtMM(p)}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {isCatalogo&&(
          <div style={{fontSize:11.5,color:T.faint,marginBottom:14}}>Peso de catálogo (aço-carbono) — fonte: catálogo comercial de perfil U dobrado a frio. Não recalculável por material.</div>
        )}

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13.5}}>
            <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
              {isCatalogo?(
                <>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Designação</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Alma (mm)</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Espessura (mm)</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Peso (kg/m)</th>
                </>
              ):isGauge?(
                <>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Gauge BWG</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Espessura (mm)</th>
                </>
              ):isGaugeCalc?(
                <>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Gauge AWG</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Diâmetro (mm)</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Peso Nominal (kg/m)</th>
                </>
              ):(
                <>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>{dados.unidade}</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>{sub==="chapa"?"Peso (kg/m²)":"Peso Nominal (kg/m)"}</th>
                </>
              )}
            </tr></thead>
            <tbody>
              {isCatalogo?dados.itens.map((it,i)=>(
                <tr key={i} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"9px 10px",color:T.text,fontWeight:600}}>{it.designacao}</td>
                  <td style={{padding:"9px 10px",color:T.sub}}>{fmtMM(it.alma)}</td>
                  <td style={{padding:"9px 10px",color:T.sub}}>{fmtMM(it.esp)}</td>
                  <td style={{padding:"9px 10px",color:"#f59e0b",fontWeight:600}}>{it.peso.toFixed(2).replace(".",",")} kg/m</td>
                </tr>
              )):isGauge?dados.itens.map((it,i)=>(
                <tr key={i} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"9px 10px",color:T.text,fontWeight:700}}>BWG {it.gauge}</td>
                  <td style={{padding:"9px 10px",color:"#ec4899",fontWeight:600}}>{fmtMM(it.mm)}</td>
                </tr>
              )):isGaugeCalc?linhas.map(l=>(
                <tr key={l.gauge} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"9px 10px",color:T.text,fontWeight:700}}>AWG {l.gauge}</td>
                  <td style={{padding:"9px 10px",color:"#ec4899",fontWeight:600}}>{fmtMM(l.mm)}</td>
                  <td style={{padding:"9px 10px",color:"#3b82f6",fontWeight:600}}>{fmtKg(pesoPorMetro(l.mm))}</td>
                </tr>
              )):linhas.map(l=>(
                <tr key={l.key} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"9px 10px",color:T.text,fontWeight:600}}>{Array.isArray(l.val)?l.val.map(fmtMM).join(" × "):fmtMM(l.val)}</td>
                  <td style={{padding:"9px 10px",color:"#3b82f6",fontWeight:600}}>{l.peso!=null?fmtKg(l.peso):"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{fontSize:11,color:T.faint,textAlign:"center",marginTop:12}}>
        Lista de bitolas mais comuns — não é exaustiva de todas as variações de fornecedor. Tolerância de massa padrão da indústria: ±10% a ±12,5%.
      </div>
    </div>
  );
}


// ── TabelaTolerancePage: tolerâncias ISO 286, calculadas ao vivo pela fórmula oficial ──
function TabelaTolerancePage({T,onBack}) {
  const [nominal,setNominal]=useState("60");
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const n=parseNum(nominal);
  const resultado=n!=null?calcISO286(n):null;

  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>

      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>📏 Tolerâncias Dimensionais (ISO 286)</div>
        <div style={{fontSize:12,color:T.muted}}>
          Calculado ao vivo pela fórmula oficial da norma (i = 0,45×D<sup>1/3</sup> + 0,001×D), não é uma tabela fixa digitada — funciona pra qualquer medida entre 1 e 500mm. Graus IT5 a IT16 (faixa de uso comercial/industrial mais comum).
        </div>
      </div>

      <div style={{...cSt,marginBottom:16}}>
        <label style={{display:"block",fontSize:12,color:T.sub,marginBottom:6,fontWeight:600}}>Medida Nominal (mm)</label>
        <input value={nominal} onChange={e=>setNominal(e.target.value)} placeholder="Ex: 60"
          style={{width:"100%",maxWidth:240,background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:16,fontWeight:600,boxSizing:"border-box",outline:"none"}}/>
        {n!=null&&(n<=0||n>500)&&(
          <div style={{marginTop:10,fontSize:12,color:"#ef4444"}}>Faixa válida: acima de 0 até 500mm (acima disso a norma usa outra fórmula, fora do escopo deste módulo).</div>
        )}
      </div>

      {resultado&&(
        <>
          <div style={{...cSt,borderTop:"3px solid #8b5cf6",marginBottom:16}}>
            <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:4}}>🔤 Classes de Ajuste (Furo H / Eixo h,g,f,e,d)</div>
            <div style={{fontSize:11.5,color:T.muted,marginBottom:16}}>
              Furo sempre na base H (EI=0, sistema mais usado na indústria). Escopo: letras de eixo mais comuns comercialmente — não é o sistema completo de 28 letras da norma.
            </div>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:13.5}}>
                <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Classe</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Desvio Superior (mm)</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Desvio Inferior (mm)</th>
                  <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Faixa da Medida (mm)</th>
                </tr></thead>
                <tbody>{ISO286_CLASSES_COMUNS.map(c=>{
                  const r=calcClasseAjuste(n,c);
                  if(!r)return null;
                  const sup=c.tipo==="furo"?r.es:r.es, inf=c.tipo==="furo"?r.ei:r.ei;
                  const supMM=sup/1000, infMM=inf/1000;
                  const max=(n+supMM), min=(n+infMM);
                  return (
                    <tr key={c.label} style={{borderBottom:`1px solid ${T.border}50`}}>
                      <td style={{padding:"9px 10px",color:c.tipo==="furo"?"#3b82f6":"#8b5cf6",fontWeight:700}}>{c.label}</td>
                      <td style={{padding:"9px 10px",color:T.text}}>{supMM>=0?"+":""}{supMM.toFixed(4).replace(".",",")}</td>
                      <td style={{padding:"9px 10px",color:T.text}}>{infMM>=0?"+":""}{infMM.toFixed(4).replace(".",",")}</td>
                      <td style={{padding:"9px 10px",color:T.sub}}>{min.toFixed(4).replace(".",",")} — {max.toFixed(4).replace(".",",")}</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </div>

          <div style={{...cSt,borderTop:"3px solid #10b981"}}>
          <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:10}}>📐 Largura da Tolerância por Grau IT</div>
          <div style={{fontSize:12.5,color:T.muted,marginBottom:16}}>
            Faixa de medida: <strong style={{color:T.text}}>{`>${resultado.faixa[0]} a ${resultado.faixa[1]}mm`}</strong> · Unidade de tolerância (i): <strong style={{color:T.text}}>{(resultado.i/1000).toFixed(5).replace(".",",")} mm</strong>
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13.5}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
                <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Grau IT</th>
                <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Tolerância (mm)</th>
                <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>± (mm)</th>
                <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Uso Típico</th>
              </tr></thead>
              <tbody>{resultado.graus.map(g=>(
                <tr key={g.grau} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"9px 10px",color:"#3b82f6",fontWeight:700}}>IT{g.grau}</td>
                  <td style={{padding:"9px 10px",color:T.text,fontWeight:600}}>{(g.um/1000).toFixed(4).replace(".",",")}</td>
                  <td style={{padding:"9px 10px",color:T.sub}}>±{(g.um/2000).toFixed(4).replace(".",",")}</td>
                  <td style={{padding:"9px 10px",color:T.faint,fontSize:12.5}}>{ISO286_USO[g.grau]}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          </div>
        </>
      )}

      <div style={{fontSize:11,color:T.faint,textAlign:"center",marginTop:12}}>
        Sistema base-furo (H). Desvios de eixo cobrem as letras d, e, f, g, h — as mais usadas comercialmente. Para outras letras (j, k, m, n, p...) ou sistema base-eixo, consulte a norma completa.
      </div>
    </div>
  );
}

// ── MateriaPrimaPage: calcula insumos brutos necessários p/ produzir um lote líquido de liga ──
function MateriaPrimaPage({T,onBack}) {
  const [ligas,setLigas]=useState([]);
  const [loading,setLoading]=useState(true);
  const [ligaId,setLigaId]=useState(null);
  const [qtdLiquida,setQtdLiquida]=useState("10");
  const [unidade,setUnidade]=useState("ton"); // ton | kg
  const [showGerenciar,setShowGerenciar]=useState(false);
  const [editando,setEditando]=useState(null); // liga sendo editada/criada
  const [confirmDel,setConfirmDel]=useState(null);

  useEffect(()=>{
    (async()=>{
      let list=null;
      try{const r=await window.storage.get("materia_prima_ligas");if(r)list=JSON.parse(r.value);}catch(_){}
      if(!list||list.length===0){
        list=MATERIA_PRIMA_SEED;
        try{await window.storage.set("materia_prima_ligas",JSON.stringify(list));}catch(_){}
      }
      setLigas(list);
      setLigaId(list[0]?.id||null);
      setLoading(false);
    })();
  },[]);

  const persist=async(list)=>{setLigas(list);try{await window.storage.set("materia_prima_ligas",JSON.stringify(list));}catch(_){}};
  const liga=ligas.find(l=>l.id===ligaId);
  const somaPercentual=liga?liga.componentes.reduce((s,c)=>s+(parseNum(c.percentual)||0),0):0;

  const netKg=(parseNum(qtdLiquida)||0)*(unidade==="ton"?1000:1);
  const perdaFrac=liga?(parseNum(liga.perda)||0)/100:0;
  const brutoTotal=liga&&netKg>0&&perdaFrac<1?netKg/(1-perdaFrac):null;
  const perdaKg=brutoTotal!=null?brutoTotal-netKg:null;
  const porElemento=liga&&brutoTotal!=null?liga.componentes.map(c=>({elemento:c.elemento,percentual:c.percentual,kg:brutoTotal*(parseNum(c.percentual)||0)/100})):[];

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 11px",color:T.text,fontSize:14,boxSizing:"border-box",outline:"none"};
  const lSt={display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600};

  const novaLiga=()=>setEditando({id:"l_"+Date.now(),nome:"",perda:"3",componentes:[{elemento:"",percentual:""}]});
  const editarLiga=(l)=>setEditando(JSON.parse(JSON.stringify(l)));
  const addComponente=()=>setEditando(p=>({...p,componentes:[...p.componentes,{elemento:"",percentual:""}]}));
  const removeComponente=(i)=>setEditando(p=>({...p,componentes:p.componentes.filter((_,idx)=>idx!==i)}));
  const setComponente=(i,k)=>(e)=>setEditando(p=>{const c=[...p.componentes];c[i]={...c[i],[k]:e.target.value};return{...p,componentes:c};});
  const salvarLiga=async()=>{
    if(!editando.nome.trim()){toast("Dê um nome para a liga.","error");return;}
    if(editando.componentes.some(c=>!c.elemento.trim()||c.percentual==="")){toast("Preencha todos os elementos e percentuais.","error");return;}
    const existe=ligas.some(l=>l.id===editando.id);
    const novaLista=existe?ligas.map(l=>l.id===editando.id?editando:l):[...ligas,editando];
    await persist(novaLista);
    setLigaId(editando.id);
    setEditando(null);
    toast(`Liga "${editando.nome}" salva com sucesso!`);
  };
  const excluirLiga=async(id)=>{
    const nova=ligas.filter(l=>l.id!==id);
    await persist(nova);
    if(ligaId===id)setLigaId(nova[0]?.id||null);
    setConfirmDel(null);
    toast("Liga excluída.","info");
  };

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:14}}>
        {Array.from({length:3}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
    </div>
  );

  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>

      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10}}>
          <div>
            <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>🧪 Cálculo de Matéria-Prima</div>
            <div style={{fontSize:12,color:T.muted}}>Calcula quanto de insumo bruto enviar pra usina pra obter uma quantidade líquida de liga, já considerando a perda de fusão.</div>
          </div>
          <button onClick={()=>{setShowGerenciar(!showGerenciar);setEditando(null);}} style={{display:"flex",alignItems:"center",gap:6,background:showGerenciar?T.card2:"#3b82f620",color:showGerenciar?T.sub:"#3b82f6",border:`1px solid ${showGerenciar?T.border:"#3b82f6"}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,fontWeight:600,flexShrink:0}}>⚙ Gerenciar Ligas</button>
        </div>
      </div>

      {showGerenciar&&(
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #f59e0b"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>Ligas Cadastradas</div>
            {!editando&&<button onClick={novaLiga} style={{display:"flex",alignItems:"center",gap:5,background:"#3b82f620",color:"#3b82f6",border:"none",borderRadius:6,padding:"6px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600}}><Plus size={13}/> Nova Liga</button>}
          </div>

          {!editando?(
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {ligas.map(l=>{
                const soma=l.componentes.reduce((s,c)=>s+(parseNum(c.percentual)||0),0);
                return (
                  <div key={l.id} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:12}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                      <div>
                        <div style={{fontSize:13.5,fontWeight:600,color:T.text}}>{l.nome} <span style={{fontSize:11,color:T.faint,fontWeight:400}}>· perda {l.perda}%</span></div>
                        <div style={{fontSize:12,color:T.sub,marginTop:3}}>{l.componentes.map(c=>`${c.elemento} ${c.percentual}%`).join(" · ")} {soma!==100&&<span style={{color:"#ef4444"}}> (soma {soma}%, deveria ser 100%)</span>}</div>
                      </div>
                      <div style={{display:"flex",gap:6,flexShrink:0}}>
                        <button onClick={()=>editarLiga(l)} style={{background:"#3b82f620",color:"#60a5fa",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer"}}><Edit2 size={12}/></button>
                        {confirmDel===l.id?(
                          <>
                            <button onClick={()=>excluirLiga(l.id)} style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:11,fontWeight:600}}>Confirmar</button>
                            <button onClick={()=>setConfirmDel(null)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:11}}>Cancelar</button>
                          </>
                        ):(
                          <button onClick={()=>setConfirmDel(l.id)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer"}}><Trash2 size={12}/></button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {ligas.length===0&&<div style={{textAlign:"center",padding:20,color:T.faint,fontSize:13}}>Nenhuma liga cadastrada ainda.</div>}
            </div>
          ):(
            <div>
              <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:14}}>
                <div>
                  <label style={lSt}>Nome da Liga</label>
                  <input value={editando.nome} onChange={e=>setEditando(p=>({...p,nome:e.target.value}))} placeholder="Ex: Latão C272" style={iSt}/>
                </div>
                <div>
                  <label style={lSt}>Perda de Fusão (%)</label>
                  <input value={editando.perda} onChange={e=>setEditando(p=>({...p,perda:e.target.value}))} placeholder="Ex: 3" style={iSt}/>
                </div>
              </div>
              <label style={lSt}>Componentes (deve somar 100%)</label>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:10}}>
                {editando.componentes.map((c,i)=>(
                  <div key={i} style={{display:"flex",gap:8,alignItems:"center"}}>
                    <input value={c.elemento} onChange={setComponente(i,"elemento")} placeholder="Ex: Cobre" style={{...iSt,flex:2}}/>
                    <input value={c.percentual} onChange={setComponente(i,"percentual")} placeholder="% Ex: 63" style={{...iSt,flex:1}}/>
                    {editando.componentes.length>1&&<button onClick={()=>removeComponente(i)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"9px 11px",cursor:"pointer",flexShrink:0}}><Trash2 size={12}/></button>}
                  </div>
                ))}
              </div>
              <button onClick={addComponente} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:"#3b82f6",border:"1px dashed #3b82f6",borderRadius:6,padding:"6px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600,marginBottom:16}}><Plus size={12}/> Adicionar Elemento</button>
              <div style={{display:"flex",justifyContent:"flex-end",gap:8}}>
                <button onClick={()=>setEditando(null)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>Cancelar</button>
                <button onClick={salvarLiga} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:600,fontSize:14}}><Save size={14}/> Salvar Liga</button>
              </div>
            </div>
          )}
        </div>
      )}

      {ligas.length===0&&!showGerenciar?(
        <div style={{...cSt,textAlign:"center",padding:52}}>
          <div className="dg-empty-icon" style={{width:64,height:64,borderRadius:"50%",background:"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:30}}>🧪</div>
          <div style={{color:T.text,fontSize:16,fontWeight:600,marginBottom:6}}>Nenhuma liga cadastrada</div>
          <div style={{color:T.faint,fontSize:13}}>Clique em <strong style={{color:"#60a5fa"}}>Gerenciar Ligas</strong> pra cadastrar a primeira.</div>
        </div>
      ):ligas.length>0&&(
        <div style={{...cSt,borderTop:"3px solid #10b981"}}>
          <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:16}}>
            <div>
              <label style={lSt}>Liga</label>
              <select value={ligaId||""} onChange={e=>setLigaId(e.target.value)} style={iSt}>
                {ligas.map(l=><option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
            </div>
            <div>
              <label style={lSt}>Quantidade Líquida Desejada</label>
              <div style={{display:"flex",gap:8}}>
                <input value={qtdLiquida} onChange={e=>setQtdLiquida(e.target.value)} placeholder="Ex: 10" style={iSt}/>
                <select value={unidade} onChange={e=>setUnidade(e.target.value)} style={{...iSt,maxWidth:110}}>
                  <option value="ton">toneladas</option>
                  <option value="kg">kg</option>
                </select>
              </div>
            </div>
          </div>

          {liga&&somaPercentual!==100&&(
            <div style={{background:"#ef444415",border:"1px solid #ef444440",color:"#ef4444",borderRadius:8,padding:"9px 12px",fontSize:12.5,marginBottom:16}}>
              ⚠️ Os componentes dessa liga somam {somaPercentual}%, não 100%. Corrija em "Gerenciar Ligas" pra o cálculo ficar exato.
            </div>
          )}

          {brutoTotal!=null&&(
            <>
              <div className="dg-grid dg-grid-2" style={{display:"grid",gap:12,marginBottom:16}}>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #3b82f6"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>Insumo Bruto Total a Enviar</div>
                  <div style={{fontSize:22,fontWeight:700,color:"#3b82f6"}}>{fmtKg(brutoTotal)}</div>
                </div>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #ef4444"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",letterSpacing:.4,marginBottom:4}}>Perda Estimada na Fusão ({liga.perda}%)</div>
                  <div style={{fontSize:22,fontWeight:700,color:"#ef4444"}}>{fmtKg(perdaKg)}</div>
                </div>
              </div>

              <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Distribuição por Matéria-Prima</div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:13.5}}>
                  <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
                    <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Elemento</th>
                    <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>% da Composição</th>
                    <th style={{padding:"8px 10px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase"}}>Quantidade a Enviar</th>
                  </tr></thead>
                  <tbody>{porElemento.map(p=>(
                    <tr key={p.elemento} style={{borderBottom:`1px solid ${T.border}50`}}>
                      <td style={{padding:"9px 10px",color:T.text,fontWeight:600}}>{p.elemento}</td>
                      <td style={{padding:"9px 10px",color:T.sub}}>{p.percentual}%</td>
                      <td style={{padding:"9px 10px",color:"#10b981",fontWeight:700}}>{fmtKg(p.kg)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      <div style={{fontSize:11,color:T.faint,textAlign:"center",marginTop:12}}>
        Fórmula: Insumo Bruto = Líquido Desejado ÷ (1 − % Perda de Fusão). Cada matéria-prima = Insumo Bruto × % da composição. Percentuais e perdas são específicos do processo — cadastrados por vocês, não são padrão de norma.
      </div>
    </div>
  );
}

// ── TrefilacaoTubosPage: Rendimento MP→Acabado, Roteiro de Passes (auto), Trefilas (equipamento) ──
// Baseado na aba "CÁLCULO TUBOS" da planilha CÁLCULOS.xlsx de Caique/Metalfama.
function TrefilacaoTubosPage({T,onBack}) {
  const [aba,setAba]=useState("rendimento");
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 11px",color:T.text,fontSize:14,boxSizing:"border-box",outline:"none"};
  const lSt={display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600};

  // ══════════ ABA 1: RENDIMENTO MP → ACABADO ══════════
  const [liga,setLiga]=useState("Cobre");
  const [mpOd,setMpOd]=useState("25,40");
  const [mpParede,setMpParede]=useState("1,58");
  const [mpComp,setMpComp]=useState("6000");
  const [paOd,setPaOd]=useState("15,87");
  const [paParede,setPaParede]=useState("0,91");
  const [paComp,setPaComp]=useState("7200");
  const [paQtd,setPaQtd]=useState("100");
  const [pecasPorBarra,setPecasPorBarra]=useState("2");

  const densidade=LIGA_DENSIDADES[liga]||8.9;
  const rOd=parseNum(mpOd),rE=parseNum(mpParede),rComp=parseNum(mpComp);
  const pOd=parseNum(paOd),pE=parseNum(paParede),pComp=parseNum(paComp),pQtd=parseNum(paQtd),pPorBarra=parseNum(pecasPorBarra);
  const rendimento=(()=>{
    if(!rOd||!rE||!rComp||!pOd||!pE||!pComp||!pQtd||!pPorBarra)return null;
    const areaMP=areaSecaoTubo(rOd,rE), areaPA=areaSecaoTubo(pOd,pE);
    if(areaMP<=0||areaPA<=0||areaPA>=areaMP)return null;
    const pesoMetroMP=(areaMP*densidade)/1000, pesoMetroPA=(areaPA*densidade)/1000;
    const pesoBarraMP=(rComp/1000)*pesoMetroMP, pesoBarraPA=(pComp/1000)*pesoMetroPA;
    const qntBarras=Math.ceil(pQtd/pPorBarra);
    const totalKgBruto=qntBarras*pesoBarraMP, totalKgLiquido=pQtd*pesoBarraPA;
    const coeficiente=areaMP/areaPA;
    const raGlobal=(1-areaPA/areaMP)*100;
    const compAcabadoTeorico=rComp*coeficiente;
    const compMPpara1Peca=pComp/coeficiente;
    const compNecessarioMP=pPorBarra*compMPpara1Peca;
    const pontaPerda=rComp-compNecessarioMP;
    const sucataPct=(1-compNecessarioMP/rComp)*100;
    return {areaMP,areaPA,pesoMetroMP,pesoMetroPA,pesoBarraMP,pesoBarraPA,qntBarras,totalKgBruto,totalKgLiquido,coeficiente,raGlobal,compAcabadoTeorico,compMPpara1Peca,compNecessarioMP,pontaPerda,sucataPct};
  })();

  // ══════════ ABA 2: ROTEIRO DE PASSES (auto) ══════════
  const [odIni,setOdIni]=useState("25,40");
  const [eIni,setEIni]=useState("1,58");
  const [compIni,setCompIni]=useState("6000");
  const [odFinal,setOdFinal]=useState("15,87");
  const [eFinal,setEFinal]=useState("0,91");
  const [reducaoAlvo,setReducaoAlvo]=useState("22");
  const [passes,setPasses]=useState([]);

  const gerarRoteiro=()=>{
    const oI=parseNum(odIni),eI0=parseNum(eIni),oF=parseNum(odFinal),eF0=parseNum(eFinal),rPct=parseNum(reducaoAlvo);
    if(!oI||!eI0||!oF||!eF0||!rPct){toast("Preencha Ø e parede inicial/final, e a % de redução por passe.","error");return;}
    const areaI=areaSecaoTubo(oI,eI0),areaF=areaSecaoTubo(oF,eF0);
    if(areaF>=areaI){toast("A área final precisa ser menor que a inicial (o tubo precisa afinar).","error");return;}
    if(rPct<=0||rPct>=100){toast("A % de redução por passe deve estar entre 0 e 100.","error");return;}
    const targetRatio=1-(rPct/100);
    const ratioTotal=areaF/areaI;
    const N=Math.max(1,Math.ceil(Math.log(ratioTotal)/Math.log(targetRatio)));
    const novos=[];
    for(let i=1;i<=N;i++){
      const frac=i/N;
      const od=oI*Math.pow(oF/oI,frac);
      const e=eI0*Math.pow(eF0/eI0,frac);
      novos.push({od:od.toFixed(2),parede:e.toFixed(2)});
    }
    setPasses(novos);
    toast(`Roteiro gerado: ${N} passe(s).`);
  };
  const addPasse=()=>setPasses(p=>[...p,{od:odFinal,parede:eFinal}]);
  const removePasse=(i)=>setPasses(p=>p.filter((_,idx)=>idx!==i));
  const setPasseField=(i,k)=>(e)=>setPasses(p=>{const n=[...p];n[i]={...n[i],[k]:e.target.value};return n;});

  const passesCalc=(()=>{
    const oI=parseNum(odIni),eI0=parseNum(eIni),cI=parseNum(compIni);
    if(!oI||!eI0||!cI)return [];
    let areaAnt=areaSecaoTubo(oI,eI0),compAnt=cI,furoAnt=oI-2*eI0;
    const out=[];
    passes.forEach((p,i)=>{
      const od=parseNum(p.od),e=parseNum(p.parede);
      if(!od||!e||e*2>=od){out.push(null);return;}
      const area=areaSecaoTubo(od,e);
      const compEntrada=compAnt;
      let comp=compAnt*(areaAnt/area);
      let cortado=false;
      const ultimo=i===passes.length-1;
      if(comp>TREFILA_LIMITE_CORTE&&!ultimo){comp=comp/2-TREFILA_PERDA_CORTE;cortado=true;}
      const RA=(1-area/areaAnt)*100;
      const furo=od-2*e;
      const folga=furoAnt-furo;
      const compativeis=TREFILAS_BANCADA.filter(t=>compEntrada<=t.innMax&&comp<=t.outMax);
      out.push({passe:i+1,od,parede:e,area,compEntrada,comp,RA,furo,folga,cortado,compativeis});
      areaAnt=area;compAnt=comp;furoAnt=furo;
    });
    return out;
  })();

  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>

      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>🔧 Trefilação de Tubos</div>
        <div style={{fontSize:12,color:T.muted}}>Rendimento matéria-prima → acabado, roteiro de passes com sugestão automática, e referência de bancadas de trefila.</div>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {[{k:"rendimento",label:"Rendimento MP → Acabado",emoji:"⚖️"},{k:"roteiro",label:"Roteiro de Passes",emoji:"🔄"},{k:"trefilas",label:"Trefilas (Equipamento)",emoji:"🏭"}].map(t=>(
          <button key={t.k} onClick={()=>setAba(t.k)} style={{
            display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:8,cursor:"pointer",
            background:aba===t.k?"#3b82f620":T.card2,color:aba===t.k?"#3b82f6":T.sub,
            border:`1.5px solid ${aba===t.k?"#3b82f6":T.border}`,fontSize:13,fontWeight:aba===t.k?600:400,
          }}><span style={{fontSize:15}}>{t.emoji}</span>{t.label}</button>
        ))}
      </div>

      {aba==="rendimento"&&(
        <div style={{...cSt,borderTop:"3px solid #10b981"}}>
          <div className="dg-grid dg-grid-2" style={{display:"grid",gap:16,marginBottom:16}}>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Matéria-Prima</div>
              <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10}}>
                <div><label style={lSt}>Ø (mm)</label><input value={mpOd} onChange={e=>setMpOd(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Parede (mm)</label><input value={mpParede} onChange={e=>setMpParede(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Comp. (mm)</label><input value={mpComp} onChange={e=>setMpComp(e.target.value)} style={iSt}/></div>
              </div>
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Acabado</div>
              <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10}}>
                <div><label style={lSt}>Ø (mm)</label><input value={paOd} onChange={e=>setPaOd(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Parede (mm)</label><input value={paParede} onChange={e=>setPaParede(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Comp. (mm)</label><input value={paComp} onChange={e=>setPaComp(e.target.value)} style={iSt}/></div>
              </div>
            </div>
          </div>
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10,marginBottom:18}}>
            <div><label style={lSt}>Qtd. Peças Acabadas</label><input value={paQtd} onChange={e=>setPaQtd(e.target.value)} style={iSt}/></div>
            <div><label style={lSt}>Peças por Barra</label><input value={pecasPorBarra} onChange={e=>setPecasPorBarra(e.target.value)} style={iSt}/></div>
            <div>
              <label style={lSt}>Material</label>
              <select value={liga} onChange={e=>setLiga(e.target.value)} style={iSt}>
                {Object.keys(LIGA_DENSIDADES).map(l=><option key={l} value={l}>{l} ({LIGA_DENSIDADES[l].toFixed(2)} g/cm³)</option>)}
              </select>
            </div>
          </div>

          {!rendimento?(
            <div style={{fontSize:12.5,color:T.faint,textAlign:"center",padding:20}}>Preencha todas as medidas (a área acabada precisa ser menor que a de matéria-prima).</div>
          ):(
            <>
              <div className="dg-grid dg-grid-4" style={{display:"grid",gap:12,marginBottom:16}}>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #3b82f6"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",marginBottom:4}}>Qtd. Barras MP</div>
                  <div style={{fontSize:20,fontWeight:700,color:"#3b82f6"}}>{rendimento.qntBarras}</div>
                </div>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #06b6d4"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",marginBottom:4}}>Total KG Bruto (MP)</div>
                  <div style={{fontSize:20,fontWeight:700,color:"#06b6d4"}}>{fmtKg(rendimento.totalKgBruto)}</div>
                </div>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #10b981"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",marginBottom:4}}>Total KG Líquido (Acabado)</div>
                  <div style={{fontSize:20,fontWeight:700,color:"#10b981"}}>{fmtKg(rendimento.totalKgLiquido)}</div>
                </div>
                <div style={{background:T.card2,borderRadius:10,padding:"14px 16px",borderLeft:"3px solid #f59e0b"}}>
                  <div style={{fontSize:10.5,color:T.faint,textTransform:"uppercase",marginBottom:4}}>Sucata/Perda</div>
                  <div style={{fontSize:20,fontWeight:700,color:"#f59e0b"}}>{rendimento.sucataPct.toFixed(1)}%</div>
                </div>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                  <tbody>
                    {[
                      ["Peso/metro MP",fmtKg(rendimento.pesoMetroMP)+"/m"],
                      ["Peso/metro Acabado",fmtKg(rendimento.pesoMetroPA)+"/m"],
                      ["Peso por Barra MP",fmtKg(rendimento.pesoBarraMP)],
                      ["Peso por Barra Acabado",fmtKg(rendimento.pesoBarraPA)],
                      ["Coeficiente (área MP/PA)",rendimento.coeficiente.toFixed(3)],
                      ["Redução de Área (RA) Global",rendimento.raGlobal.toFixed(2)+"%"],
                      ["Comp. Necessário de MP (p/ barra)",fmtMM(rendimento.compNecessarioMP)],
                      ["Ponta/Perda de Comprimento",fmtMM(rendimento.pontaPerda)],
                    ].map(([k,v])=>(
                      <tr key={k} style={{borderBottom:`1px solid ${T.border}50`}}>
                        <td style={{padding:"8px 10px",color:T.muted}}>{k}</td>
                        <td style={{padding:"8px 10px",color:T.text,fontWeight:600,textAlign:"right"}}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {aba==="roteiro"&&(
        <div style={{...cSt,borderTop:"3px solid #8b5cf6"}}>
          <div className="dg-grid dg-grid-2" style={{display:"grid",gap:16,marginBottom:16}}>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Ponto de Partida</div>
              <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10}}>
                <div><label style={lSt}>Ø inicial (mm)</label><input value={odIni} onChange={e=>setOdIni(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Parede inicial (mm)</label><input value={eIni} onChange={e=>setEIni(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Comp. inicial (mm)</label><input value={compIni} onChange={e=>setCompIni(e.target.value)} style={iSt}/></div>
              </div>
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Meta Final</div>
              <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10}}>
                <div><label style={lSt}>Ø final (mm)</label><input value={odFinal} onChange={e=>setOdFinal(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>Parede final (mm)</label><input value={eFinal} onChange={e=>setEFinal(e.target.value)} style={iSt}/></div>
                <div><label style={lSt}>% Redução/passe</label><input value={reducaoAlvo} onChange={e=>setReducaoAlvo(e.target.value)} placeholder="Ex: 22" style={iSt}/></div>
              </div>
            </div>
          </div>
          <button onClick={gerarRoteiro} style={{display:"flex",alignItems:"center",gap:6,background:"#8b5cf6",color:"#fff",border:"none",borderRadius:8,padding:"10px 18px",cursor:"pointer",fontWeight:700,fontSize:14,marginBottom:18}}>🔄 Gerar Roteiro Automático</button>

          {passes.length>0&&(
            <>
              <div style={{background:"#f59e0b15",border:"1px solid #f59e0b40",borderRadius:8,padding:"9px 12px",marginBottom:14,fontSize:11.5,color:T.sub}}>
                ⚠️ Ø e parede de cada passe são <strong style={{color:"#f59e0b"}}>sugestões matemáticas</strong> — ajuste pro valor da fieira/mandril mais próximo que vocês tiverem no estoque físico. Quando o comprimento ultrapassa 7.000mm (tanque de decapagem) e ainda há mais passes, o sistema corta ao meio automaticamente (−150mm de ponta).
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12.5}}>
                  <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
                    {["Passe","Ø (mm)","Parede (mm)","Furo (mm)","Folga (mm)","Comp. Entrada","Comp. Saída","RA Passe","Trefilas Compat."].map(h=>(
                      <th key={h} style={{padding:"7px 8px",textAlign:"left",color:T.muted,fontSize:10.5,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                    <th></th>
                  </tr></thead>
                  <tbody>{passes.map((p,i)=>{
                    const r=passesCalc[i];
                    return (
                      <tr key={i} style={{borderBottom:`1px solid ${T.border}50`}}>
                        <td style={{padding:"6px 8px",color:T.text,fontWeight:700}}>{i+1}{r?.cortado&&<span title="Corte ao meio (>7m)" style={{marginLeft:4}}>✂️</span>}</td>
                        <td style={{padding:"4px 8px"}}><input value={p.od} onChange={setPasseField(i,"od")} style={{...iSt,padding:"5px 7px",fontSize:12.5,width:70}}/></td>
                        <td style={{padding:"4px 8px"}}><input value={p.parede} onChange={setPasseField(i,"parede")} style={{...iSt,padding:"5px 7px",fontSize:12.5,width:70}}/></td>
                        <td style={{padding:"6px 8px",color:T.sub}}>{r?r.furo.toFixed(2):"—"}</td>
                        <td style={{padding:"6px 8px",color:T.sub}}>{r?r.folga.toFixed(2):"—"}</td>
                        <td style={{padding:"6px 8px",color:T.faint}}>{r?fmtMM(r.compEntrada):"—"}</td>
                        <td style={{padding:"6px 8px",color:"#8b5cf6",fontWeight:600}}>{r?fmtMM(r.comp):"—"}</td>
                        <td style={{padding:"6px 8px",color:"#06b6d4"}}>{r?r.RA.toFixed(1)+"%":"—"}</td>
                        <td style={{padding:"6px 8px",color:r&&r.compativeis.length>0?"#10b981":"#ef4444",fontSize:11}}>{r?`${r.compativeis.length} bancada(s)`:"—"}</td>
                        <td style={{padding:"4px 4px"}}>{passes.length>1&&<button onClick={()=>removePasse(i)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"5px 8px",cursor:"pointer"}}><Trash2 size={11}/></button>}</td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
              <button onClick={addPasse} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:"#8b5cf6",border:"1px dashed #8b5cf6",borderRadius:6,padding:"6px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600,marginTop:12}}><Plus size={12}/> Adicionar Passe Manualmente</button>
            </>
          )}
        </div>
      )}

      {aba==="trefilas"&&(
        <div style={{...cSt,borderTop:"3px solid #f59e0b"}}>
          <div style={{fontSize:12,color:T.muted,marginBottom:16}}>Capacidade máxima de comprimento (mm) de entrada e saída de cada bancada de trefila — referência pra saber qual bancada roda um passe específico do roteiro acima.</div>
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:10}}>
            {TREFILAS_BANCADA.map(t=>(
              <div key={t.id} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#f59e0b",marginBottom:6}}>{t.id}</div>
                <div style={{fontSize:11.5,color:T.sub}}>Entrada máx: <strong style={{color:T.text}}>{fmtMM(t.innMax)}</strong></div>
                <div style={{fontSize:11.5,color:T.sub}}>Saída máx: <strong style={{color:T.text}}>{fmtMM(t.outMax)}</strong></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BibliotecaPage({T,onNavigate}) {
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const modules=[
    {id:"peso",   emoji:"⚖️", label:"Calculadora de Pesos",    desc:"Calcule o peso de barras, tubos e perfis a partir das dimensões e do material.", ready:true},
    {id:"medidas",emoji:"📐", label:"Tabela de Medidas Padronizadas", desc:"Bitolas comerciais de barras, tubos, chapas e laminados, com peso por metro.", ready:true},
    {id:"ligas",  emoji:"🪙", label:"Tabela de Ligas",            desc:"Composição química das principais ligas de cobre, latão, alumínio, aço e bronze.", ready:true},
    {id:"conv",   emoji:"🔄", label:"Conversor de Unidades",     desc:"Converta entre kg, lb, polegadas, milímetros e outras unidades comuns.", ready:true},
    {id:"tol",    emoji:"📏", label:"Tolerâncias Dimensionais (ISO 286)", desc:"Calcule a tolerância de qualquer medida nos graus IT5 a IT16.", ready:true},
    {id:"materiaprima",emoji:"🧪",label:"Cálculo de Matéria-Prima", desc:"Calcule os insumos brutos necessários pra produzir um lote líquido de liga, com perda de fusão.", ready:true},
    {id:"trefilacao",emoji:"🔧",label:"Trefilação de Tubos", desc:"Rendimento matéria-prima → acabado, roteiro de passes automático e bancadas de trefila.", ready:true},
  ];
  return (
    <div>
      <div style={{...cSt,marginBottom:24,textAlign:"center",padding:"48px 24px",borderTop:"3px solid #3b82f6"}}>
        <div style={{fontSize:40,marginBottom:16}}>📚</div>
        <div style={{fontSize:20,fontWeight:700,color:T.text,marginBottom:8}}>Biblioteca Técnica</div>
        <div style={{fontSize:14,color:T.muted,maxWidth:480,margin:"0 auto"}}>
          Espaço reservado para ferramentas técnicas de consulta rápida. Em breve você terá acesso a mais calculadoras, tabelas de medidas e conversores diretamente aqui.
        </div>
      </div>

      <div style={{fontSize:13,fontWeight:600,color:T.muted,textTransform:"uppercase",letterSpacing:.6,marginBottom:12}}>
        Módulos
      </div>
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:14}}>
        {modules.map(({id,emoji,label,desc,ready})=>(
          <div key={label} onClick={()=>{if(!ready||!onNavigate)return;if(id==="peso")onNavigate("calc-pesos");if(id==="conv")onNavigate("calc-unidades");if(id==="ligas")onNavigate("tabela-ligas");if(id==="medidas")onNavigate("tabela-medidas");if(id==="tol")onNavigate("tabela-tolerancia");if(id==="materiaprima")onNavigate("materia-prima");if(id==="trefilacao")onNavigate("trefilacao");}}
            className={ready?"dg-lift":""}
            style={{...cSt,opacity:ready?1:.65,cursor:ready?"pointer":"default",borderLeft:`3px solid ${ready?"#3b82f6":T.border}`}}>
            <div style={{fontSize:26,marginBottom:10}}>{emoji}</div>
            <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:6}}>{label}</div>
            <div style={{fontSize:12,color:T.muted,lineHeight:1.5}}>{desc}</div>
            <div style={{marginTop:12,display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",background:ready?"#3b82f620":T.card2,border:`1px solid ${ready?"#3b82f6":T.border}`,borderRadius:20,fontSize:11,color:ready?"#3b82f6":T.faint,fontWeight:ready?600:400}}>
              {ready?"Abrir →":"Em breve"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PesoCalculadoraPage: wrapper de página completa (não é mais pop-up) ──
function PesoCalculadoraPage({T,onBack}) {
  return (
    <div>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,marginBottom:18}}>← Voltar para Biblioteca</button>
      <PesoCalculadora T={T}/>
    </div>
  );
}
// ── AnaliticoPage: filtro cruzado (período + material) com insights automáticos ──
function AnaliticoPage({T}) {
  const [months,setMonths]=useState([]);
  const [produtosByMonth,setProdutosByMonth]=useState({});
  const [metasByMonth,setMetasByMonth]=useState({});
  const [loading,setLoading]=useState(true);
  const [periodo,setPeriodo]=useState("6m");
  const [material,setMaterial]=useState("todos");
  const [custFrom,setCustFrom]=useState("");
  const [custTo,setCustTo]=useState("");

  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("closed_months");if(r)setMonths(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("diario_produtos_mensais");if(r)setProdutosByMonth(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("diario_metas_by_month");if(r)setMetasByMonth(JSON.parse(r.value));}catch(_){}
      setLoading(false);
    })();
  },[]);

  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const sorted=[...months].sort((a,b)=>a.id.localeCompare(b.id));

  // Filtro de período
  const PERIODOS=[{k:"3m",label:"Últimos 3 meses"},{k:"6m",label:"Últimos 6 meses"},{k:"12m",label:"Últimos 12 meses"},{k:"ano",label:"Ano corrente"},{k:"tudo",label:"Tudo"},{k:"custom",label:"Personalizado"}];
  const filtrados=sorted.filter(m=>{
    if(periodo==="tudo")return true;
    if(periodo==="ano")return m.id.startsWith(today().slice(0,4));
    if(periodo==="custom")return(!custFrom||m.id>=custFrom)&&(!custTo||m.id<=custTo);
    const n=periodo==="3m"?3:periodo==="6m"?6:12;
    return sorted.slice(-n).some(x=>x.id===m.id);
  });

  // Agregação por mês filtrado, considerando o filtro de material
  const linhas=filtrados.map(m=>{
    const rows=produtosByMonth[m.id]||[];
    const rowsFilt=material==="todos"?rows:rows.filter(r=>r.material===material);
    const fatProd=rowsFilt.reduce((s,r)=>s+(parseBRL(r.faturadoRS)||0),0);
    const vendProd=rowsFilt.reduce((s,r)=>s+(parseBRL(r.vendidoRS)||0),0);
    const metaVal=parseBRL((metasByMonth[m.id]||metasByMonth.default||{}).faturamento);
    const hit=metaVal?(m.summary.faturamento||0)>=metaVal:null;
    return {id:m.id,label:m.label,faturamento:material==="todos"?(m.summary.faturamento||0):fatProd,vendido:material==="todos"?(m.summary.vendas||0):vendProd,fatProd,vendProd,hit,temProduto:rowsFilt.length>0};
  });

  const totalFat=linhas.reduce((s,l)=>s+l.faturamento,0);
  const totalVend=linhas.reduce((s,l)=>s+l.vendido,0);
  const gapProdutos=linhas.reduce((s,l)=>s+l.vendProd,0)-linhas.reduce((s,l)=>s+l.fatProd,0);
  const comMeta=linhas.filter(l=>l.hit!=null);
  const taxaMetas=comMeta.length?(comMeta.filter(l=>l.hit).length/comMeta.length)*100:null;
  const melhorMes=linhas.length?[...linhas].sort((a,b)=>b.faturamento-a.faturamento)[0]:null;
  const piorMes=linhas.length?[...linhas].sort((a,b)=>a.faturamento-b.faturamento)[0]:null;
  const media=linhas.length?totalFat/linhas.length:null;

  // Mix de material no período filtrado (todas as ligas, pra contextualizar mesmo com "todos" selecionado)
  const mixMateriais=(()=>{
    const soma={};
    filtrados.forEach(m=>{
      (produtosByMonth[m.id]||[]).forEach(r=>{
        soma[r.material]=(soma[r.material]||0)+(parseBRL(r.faturadoRS)||0);
      });
    });
    return Object.entries(soma).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).map(([tipo,rs])=>({tipo,rs}));
  })();
  const materialTopo=mixMateriais[0];

  // ── Sazonalidade: média de faturamento por mês do calendário, usando TODO o histórico (não o período filtrado) ──
  const MESES_NOMES=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
  const sazonalidade=(()=>{
    if(sorted.length<2)return null;
    const porMes=Array.from({length:12},()=>[]);
    sorted.forEach(m=>{
      const mm=parseInt(m.id.slice(5,7),10)-1;
      if(mm>=0&&mm<12)porMes[mm].push(m.summary.faturamento||0);
    });
    const dados=porMes.map((vals,i)=>({
      mes:MESES_NOMES[i], media:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null, anos:vals.length,
    }));
    const comDado=dados.filter(d=>d.media!=null);
    if(comDado.length<2)return null;
    const mediaGeral=comDado.reduce((s,d)=>s+d.media,0)/comDado.length;
    const melhor=[...comDado].sort((a,b)=>b.media-a.media)[0];
    const pior=[...comDado].sort((a,b)=>a.media-b.media)[0];
    return {dados,mediaGeral,melhor,pior};
  })();

  const insights=[];
  if(media!=null&&linhas.length>1){
    const ultimo=linhas[linhas.length-1];
    const diffPct=media?((ultimo.faturamento-media)/media)*100:null;
    if(diffPct!=null)insights.push(`Faturamento de ${ultimo.label} ficou ${diffPct>=0?`${diffPct.toFixed(0)}% acima`:`${Math.abs(diffPct).toFixed(0)}% abaixo`} da média do período filtrado.`);
  }
  if(melhorMes&&piorMes&&melhorMes.id!==piorMes.id)insights.push(`Melhor mês: ${melhorMes.label} (${fmtRS(melhorMes.faturamento)}) · Pior mês: ${piorMes.label} (${fmtRS(piorMes.faturamento)}).`);
  if(taxaMetas!=null)insights.push(`Taxa de metas atingidas no período: ${taxaMetas.toFixed(0)}% (${comMeta.filter(l=>l.hit).length} de ${comMeta.length} meses com meta definida).`);
  if(material==="todos"&&materialTopo)insights.push(`Material mais representativo do período: ${materialTopo.tipo} (${fmtRS(materialTopo.rs)}, ${((materialTopo.rs/mixMateriais.reduce((s,m)=>s+m.rs,0))*100).toFixed(0)}% do faturamento por produto).`);
  if(material!=="todos"&&gapProdutos!==0)insights.push(`Gap Vendido vs Faturado de ${material} no período: ${fmtRS(Math.abs(gapProdutos))} ${gapProdutos>0?"pendente de faturamento":"faturado além do vendido (backlog anterior)"}.`);

  // ── Tendência do Gap Vendido vs Faturado (por produto), mês a mês no período filtrado ──
  const gapTrend=linhas.map(l=>({mes:l.label,gap:l.vendProd-l.fatProd,vendido:l.vendProd,faturado:l.fatProd}));
  const temGapTrend=gapTrend.some(g=>g.vendido||g.faturado);

  // ── Semáforo Consolidado: nota única (0-100) combinando meta, tendência e consistência ──
  const healthScore=(()=>{
    if(linhas.length===0)return null;
    const ultimo=linhas[linhas.length-1];
    const compMeta=ultimo.hit===true?100:ultimo.hit===false?0:50;
    const compTendencia=media?Math.max(0,Math.min((ultimo.faturamento/media)*100,130))*(100/130):50;
    const compConsistencia=taxaMetas!=null?taxaMetas:50;
    const nota=compMeta*0.4+compTendencia*0.3+compConsistencia*0.3;
    const cor=nota>=75?"#10b981":nota>=50?"#f59e0b":"#ef4444";
    const label=nota>=75?"Excelente":nota>=50?"Atenção":"Crítico";
    return {nota,cor,label,ultimo,compMeta,compTendencia,compConsistencia};
  })();

  const doCSV=()=>exportCSV(linhas.map(l=>[l.label,l.faturamento,l.vendido,l.vendProd-l.fatProd,l.hit==null?"Sem meta":l.hit?"Sim":"Não"]),["Mês","Faturamento","Vendido","Gap Vendido-Faturado","Meta Batida"],"painel_analitico.csv");
  const doXLSX=()=>exportXLSX(linhas.map(l=>[l.label,l.faturamento,l.vendido,l.vendProd-l.fatProd,l.hit==null?"Sem meta":l.hit?"Sim":"Não"]),["Mês","Faturamento","Vendido","Gap Vendido-Faturado","Meta Batida"],"painel_analitico.xlsx","Painel Analítico");
  const doPDF=()=>exportPDF(`
    <div class="pdf-cover">
      <h2>Painel Analítico</h2>
      <p class="sub">Gerado em ${new Date().toLocaleDateString("pt-BR")} · Período: ${PERIODOS.find(p=>p.k===periodo)?.label} · Material: ${material==="todos"?"Todos":material}</p>
      <div class="pdf-kpis">
        <div class="pdf-kpi accent"><div class="lbl">Faturamento no Período</div><div class="val">${fmtRS(totalFat)}</div></div>
        <div class="pdf-kpi"><div class="lbl">Vendido no Período</div><div class="val">${fmtRS(totalVend)}</div></div>
        <div class="pdf-kpi"><div class="lbl">Média Mensal</div><div class="val">${media!=null?fmtRS(media):"—"}</div></div>
        <div class="pdf-kpi"><div class="lbl">Taxa de Metas</div><div class="val">${taxaMetas!=null?taxaMetas.toFixed(0)+"%":"—"}</div></div>
      </div>
    </div>
    <table><thead><tr><th>Mês</th><th>Faturamento</th><th>Vendido</th><th>Gap Vendido-Faturado</th><th>Meta Batida</th></tr></thead><tbody>${linhas.map(l=>`<tr><td>${l.label}</td><td>${fmtRS(l.faturamento)}</td><td>${fmtRS(l.vendido)}</td><td>${fmtRS(l.vendProd-l.fatProd)}</td><td>${l.hit==null?"Sem meta":l.hit?"Sim":"Não"}</td></tr>`).join('')}</tbody></table>`,"Painel Analítico");

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-4" style={{display:"grid",gap:14}}>
        {Array.from({length:4}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
    </div>
  );

  return (
    <div className="dg-page">
      <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div>
            <label style={{display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600}}>Período</label>
            <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
              {PERIODOS.map(p=>(
                <button key={p.k} onClick={()=>setPeriodo(p.k)} style={{
                  padding:"7px 12px",borderRadius:6,cursor:"pointer",fontSize:12.5,fontWeight:periodo===p.k?600:400,
                  background:periodo===p.k?"#3b82f620":T.card2,color:periodo===p.k?"#3b82f6":T.sub,
                  border:`1px solid ${periodo===p.k?"#3b82f6":T.border}`,
                }}>{p.label}</button>
              ))}
            </div>
          </div>
          <div style={{minWidth:180}}>
            <label style={{display:"block",fontSize:11.5,color:T.sub,marginBottom:5,fontWeight:600}}>Material</label>
            <select value={material} onChange={e=>setMaterial(e.target.value)} style={{width:"100%",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px",color:T.text,fontSize:13.5}}>
              <option value="todos">Todos os materiais</option>
              {MATERIAIS.map(m=><option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        {periodo==="custom"&&(
          <div style={{display:"flex",gap:8,alignItems:"center",marginTop:12,flexWrap:"wrap"}}>
            <input type="month" value={custFrom} onChange={e=>setCustFrom(e.target.value)} style={{background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 10px",color:T.text,fontSize:12.5}}/>
            <span style={{fontSize:12,color:T.faint}}>até</span>
            <input type="month" value={custTo} onChange={e=>setCustTo(e.target.value)} style={{background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 10px",color:T.text,fontSize:12.5}}/>
          </div>
        )}
      </div>

      {linhas.length===0?(
        <div style={{...cSt,textAlign:"center",padding:52}}>
          <div className="dg-empty-icon" style={{width:64,height:64,borderRadius:"50%",background:"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:30}}>📊</div>
          <div style={{color:T.text,fontSize:16,fontWeight:600,marginBottom:6}}>Nenhum dado no período selecionado</div>
          <div style={{color:T.faint,fontSize:13}}>Ajuste o filtro de período ou material acima.</div>
        </div>
      ):(
        <>
          <div className="dg-grid dg-grid-4" style={{display:"grid",gap:14,marginBottom:16}}>
            <div className="dg-lift" style={{...cSt,borderTop:"3px solid #3b82f6"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Faturamento no Período</div>
              <div style={{fontSize:22,fontWeight:700,color:"#3b82f6"}}><AnimatedNumber value={totalFat} format={fmtRS}/></div>
              <div style={{fontSize:11,color:T.faint,marginTop:4}}>{linhas.length} mês(es)</div>
            </div>
            <div className="dg-lift" style={{...cSt,borderTop:"3px solid #10b981"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Vendido no Período</div>
              <div style={{fontSize:22,fontWeight:700,color:"#10b981"}}><AnimatedNumber value={totalVend} format={fmtRS}/></div>
              <div style={{fontSize:11,color:T.faint,marginTop:4}}>{material==="todos"?"Total geral":`Só ${material}`}</div>
            </div>
            <div className="dg-lift" style={{...cSt,borderTop:"3px solid #f59e0b"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Média Mensal</div>
              <div style={{fontSize:22,fontWeight:700,color:"#f59e0b"}}>{media!=null?fmtRS(media):"—"}</div>
              <div style={{fontSize:11,color:T.faint,marginTop:4}}>Faturamento/mês</div>
            </div>
            <div className="dg-lift" style={{...cSt,borderTop:`3px solid ${taxaMetas>=70?"#10b981":taxaMetas>=40?"#f59e0b":"#ef4444"}`}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Taxa de Metas</div>
              <div style={{fontSize:22,fontWeight:700,color:T.text}}>{taxaMetas!=null?`${taxaMetas.toFixed(0)}%`:"—"}</div>
              <div style={{fontSize:11,color:T.faint,marginTop:4}}>{comMeta.length} mês(es) com meta</div>
            </div>
          </div>

          {insights.length>0&&(
            <div style={{...cSt,marginBottom:16,borderTop:"3px solid #8b5cf6"}}>
              <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:12,display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:16}}>💡</span> Insights Automáticos</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {insights.map((txt,i)=>(
                  <div key={i} style={{display:"flex",gap:8,fontSize:13,color:T.sub,lineHeight:1.5}}>
                    <span style={{color:"#8b5cf6",flexShrink:0}}>•</span>{txt}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{...cSt,marginBottom:16}}>
            <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:16}}>Faturamento por Mês {material!=="todos"&&`— ${material}`}</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={linhas.map(l=>({mes:l.label,faturamento:l.faturamento}))}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
                <XAxis dataKey="mes" tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>"R$"+(v/1000000).toFixed(1)+"M"}/>
                <Tooltip formatter={v=>[fmtRS(v),"Faturamento"]} contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,color:T.text}} labelStyle={{color:T.sub}}/>
                <Bar dataKey="faturamento" radius={[4,4,0,0]}>
                  {linhas.map((l,i)=><Cell key={i} fill={l.hit===false?"#ef4444":l.hit===true?"#10b981":"#3b82f6"}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{display:"flex",gap:14,marginTop:10,fontSize:11,color:T.faint,flexWrap:"wrap"}}>
              <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:9,height:9,borderRadius:2,background:"#10b981"}}/> Meta batida</div>
              <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:9,height:9,borderRadius:2,background:"#ef4444"}}/> Abaixo da meta</div>
              <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:9,height:9,borderRadius:2,background:"#3b82f6"}}/> Sem meta definida</div>
            </div>
          </div>

          {sazonalidade&&(
            <div style={{...cSt,marginBottom:16,borderTop:"3px solid #06b6d4"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,flexWrap:"wrap",gap:8}}>
                <div style={{fontSize:14,fontWeight:600,color:T.text}}>📆 Sazonalidade — Média Histórica por Mês do Calendário</div>
                <div style={{fontSize:11,color:T.faint}}>Usa todo o histórico fechado, independente do filtro de período acima</div>
              </div>
              <div style={{fontSize:11.5,color:T.muted,marginBottom:16}}>
                Média geral: <strong style={{color:T.text}}>{fmtRS(sazonalidade.mediaGeral)}</strong> · Melhor mês historicamente: <strong style={{color:"#10b981"}}>{sazonalidade.melhor.mes}</strong> ({fmtRS(sazonalidade.melhor.media)}) · Mais fraco: <strong style={{color:"#ef4444"}}>{sazonalidade.pior.mes}</strong> ({fmtRS(sazonalidade.pior.media)})
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={sazonalidade.dados}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
                  <XAxis dataKey="mes" tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:T.muted,fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>"R$"+(v/1000000).toFixed(1)+"M"}/>
                  <Tooltip formatter={(v,n,p)=>[v!=null?fmtRS(v):"Sem dado",`Média (${p.payload.anos} ano${p.payload.anos!==1?"s":""})`]} contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,color:T.text}} labelStyle={{color:T.sub}}/>
                  <ReferenceLine y={sazonalidade.mediaGeral} stroke={T.faint} strokeDasharray="4 4" label={{value:"Média geral",fill:T.faint,fontSize:10,position:"insideTopRight"}}/>
                  <Bar dataKey="media" radius={[4,4,0,0]}>
                    {sazonalidade.dados.map((d,i)=><Cell key={i} fill={d.media==null?T.border:d.media>=sazonalidade.mediaGeral?"#06b6d4":"#64748b"}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{fontSize:10.5,color:T.faint,marginTop:8,textAlign:"center"}}>
                Barras cinza = meses sem dado ou abaixo da média geral. Meses com apenas 1 ano de histórico têm menos confiabilidade estatística.
              </div>
            </div>
          )}

          {material==="todos"&&mixMateriais.length>0&&(
            <div style={cSt}>
              <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:16}}>Mix de Materiais no Período (por Faturamento)</div>
              <ProductMixPie produtos={mixMateriais.map(m=>({tipo:m.tipo,rs:m.rs,kg:0}))} T={T}/>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function MesesFechados({T,reloadKey,currentUser}) {
  const canManage=isAdmin(currentUser);
  const [months,  setMonths]  =useState([]);
  const [produtosByMonth, setProdutosByMonth] =useState({});
  const [prodMetas,       setProdMetas]       =useState(EMPTY_PROD_METAS);
  const [prodMetasF,      setProdMetasF]      =useState(EMPTY_PROD_METAS);
  const [showPMetas,      setShowPMetas]      =useState(false);
  const [metasByMonth,    setMetasByMonth]     =useState({});
  const [holidays,        setHolidays]         =useState([]);
  const [loading, setLoading] =useState(true);
  const [selected,setSelected]=useState(null);
  const [editProd,  setEditProd]  =useState(false);
  const [editRows,  setEditRows]  =useState([]);
  useEffect(()=>{
    (async()=>{
      setLoading(true);
      try{const r=await window.storage.get("closed_months");setMonths(r?JSON.parse(r.value):[]);}catch(_){setMonths([]);}
      try{const r=await window.storage.get("diario_produtos_mensais");if(r)setProdutosByMonth(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("mensal_prod_metas");if(r){const v=JSON.parse(r.value);setProdMetas(v);setProdMetasF(v);}}catch(_){}
      try{const r=await window.storage.get("diario_metas_by_month");if(r)setMetasByMonth(JSON.parse(r.value));}catch(_){}
      try{const r=await window.storage.get("custom_holidays");if(r)setHolidays(JSON.parse(r.value).map(h=>h.date));}catch(_){}
      setLoading(false);
    })();
  },[reloadKey]);
  const deleteMth=async(id)=>{const m=months.find(x=>x.id===id);const u=months.filter(m=>m.id!==id);setMonths(u);try{await window.storage.set("closed_months",JSON.stringify(u));}catch(_){}if(selected?.id===id)setSelected(null);logAudit(currentUser,"excluir_mes_fechado",m?m.label:id);};
  const setPMeta=(m)=>(e)=>setProdMetasF(p=>({...p,[m]:e.target.value}));
  const saveProdMetas=async()=>{
    setProdMetas(prodMetasF);
    try{await window.storage.set("mensal_prod_metas",JSON.stringify(prodMetasF));}catch(_){}
    toast("Metas por material salvas com sucesso!");
  };
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px",color:T.text,fontSize:13,width:"100%",boxSizing:"border-box",outline:"none"};
  const lSt={fontSize:12,color:T.sub,marginBottom:4,display:"block"};

  // Deriva o resumo de produtos (por material e por material×liga) de um mês a partir das linhas lançadas no Diário
  const prodSummary=(monthKey)=>{
    const rows=produtosByMonth[monthKey]||[];
    if(rows.length===0)return null;
    const sum=(f)=>rows.reduce((s,r)=>s+(parseBRL(r[f])||0),0);
    const porMaterial=MATERIAIS.map(m=>{
      const rs=rows.filter(r=>r.material===m).reduce((s,r)=>s+(parseBRL(r.faturadoRS)||0),0);
      const kg=rows.filter(r=>r.material===m).reduce((s,r)=>s+(parseBRL(r.faturadoKG)||0),0);
      return rs||kg?{tipo:m,rs,kg}:null;
    }).filter(Boolean);
    const detalhado=rows.filter(r=>parseBRL(r.faturadoRS)>0).map(r=>({tipo:`${r.material} · ${r.liga}`,rs:parseBRL(r.faturadoRS),kg:parseBRL(r.faturadoKG)}));
    return{faturamentoRS:sum("faturadoRS"),faturamentoKG:sum("faturadoKG"),vendidoRS:sum("vendidoRS"),vendidoKG:sum("vendidoKG"),produtos:porMaterial,produtosDetalhado:detalhado};
  };

  const openEditProd=(monthKey)=>{
    const rows=produtosByMonth[monthKey];
    setEditRows(rows&&rows.length>0?rows:[mkProdRow()]);
    setEditProd(true);
  };
  const addEditRow    =()=>setEditRows(p=>[...p,mkProdRow()]);
  const removeEditRow =(id)=>setEditRows(p=>p.filter(r=>r.id!==id));
  const setEditField  =(id,k)=>(e)=>setEditRows(p=>p.map(r=>r.id===id?{...r,[k]:e.target.value}:r));
  const saveEditRows=async(monthKey)=>{
    const validRows=editRows.filter(r=>parseBRL(r.vendidoRS)||parseBRL(r.vendidoKG)||parseBRL(r.faturadoRS)||parseBRL(r.faturadoKG));
    const updated={...produtosByMonth,[monthKey]:validRows};
    setProdutosByMonth(updated);
    try{await window.storage.set("diario_produtos_mensais",JSON.stringify(updated));}catch(_){}
    setEditProd(false);
    toast(`Produtos de ${monthLabel(monthKey+"-01")} atualizados!`);
    logAudit(currentUser,"editar_produtos_mes",`${monthLabel(monthKey+"-01")} — ${validRows.length} linha(s)`);
  };

  // Taxa de metas atingidas (só considera meses com meta de faturamento definida) + sequência atual
  const metasStats=(()=>{
    const withGoal=[...months].sort((a,b)=>a.id.localeCompare(b.id)).map(m=>{
      const meta=parseBRL((metasByMonth[m.id]||metasByMonth.default||{}).faturamento);
      if(!meta)return null;
      return{id:m.id,hit:(m.summary.faturamento||0)>=meta};
    }).filter(Boolean);
    if(withGoal.length===0)return null;
    const hits=withGoal.filter(x=>x.hit).length;
    let streak=0;
    for(let i=withGoal.length-1;i>=0;i--){ if(withGoal[i].hit)streak++; else break; }
    return{total:withGoal.length,hits,pct:(hits/withGoal.length)*100,streak};
  })();

  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:14,marginBottom:16}}>
        {Array.from({length:3}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
    </div>
  );
  if(selected){
    const s=selected;
    const sorted=[...months].sort((a,b)=>a.id.localeCompare(b.id));
    const idx=sorted.findIndex(m=>m.id===s.id);
    const prev=idx>0?sorted[idx-1]:null;
    const sumDefs=[
      {label:"Faturamento Final",curr:s.summary.faturamento,prevVal:prev?.summary.faturamento,color:"#3b82f6",inv:false},
      {label:"Atrasos Finais",   curr:s.summary.atrasos,    prevVal:prev?.summary.atrasos,    color:"#ef4444",inv:true},
      {label:"Vendas Finais",    curr:s.summary.vendas,     prevVal:prev?.summary.vendas,     color:"#10b981",inv:false},
      {label:"Prev. Fat. Mês",   curr:s.summary.prevMes,    prevVal:prev?.summary.prevMes,    color:"#8b5cf6",inv:false},
      {label:"Prev. Próx. Mês",  curr:s.summary.prevProxMes,prevVal:prev?.summary.prevProxMes,color:"#06b6d4",inv:false},
    ];
    const doCSV=()=>exportCSV(s.entries.map(e=>[toDisplay(e.date),e.faturamento??'',e.atrasos??'',e.vendas??'',e.prevMes??'',e.prevProxMes??'',e.obs||'']),["Data","Faturamento","Atrasos","Vendas","Prev.Mês","Prev.Próx.Mês","Obs"],`fechamento_${s.label}.csv`);
    const doXLSX=()=>exportXLSX(s.entries.map(e=>[toDisplay(e.date),e.faturamento??'',e.atrasos??'',e.vendas??'',e.prevMes??'',e.prevProxMes??'',e.obs||'']),["Data","Faturamento","Atrasos","Vendas","Prev.Mês","Prev.Próx.Mês","Obs"],`fechamento_${s.label}.xlsx`,s.label);
    const doPDF=()=>exportPDF(`
      <div class="pdf-cover">
        <h2>Fechamento — ${s.label}</h2>
        <p class="sub">Gerado em ${new Date().toLocaleDateString("pt-BR")} · Fechado em ${toDisplay(s.closedAt)} · ${s.entries.length} lançamentos</p>
        <div class="pdf-kpis">
          <div class="pdf-kpi accent"><div class="lbl">Faturamento Final</div><div class="val">${fmtRS(s.summary.faturamento)}</div></div>
          <div class="pdf-kpi"><div class="lbl">Atrasos Finais</div><div class="val">${fmtRS(s.summary.atrasos)}</div></div>
          <div class="pdf-kpi"><div class="lbl">Vendas Finais</div><div class="val">${fmtRS(s.summary.vendas)}</div></div>
          <div class="pdf-kpi"><div class="lbl">Ticket Médio Diário</div><div class="val">${ticketMedio!=null?fmtRS(ticketMedio):"—"}</div></div>
          ${gap!=null?`<div class="pdf-kpi"><div class="lbl">Gap Vendido vs Faturado</div><div class="val">${fmtRS(Math.abs(gap))}</div></div>`:""}
        </div>
      </div>
      <table><thead><tr><th>Data</th><th>Faturamento</th><th>Atrasos</th><th>Vendas</th><th>Prev. Mês</th><th>Prev. Próx. Mês</th><th>Obs</th></tr></thead><tbody>${s.entries.map(e=>`<tr><td>${toDisplay(e.date)}</td><td>${fmtRS(e.faturamento)}</td><td>${fmtRS(e.atrasos)}</td><td>${fmtRS(e.vendas)}</td><td>${fmtRS(e.prevMes)}</td><td>${fmtRS(e.prevProxMes)}</td><td>${e.obs||''}</td></tr>`).join('')}</tbody></table>`,`Fechamento ${s.label}`);

    const prodCurr=prodSummary(s.id);
    const prodPrev=prev?prodSummary(prev.id):null;
    const gap=prodCurr?prodCurr.vendidoRS-prodCurr.faturamentoRS:null;

    // Ticket médio diário (a partir dos incrementos reais do faturamento acumulado)
    const deltas=s.entries.map((e,i)=>{
      if(e.faturamento==null)return null;
      const p=i>0&&s.entries[i-1].faturamento!=null?s.entries[i-1].faturamento:0;
      const d=e.faturamento-p; return d>=0?d:null;
    }).filter(v=>v!=null);
    const ticketMedio=deltas.length?deltas.reduce((a,b)=>a+b,0)/deltas.length:null;

    // Comparativo Ano vs Ano (mesmo mês, ano anterior)
    const [yy,mmn]=s.id.split("-").map(Number);
    const yoyId=`${yy-1}-${String(mmn).padStart(2,"0")}`;
    const yoy=months.find(m=>m.id===yoyId)||null;

    return (
      <>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:8}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <button onClick={()=>{setSelected(null);setEditProd(false);}} style={{display:"flex",alignItems:"center",gap:6,background:T.card,color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13}}>← Voltar</button>
            <div>
              <div style={{fontSize:18,fontWeight:700,color:T.text}}>{s.label}</div>
              <div style={{fontSize:12,color:T.muted}}>Fechado em {toDisplay(s.closedAt)} · {s.entries.length} lançamentos {prev&&<span style={{color:T.faint}}>· vs <strong style={{color:T.sub}}>{prev.label}</strong></span>}</div>
            </div>
          </div>
          <div style={{display:"flex",gap:4}}>
            <button onClick={doCSV} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> CSV</button>
            <button onClick={doXLSX} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> Excel</button>
            <button onClick={doPDF} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> PDF</button>
          </div>
        </div>
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <TrendingUp size={16} color="#3b82f6"/>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>
              Comparativo Mês a Mês {prev?<span style={{fontSize:12,fontWeight:400,color:T.muted,marginLeft:8}}>{s.label} vs {prev.label}</span>:<span style={{fontSize:12,fontWeight:400,color:T.faint,marginLeft:8}}>— feche mais meses para comparar</span>}
            </div>
          </div>
          <div className="dg-grid dg-grid-5" style={{display:"grid",gap:12}}>
            {sumDefs.map(({label,curr,prevVal,color,inv})=>(
              <DeltaCard key={label} label={label} curr={curr} prev={prevVal} color={color} T={T} inv={inv}/>
            ))}
          </div>
        </div>
        <div className="dg-grid dg-grid-2" style={{display:"grid",gap:14,marginBottom:16}}>
          <div className="dg-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,borderTop:"3px solid #f59e0b"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <span style={{fontSize:16}}>🎯</span>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5}}>Ticket Médio Diário</div>
            </div>
            <div style={{fontSize:20,fontWeight:700,color:T.text}}>{ticketMedio!=null?fmtRS(ticketMedio):"—"}</div>
            <div style={{fontSize:11,color:T.faint,marginTop:2}}>Média do incremento diário de faturamento</div>
          </div>
          <div className="dg-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,borderTop:`3px solid ${gap==null?T.border:gap>0?"#f59e0b":"#10b981"}`}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <span style={{fontSize:16}}>📦</span>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.5}}>Gap Vendido vs Faturado</div>
            </div>
            <div style={{fontSize:20,fontWeight:700,color:gap==null?T.text:gap>0?"#f59e0b":"#10b981"}}>{gap!=null?fmtRS(Math.abs(gap)):"—"}</div>
            <div style={{fontSize:11,color:T.faint,marginTop:2}}>{gap==null?"Sem produtos lançados":gap>0?"Pendente de faturamento":gap<0?"Faturado além do vendido no mês (backlog anterior)":"Vendido = Faturado"}</div>
          </div>
        </div>

        {yoy&&(
          <div style={{...cSt,marginBottom:16,borderTop:"3px solid #06b6d4"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
              <span style={{fontSize:16}}>📆</span>
              <div style={{fontSize:14,fontWeight:600,color:T.text}}>
                Comparativo Ano vs Ano <span style={{fontSize:12,fontWeight:400,color:T.muted,marginLeft:8}}>{s.label} vs {yoy.label}</span>
              </div>
            </div>
            <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12}}>
              <DeltaCard label="Faturamento" curr={s.summary.faturamento} prev={yoy.summary.faturamento} color="#3b82f6" T={T}/>
              <DeltaCard label="Vendas"      curr={s.summary.vendas}      prev={yoy.summary.vendas}      color="#10b981" T={T}/>
              <DeltaCard label="Atrasos"     curr={s.summary.atrasos}     prev={yoy.summary.atrasos}     color="#ef4444" T={T} inv/>
            </div>
          </div>
        )}

        <div style={{...cSt,borderLeft:"4px solid #ef4444",marginBottom:16}}><AtrasoChart entries={s.entries} metaValue={null} T={T}/></div>
        <div style={{...cSt,marginBottom:16}}><DailyChart entries={s.entries} T={T} metaFaturamento={(metasByMonth[s.id]||metasByMonth.default||{}).faturamento} extraHols={holidays} yoyEntries={yoy?.entries||null}/></div>
        {s.entries.length>1&&<div style={{...cSt,marginBottom:16}}><WeekdayChart entries={s.entries} T={T}/></div>}
        {s.entries.length>2&&<div style={{...cSt,marginBottom:16}}><HeatmapCalendar entries={s.entries} T={T}/></div>}

        {prodCurr&&(
          <>
            <div style={{...cSt,marginBottom:16,borderTop:"3px solid #10b981"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,flexWrap:"wrap",gap:8}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:16}}>📦</span>
                  <div style={{fontSize:14,fontWeight:600,color:T.text}}>Produtos do Mês — Vendido e Faturado</div>
                </div>
                {canManage&&!editProd&&<button onClick={()=>openEditProd(s.id)} style={{display:"flex",alignItems:"center",gap:5,background:"#3b82f620",color:"#3b82f6",border:"none",borderRadius:6,padding:"6px 12px",cursor:"pointer",fontSize:12,fontWeight:600}}><Edit2 size={12}/> Editar Produtos</button>}
              </div>
              <div className="dg-grid dg-grid-4" style={{display:"grid",gap:12}}>
                <DeltaCard label="Faturamento R$" curr={prodCurr.faturamentoRS} prev={prodPrev?.faturamentoRS} color="#3b82f6" T={T}/>
                <DeltaCard label="Faturamento KG" curr={prodCurr.faturamentoKG} prev={prodPrev?.faturamentoKG} color="#06b6d4" T={T}/>
                <DeltaCard label="Vendido R$"     curr={prodCurr.vendidoRS}     prev={prodPrev?.vendidoRS}     color="#10b981" T={T}/>
                <DeltaCard label="Vendido KG"     curr={prodCurr.vendidoKG}     prev={prodPrev?.vendidoKG}     color="#8b5cf6" T={T}/>
              </div>
            </div>
            {prodCurr.produtos.length>0&&(
              <div style={{...cSt,marginBottom:16}}>
                <ProductRanking current={prodCurr} previous={prodPrev} prodMetas={prodMetas} T={T}/>
              </div>
            )}
            {prodCurr.produtosDetalhado.some(p=>p.rs)&&(
              <div style={{...cSt,marginBottom:16}}>
                <ProductMixPie produtos={prodCurr.produtosDetalhado} T={T}/>
              </div>
            )}
          </>
        )}
        {!prodCurr&&canManage&&!editProd&&(
          <div style={{...cSt,marginBottom:16,textAlign:"center",padding:32}}>
            <div style={{fontSize:13,color:T.faint,marginBottom:10}}>Nenhum produto lançado para {s.label}.</div>
            <button onClick={()=>openEditProd(s.id)} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14,margin:"0 auto"}}><Plus size={15}/> Lançar Produtos deste Mês</button>
          </div>
        )}
        {editProd&&(
          <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <div style={{fontSize:14,fontWeight:600,color:T.text}}>✏️ Editando Produtos — {s.label}</div>
              <button onClick={addEditRow} style={{display:"flex",alignItems:"center",gap:5,background:"#3b82f620",color:"#3b82f6",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:12,fontWeight:600}}><Plus size={12}/> Produto</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
              {editRows.map(row=>(
                <div key={row.id} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:10}}>
                  <div className="dg-grid dg-grid-6" style={{display:"grid",gap:8,alignItems:"end"}}>
                    <div>
                      <label style={{...lSt,fontSize:10}}>Material</label>
                      <select style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.material} onChange={setEditField(row.id,"material")}>
                        {MATERIAIS.map(m=><option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{...lSt,fontSize:10}}>Liga</label>
                      <select style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.liga} onChange={setEditField(row.id,"liga")}>
                        {LIGAS.map(l=><option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                    <div><label style={{...lSt,fontSize:10}}>Vendido R$</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.vendidoRS} onChange={setEditField(row.id,"vendidoRS")} placeholder="0,00"/></div>
                    <div><label style={{...lSt,fontSize:10}}>Vendido KG</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.vendidoKG} onChange={setEditField(row.id,"vendidoKG")} placeholder="0,00"/></div>
                    <div><label style={{...lSt,fontSize:10}}>Faturado R$</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.faturadoRS} onChange={setEditField(row.id,"faturadoRS")} placeholder="0,00"/></div>
                    <div style={{display:"flex",gap:6,alignItems:"end"}}>
                      <div style={{flex:1}}><label style={{...lSt,fontSize:10}}>Faturado KG</label><input style={{...iSt,padding:"7px 8px",fontSize:12.5}} value={row.faturadoKG} onChange={setEditField(row.id,"faturadoKG")} placeholder="0,00"/></div>
                      {editRows.length>1&&<button onClick={()=>removeEditRow(row.id)} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"7px 9px",cursor:"pointer",flexShrink:0}}><Trash2 size={12}/></button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"flex-end",gap:8}}>
              <button onClick={()=>setEditProd(false)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:14}}>Cancelar</button>
              <button onClick={()=>saveEditRows(s.id)} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:600,fontSize:14}}><Save size={14}/> Salvar Produtos</button>
            </div>
          </div>
        )}

        <div style={cSt}>
          <div style={{fontSize:14,fontWeight:600,marginBottom:14,color:T.text}}>Lançamentos do Mês</div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>{["Data / Obs","Faturamento","Atrasos","Vendas","Prev. Mês","Prev. Próx. Mês"].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
              <tbody>{[...s.entries].reverse().map((e,i)=>(
                <tr key={i} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"11px 12px"}}>
                    <div style={{color:"#60a5fa",fontWeight:600}}>{toDisplay(e.date)}</div>
                    {e.obs&&<div style={{color:T.faint,fontSize:11,fontStyle:"italic",marginTop:2}}>{e.obs}</div>}
                  </td>
                  <td style={{padding:"11px 12px",color:T.text}}>{fmtRS(e.faturamento)}</td>
                  <td style={{padding:"11px 12px",color:"#ef4444"}}>{fmtRS(e.atrasos)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.vendas)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.prevMes)}</td>
                  <td style={{padding:"11px 12px",color:T.sub}}>{fmtRS(e.prevProxMes)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </>
    );
  }
  if(months.length===0)return(
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:60,textAlign:"center"}}>
      <div className="dg-empty-icon" style={{width:72,height:72,borderRadius:"50%",background:"#8b5cf620",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px",fontSize:34}}>🗂️</div>
      <div style={{color:T.text,fontSize:16,fontWeight:600,marginBottom:6}}>Nenhum mês fechado ainda</div>
      <div style={{color:T.faint,fontSize:13}}>Use <strong style={{color:"#10b981"}}>Fechar Mês</strong> no Fechamento Diário.</div>
    </div>
  );
  return (
    <>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:8}}>
        <div style={{color:T.muted,fontSize:14}}>{months.length} mês(es) arquivado(s)</div>
        {canManage&&<button onClick={()=>setShowPMetas(!showPMetas)} style={{display:"flex",alignItems:"center",gap:6,background:showPMetas?"#f59e0b":"#f59e0b20",color:showPMetas?"#000":"#f59e0b",border:"1px solid #f59e0b",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontWeight:600,fontSize:14}}>⚙ Metas por Material</button>}
      </div>
      {metasStats&&(
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #10b981"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <span style={{fontSize:16}}>🏁</span>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>Taxa de Metas Atingidas <span style={{fontSize:12,fontWeight:400,color:T.muted,marginLeft:8}}>(meses com meta de faturamento definida)</span></div>
          </div>
          <div className="dg-grid dg-grid-3" style={{display:"grid",gap:12}}>
            <div style={{background:T.card2,borderRadius:8,padding:"12px 14px"}}>
              <div style={{fontSize:10,color:T.faint,marginBottom:4,textTransform:"uppercase",letterSpacing:.5}}>Taxa de Sucesso</div>
              <div style={{fontSize:20,fontWeight:700,color:metasStats.pct>=70?"#10b981":metasStats.pct>=40?"#f59e0b":"#ef4444"}}>{metasStats.pct.toFixed(0)}%</div>
            </div>
            <div style={{background:T.card2,borderRadius:8,padding:"12px 14px"}}>
              <div style={{fontSize:10,color:T.faint,marginBottom:4,textTransform:"uppercase",letterSpacing:.5}}>Meses no Alvo</div>
              <div style={{fontSize:20,fontWeight:700,color:T.text}}>{metasStats.hits} <span style={{fontSize:13,color:T.faint,fontWeight:400}}>de {metasStats.total}</span></div>
            </div>
            <div style={{background:T.card2,borderRadius:8,padding:"12px 14px"}}>
              <div style={{fontSize:10,color:T.faint,marginBottom:4,textTransform:"uppercase",letterSpacing:.5}}>Sequência Atual</div>
              <div style={{fontSize:20,fontWeight:700,color:metasStats.streak>0?"#10b981":T.text}}>{metasStats.streak>0?`🔥 ${metasStats.streak}`:"0"} <span style={{fontSize:13,color:T.faint,fontWeight:400}}>{metasStats.streak===1?"mês":"meses"}</span></div>
            </div>
          </div>
        </div>
      )}

      {months.length>=2&&(
        <div style={{...cSt,marginBottom:16}}>
          <TopMonthsRanking months={months} T={T}/>
        </div>
      )}
      {showPMetas&&(
        <div style={{...cSt,borderTop:"3px solid #f59e0b",marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:4,color:T.text}}>⚙ Metas por Material (R$)</div>
          <div style={{fontSize:12,color:T.muted,marginBottom:16}}>Configure a meta de faturamento individual para cada tipo de material (somando todas as ligas). Usada no ranking de produtos de cada mês fechado.</div>
          <div className="dg-grid dg-grid-6" style={{display:"grid",gap:12,marginBottom:14}}>
            {MATERIAIS.map(m=>(
              <div key={m}><label style={lSt}>{m} (R$)</label><input style={iSt} value={prodMetasF[m]} onChange={setPMeta(m)} placeholder="Ex: 850000"/></div>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"flex-end"}}>
            <button onClick={saveProdMetas} style={{display:"flex",alignItems:"center",gap:6,background:"#f59e0b",color:"#000",border:"none",borderRadius:8,padding:"9px 18px",cursor:"pointer",fontWeight:700,fontSize:14}}><Save size={14}/> Salvar Metas</button>
          </div>
        </div>
      )}
      <div className="dg-grid dg-grid-3" style={{display:"grid",gap:16}}>
        {[...months].reverse().map(m=>{
          const metaVal=parseBRL((metasByMonth[m.id]||metasByMonth.default||{}).faturamento);
          const hit=metaVal?(m.summary.faturamento||0)>=metaVal:null;
          return(
          <div key={m.id} onClick={()=>setSelected(m)} className="dg-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20,cursor:"pointer"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
              <div><div style={{fontSize:20,fontWeight:700,color:T.text}}>{m.label}</div><div style={{fontSize:11,color:T.muted,marginTop:2}}>Fechado em {toDisplay(m.closedAt)} · {m.entries.length} dias</div></div>
              <div style={{background:"#10b98120",borderRadius:8,padding:7}}><Archive size={15} color="#10b981"/></div>
            </div>
            {hit!=null&&(
              <div style={{display:"inline-flex",alignItems:"center",gap:5,background:hit?"#10b98120":"#ef444420",color:hit?"#10b981":"#ef4444",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600,marginBottom:10}}>
                {hit?"🎯 Meta batida":"📉 Abaixo da meta"}
              </div>
            )}
            <div className="dg-grid dg-grid-2" style={{display:"grid",gap:8,marginBottom:14}}>
              {[{label:"Faturamento",val:m.summary.faturamento,color:"#3b82f6"},{label:"Vendas",val:m.summary.vendas,color:"#10b981"},{label:"Atrasos",val:m.summary.atrasos,color:"#ef4444"},{label:"Prev. Próx.",val:m.summary.prevProxMes,color:"#06b6d4"}].map(({label,val,color})=>(
                <div key={label} style={{background:T.card2,borderRadius:8,padding:"8px 10px"}}>
                  <div style={{fontSize:10,color:T.faint,marginBottom:3}}>{label}</div>
                  <div style={{fontSize:13,fontWeight:600,color}}>{fmtRS(val)}</div>
                </div>
              ))}
            </div>
            {produtosByMonth[m.id]?.length>0&&(
              <div style={{fontSize:11,color:"#a78bfa",marginBottom:10,display:"flex",alignItems:"center",gap:5}}>📦 Produtos lançados</div>
            )}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:12,color:"#60a5fa",fontWeight:500}}>Ver detalhes →</span>
              <button onClick={e=>{e.stopPropagation();deleteMth(m.id);}} style={{background:"#ef444415",color:"#ef4444",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer",fontSize:12}}><Trash2 size={12}/></button>
            </div>
          </div>
        );})}
      </div>
    </>
  );
}

// ── Compras ──────────────────────────────────────────────────
function Compras({T,onPendingChange}) {
  const INIT=[{id:"REQ-001",item:"Bobinas de Cobre 1mm",categoria:"Matéria Prima",qtd:500,un:"kg",valor:"45000",urgencia:"Alta",solicitante:"João Silva",status:"Pendente",data:"29/04/2026",justificativa:"Reposição"},{id:"REQ-002",item:"Luvas de Segurança",categoria:"EPI",qtd:50,un:"pares",valor:"750",urgencia:"Normal",solicitante:"Maria Costa",status:"Aprovado",data:"28/04/2026",justificativa:""},{id:"REQ-003",item:"Óleo Lubrificante",categoria:"Insumo",qtd:200,un:"L",valor:"1800",urgencia:"Normal",solicitante:"Carlos Mendes",status:"Recusado",data:"27/04/2026",justificativa:""},{id:"REQ-004",item:"Barras de Alumínio 50mm",categoria:"Matéria Prima",qtd:1000,un:"kg",valor:"28000",urgencia:"Alta",solicitante:"Ana Ferreira",status:"Pendente",data:"29/04/2026",justificativa:"Urgente"}];
  const emptyF={item:"",categoria:"Matéria Prima",qtd:"",un:"kg",valor:"",urgencia:"Normal",justificativa:"",solicitante:""};
  const [lista,    setLista]    =useState([]);
  const [archived, setArchived] =useState([]);
  const [loading,  setLoading]  =useState(true);
  const [form,     setForm]     =useState(emptyF);
  const [open,     setOpen]     =useState(false);
  const [filtro,   setFiltro]   =useState("Todos");
  const [showArch, setShowArch] =useState(false);
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("compras_entries");setLista(r?JSON.parse(r.value):INIT);}catch(_){setLista(INIT);}
      try{const a=await window.storage.get("compras_archived");if(a)setArchived(JSON.parse(a.value));}catch(_){}
      setLoading(false);
    })();
  },[]);
  useEffect(()=>{onPendingChange&&onPendingChange(lista.filter(r=>r.status==="Pendente").length);},[lista]);
  const persistL=async(d)=>{try{await window.storage.set("compras_entries",JSON.stringify(d));}catch(_){}};
  const persistA=async(d)=>{try{await window.storage.set("compras_archived",JSON.stringify(d));}catch(_){}};
  const setField=(k)=>(e)=>setForm(p=>({...p,[k]:e.target.value}));
  const urgColor=(u)=>u==="Alta"?"#ef4444":u==="Média"?"#f59e0b":"#64748b";
  const submit=async()=>{if(!form.item||!form.qtd||!form.solicitante)return;const novo={...form,id:"REQ-"+Date.now(),status:"Pendente",data:new Date().toLocaleDateString("pt-BR")};const u=[novo,...lista];setLista(u);await persistL(u);setForm(emptyF);setOpen(false);};
  const updateStatus=async(id,s)=>{const u=lista.map(r=>r.id===id?{...r,status:s}:r);setLista(u);await persistL(u);};
  const arquivar=async()=>{const res=lista.filter(r=>r.status!=="Pendente").map(r=>({...r,archivedAt:new Date().toLocaleDateString("pt-BR")}));const ativos=lista.filter(r=>r.status==="Pendente");const na=[...archived,...res];setLista(ativos);setArchived(na);await persistL(ativos);await persistA(na);};
  const delArch=async(id)=>{const u=archived.filter(r=>r.id!==id);setArchived(u);await persistA(u);};
  const doCSV=(data,fn)=>exportCSV(data.map(r=>[r.id,r.item,r.categoria,r.qtd,r.un,r.valor??'',r.urgencia,r.solicitante,r.data,r.status]),["ID","Item","Cat","Qtd","Un","Valor","Urgência","Solicitante","Data","Status"],fn);
  const cats=["Matéria Prima","Insumo","EPI","Manutenção","Escritório","Outros"];
  const uns=["kg","un","pç","L","m","m²","caixa","pares","rolo"];
  const sc={Todos:lista.length,Pendente:lista.filter(r=>r.status==="Pendente").length,Aprovado:lista.filter(r=>r.status==="Aprovado").length,Recusado:lista.filter(r=>r.status==="Recusado").length};
  const filtered=filtro==="Todos"?lista:lista.filter(r=>r.status===filtro);
  const cSt={background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:T.compact?14:20};
  const iSt={background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:14,width:"100%",boxSizing:"border-box",outline:"none"};
  const lSt={fontSize:12,color:T.sub,marginBottom:4,display:"block"};
  if(loading)return (
    <div className="dg-page">
      <div className="dg-grid dg-grid-4" style={{display:"grid",gap:14,marginBottom:16}}>
        {Array.from({length:4}).map((_,i)=><SkeletonCard key={i} T={T}/>)}
      </div>
      <div style={{marginBottom:16}}><SkeletonChart T={T}/></div>
    </div>
  );
  return (
    <>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:8}}>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {["Todos","Pendente","Aprovado","Recusado"].map(s=>{const c=sc[s],active=filtro===s,color=s==="Pendente"?"#f59e0b":s==="Aprovado"?"#10b981":s==="Recusado"?"#ef4444":"#3b82f6";return(
            <button key={s} onClick={()=>setFiltro(s)} style={{display:"flex",alignItems:"center",gap:5,padding:"6px 14px",borderRadius:20,fontSize:13,fontWeight:active?600:400,cursor:"pointer",background:active?color+"20":"transparent",color:active?color:T.muted,border:`1.5px solid ${active?color:T.border}`}}>
              {s} <span style={{background:active?color:"transparent",color:active?"#fff":T.muted,borderRadius:10,padding:"1px 6px",fontSize:11,fontWeight:700,border:`1px solid ${active?color:T.border}`}}>{c}</span>
            </button>
          );})}
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {archived.length>0&&<button onClick={()=>setShowArch(!showArch)} style={{display:"flex",alignItems:"center",gap:5,background:showArch?"#8b5cf620":"transparent",color:"#8b5cf6",border:"1px solid #8b5cf6",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13,fontWeight:600}}><Archive size={14}/> Histórico ({archived.length})</button>}
          {lista.filter(r=>r.status!=="Pendente").length>0&&<button onClick={arquivar} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:13}}><Archive size={14}/> Arquivar Resolvidos</button>}
          <button onClick={()=>doCSV(lista,"requisicoes.csv")} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",cursor:"pointer",fontSize:13}}><Download size={14}/> CSV</button>
          <button onClick={()=>setOpen(!open)} style={{display:"flex",alignItems:"center",gap:6,background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:14}}><Plus size={15}/> Nova Solicitação</button>
        </div>
      </div>
      {open&&(
        <div style={{...cSt,marginBottom:16,borderTop:"3px solid #3b82f6"}}>
          <div style={{fontSize:15,fontWeight:600,marginBottom:16,color:T.text}}>Nova Requisição de Compra</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
            <div style={{gridColumn:"1/3"}}><label style={lSt}>Item / Produto *</label><input style={iSt} value={form.item} onChange={setField("item")} placeholder="Descrição do item"/></div>
            <div><label style={lSt}>Categoria</label><select style={iSt} value={form.categoria} onChange={setField("categoria")}>{cats.map(c=><option key={c}>{c}</option>)}</select></div>
            <div><label style={lSt}>Quantidade *</label><input style={iSt} type="number" value={form.qtd} onChange={setField("qtd")}/></div>
            <div><label style={lSt}>Unidade</label><select style={iSt} value={form.un} onChange={setField("un")}>{uns.map(u=><option key={u}>{u}</option>)}</select></div>
            <div><label style={lSt}>Valor Estimado (R$)</label><input style={iSt} value={form.valor} onChange={setField("valor")} placeholder="Ex: 5000,00"/></div>
            <div><label style={lSt}>Urgência</label><select style={iSt} value={form.urgencia} onChange={setField("urgencia")}>{["Normal","Média","Alta"].map(u=><option key={u}>{u}</option>)}</select></div>
            <div><label style={lSt}>Solicitante *</label><input style={iSt} value={form.solicitante} onChange={setField("solicitante")} placeholder="Nome completo"/></div>
            <div style={{gridColumn:"1/4"}}><label style={lSt}>Justificativa</label><textarea style={{...iSt,resize:"vertical",minHeight:64}} value={form.justificativa} onChange={setField("justificativa")}/></div>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <button onClick={()=>setOpen(false)} style={{background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 18px",cursor:"pointer",fontSize:14}}>Cancelar</button>
            <button onClick={submit} style={{background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"9px 20px",cursor:"pointer",fontWeight:600,fontSize:14}}>Enviar Solicitação</button>
          </div>
        </div>
      )}
      {showArch&&archived.length>0&&(
        <div style={{...cSt,borderTop:"3px solid #8b5cf6",marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>Histórico Arquivado ({archived.length})</div>
            <button onClick={()=>doCSV(archived,"historico_compras.csv")} style={{display:"flex",alignItems:"center",gap:5,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"6px 12px",cursor:"pointer",fontSize:13}}><Download size={13}/> CSV</button>
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>{["Item","Categoria","Valor Est.","Solicitante","Data","Status","Arquivado em",""].map(h=><th key={h} style={{padding:"9px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
              <tbody>{archived.map(r=>(
                <tr key={r.id} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"10px 12px",color:T.text}}>{r.item}</td>
                  <td style={{padding:"10px 12px",color:T.sub}}>{r.categoria}</td>
                  <td style={{padding:"10px 12px",color:"#10b981"}}>{r.valor?fmtRS(parseBRL(r.valor)):"—"}</td>
                  <td style={{padding:"10px 12px",color:T.sub}}>{r.solicitante}</td>
                  <td style={{padding:"10px 12px",color:T.muted}}>{r.data}</td>
                  <td style={{padding:"10px 12px"}}><StatusBadge s={r.status}/></td>
                  <td style={{padding:"10px 12px",color:T.faint,fontSize:12}}>{r.archivedAt}</td>
                  <td style={{padding:"10px 12px"}}><button onClick={()=>delArch(r.id)} style={{background:"#ef444415",color:"#ef4444",border:"none",borderRadius:6,padding:"4px 8px",cursor:"pointer"}}><Trash2 size={12}/></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
      <div style={cSt}>
        {filtered.length===0 ? (
          <div style={{textAlign:"center",padding:"32px 0",color:T.faint,fontSize:13}}>Nenhuma requisição {filtro!=="Todos"?`com status "${filtro}"`:""} encontrada.</div>
        ):(
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>{["ID","Item","Cat.","Qtd","Valor Est.","Urgência","Solicitante","Data","Status","Ações"].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",color:T.muted,fontSize:11,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
              <tbody>{filtered.map(r=>(
                <tr key={r.id} style={{borderBottom:`1px solid ${T.border}50`}}>
                  <td style={{padding:"12px",color:"#60a5fa",fontWeight:600,fontSize:12}}>{r.id}</td>
                  <td style={{padding:"12px",color:T.text}}>{r.item}</td>
                  <td style={{padding:"12px",color:T.sub}}>{r.categoria}</td>
                  <td style={{padding:"12px",color:T.sub,whiteSpace:"nowrap"}}>{r.qtd} {r.un}</td>
                  <td style={{padding:"12px",color:"#10b981",fontWeight:600}}>{r.valor?fmtRS(parseBRL(r.valor)):"—"}</td>
                  <td style={{padding:"12px"}}><span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 10px",borderRadius:20,fontSize:12,fontWeight:500,background:urgColor(r.urgencia)+"20",color:urgColor(r.urgencia)}}>{r.urgencia}</span></td>
                  <td style={{padding:"12px",color:T.sub}}>{r.solicitante}</td>
                  <td style={{padding:"12px",color:T.muted}}>{r.data}</td>
                  <td style={{padding:"12px"}}><StatusBadge s={r.status}/></td>
                  <td style={{padding:"12px"}}>
                    {r.status==="Pendente"&&(
                      <div style={{display:"flex",gap:4}}>
                        <button onClick={()=>updateStatus(r.id,"Aprovado")} style={{background:"#10b98120",color:"#10b981",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer",fontSize:12,fontWeight:600}}>✓</button>
                        <button onClick={()=>updateStatus(r.id,"Recusado")} style={{background:"#ef444420",color:"#ef4444",border:"none",borderRadius:6,padding:"4px 10px",cursor:"pointer",fontSize:12,fontWeight:600}}>✕</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// ── App Shell ────────────────────────────────────────────────
export default function App() {
  const [page,          setPage]          =useState("home");
  const [dark,          setDark]          =useState(true);
  const [compact,       setCompact]       =useState(false);
  const [sidebarOpen,   setSidebarOpen]   =useState(false);
  const [reloadKey,     setReloadKey]     =useState(0);
  const [atrasoAlert,   setAtrasoAlert]   =useState(false);
  const [presentMode,   setPresentMode]   =useState(false);
  const [pdfContent,    setPdfContent]    =useState(null);
  const [pdfTitle,      setPdfTitle]      =useState("");
  const [toasts,        setToasts]        =useState([]);
  const [currentUser,   setCurrentUser]   =useState(null);
  const [usersExist,    setUsersExist]    =useState(true);
  const [authLoading,   setAuthLoading]   =useState(true);
  const [showPalette,   setShowPalette]   =useState(false);
  const [newEntrySignal,setNewEntrySignal]=useState(0);
  const T={...THEMES[dark?"dark":"light"],compact};
  useGlobalCSS();

  useEffect(()=>{ _pdfCb=(html,t)=>{setPdfContent(html);setPdfTitle(t);}; },[]);
  useEffect(()=>{
    _toastCb=(msg,type)=>{
      const id=Date.now()+Math.random();
      setToasts(p=>[...p,{id,msg,type}]);
      setTimeout(()=>setToasts(p=>p.map(t=>t.id===id?{...t,leaving:true}:t)),2600);
      setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),2900);
    };
  },[]);
  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get("app_users");const list=r?JSON.parse(r.value):[];setUsersExist(list.length>0);}catch(_){setUsersExist(false);}
      setAuthLoading(false);
    })();
  },[]);
  // Atalhos de teclado: Ctrl/Cmd+K abre a busca rápida; "N" (fora de campos de texto) cria um lançamento
  useEffect(()=>{
    const fn=(e)=>{
      if(!currentUser)return;
      const tag=(e.target?.tagName||"").toLowerCase();
      const typing=tag==="input"||tag==="textarea"||tag==="select"||e.target?.isContentEditable;
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setShowPalette(p=>!p);return;}
      if(!typing&&!showPalette&&e.key.toLowerCase()==="n"){e.preventDefault();setPage("diario");setNewEntrySignal(s=>s+1);}
    };
    window.addEventListener("keydown",fn);
    return()=>window.removeEventListener("keydown",fn);
  },[showPalette,currentUser]);

  const logout=()=>{logAudit(currentUser,"logout",`Logout realizado`);setCurrentUser(null);setPage("home");setSidebarOpen(false);toast("Sessão encerrada.","info");};

  const goTo=(id)=>{setPage(id);setSidebarOpen(false);};

  const nav=[
    {section:"Principal",items:[{id:"home",label:"Início",icon:HomeIcon}]},
    {section:"Painel de Vendas",items:[
      {id:"diario",   label:"Fechamento Diário", icon:BarChart2,  alertDot:atrasoAlert},
      {id:"fechados", label:"Meses Fechados",    icon:Archive},
      {id:"analitico",label:"Painel Analítico",  icon:TrendingUp},
    ]},
    {section:"Biblioteca",items:[{id:"biblioteca",label:"Biblioteca",icon:Package}]},
    ...(isAdmin(currentUser)?[{section:"Administração",items:[{id:"usuarios",label:"Usuários",icon:UsersIcon},{id:"auditoria",label:"Log de Auditoria",icon:Shield}]}]:[]),
  ];
  const titles={home:"Início",diario:"Fechamento Diário",fechados:"Meses Fechados",analitico:"Painel Analítico",biblioteca:"Biblioteca",usuarios:"Usuários",auditoria:"Log de Auditoria","calc-pesos":"Calculadora de Pesos","calc-unidades":"Conversor de Unidades","tabela-ligas":"Tabela de Ligas","tabela-medidas":"Tabela de Medidas Padronizadas","tabela-tolerancia":"Tolerâncias Dimensionais (ISO 286)","materia-prima":"Cálculo de Matéria-Prima"};
  const handleMonthClosed=()=>{setReloadKey(k=>k+1);setPage("fechados");};

  if(authLoading){
    return <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:14}}>Carregando…</div>;
  }
  if(!currentUser){
    return <AuthScreen dark={dark} setDark={setDark} usersExist={usersExist} onLogin={(u)=>{setCurrentUser(u);setUsersExist(true);toast(`Bem-vindo(a), ${u.nome}!`);}}/>;
  }

  return (
    <div style={{display:"flex",minHeight:"100vh",background:T.bg,color:T.text,fontFamily:"'Inter',system-ui,sans-serif",transition:"background .2s,color .2s"}}>
      {presentMode&&<PresentMode onExit={()=>setPresentMode(false)}/>}
      {pdfContent&&<PDFModal content={pdfContent} title={pdfTitle} onClose={()=>setPdfContent(null)}/>}
      <ToastContainer toasts={toasts}/>
      {showPalette&&(
        <CommandPalette T={T} dark={dark} currentUser={currentUser}
          onClose={()=>setShowPalette(false)}
          onNavigate={goTo}
          onNewEntry={()=>{setPage("diario");setNewEntrySignal(s=>s+1);}}
          onToggleTheme={()=>setDark(d=>!d)}/>
      )}
      {currentUser?.role==="operador"&&!currentUser.onboarded&&(
        <OnboardingModal T={T} userName={currentUser.nome} onDismiss={async()=>{
          const updated={...currentUser,onboarded:true};
          setCurrentUser(updated);
          try{
            const r=await window.storage.get("app_users");
            const list=r?JSON.parse(r.value):[];
            await window.storage.set("app_users",JSON.stringify(list.map(u=>u.id===updated.id?updated:u)));
          }catch(_){}
        }}/>
      )}

      {/* Overlay (mobile only, closes sidebar) */}
      <div className={`dg-overlay${sidebarOpen?" dg-overlay-open":""}`} onClick={()=>setSidebarOpen(false)}/>

      {/* Sidebar */}
      <div className={`dg-sidebar${sidebarOpen?" dg-sidebar-open":""}`} style={{width:240,background:T.card,borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",position:"fixed",top:0,left:0,height:"100vh",zIndex:100,transition:"background .2s"}}>
        <div style={{padding:"20px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:14,fontWeight:700,color:T.text,display:"flex",alignItems:"center",gap:8}}>
              <div style={{background:"#3b82f620",borderRadius:8,width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>📊</div>
              Dashboard Gerencial
            </div>
            <div style={{fontSize:11,color:T.muted,marginTop:3,marginLeft:40}}>Painel de Gestão</div>
          </div>
          <button onClick={()=>setSidebarOpen(false)} className="dg-hamburger" style={{background:"transparent",border:"none",color:T.muted,cursor:"pointer",padding:4}}><X size={18}/></button>
        </div>
        <nav style={{flex:1,padding:"12px 0",overflowY:"auto"}}>
          {nav.map(({section,items})=>(
            <div key={section}>
              <div style={{padding:"10px 16px 4px",fontSize:10,color:T.faint,textTransform:"uppercase",letterSpacing:1}}>{section}</div>
              {items.map(({id,label,icon:Icon,disabled,badge,alertDot})=>{
                const active=page===id;
                return (
                  <div key={id} onClick={()=>!disabled&&goTo(id)}
                    style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",cursor:disabled?"default":"pointer",borderRadius:6,margin:"2px 8px",background:active?"#3b82f620":"transparent",color:disabled?T.border:active?"#60a5fa":T.sub,borderLeft:`3px solid ${active?"#3b82f6":"transparent"}`,fontSize:13,fontWeight:active?600:400,opacity:disabled?.4:1,transition:"all .15s"}}>
                    <div style={{position:"relative",flexShrink:0}}>
                      <Icon size={15}/>
                      {alertDot&&<span style={{position:"absolute",top:-3,right:-3,width:7,height:7,borderRadius:"50%",background:"#ef4444",boxShadow:"0 0 4px #ef4444"}}/>}
                    </div>
                    <span style={{flex:1}}>{label}</span>
                    {badge&&<span style={{background:"#ef4444",color:"#fff",borderRadius:10,padding:"1px 7px",fontSize:11,fontWeight:700,flexShrink:0}}>{badge}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div style={{padding:"12px 16px",borderTop:`1px solid ${T.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
            <div style={{background:isAdmin(currentUser)?"#8b5cf620":"#3b82f620",borderRadius:"50%",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {isAdmin(currentUser)?<Shield size={14} color="#8b5cf6"/>:<User size={14} color="#3b82f6"/>}
            </div>
            <div style={{minWidth:0}}>
              <div style={{fontSize:12.5,fontWeight:600,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{currentUser.nome}</div>
              <div style={{fontSize:10.5,color:T.faint}}>{ROLES[currentUser.role]}</div>
            </div>
          </div>
          <button onClick={logout} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:6,background:"transparent",color:T.sub,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px",cursor:"pointer",fontSize:12,fontWeight:600}}>
            <LogOut size={13}/> Sair
          </button>
          <div onClick={()=>setShowPalette(true)} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,fontSize:10.5,color:T.faint,marginTop:10,cursor:"pointer",border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 8px"}}>
            🔍 Busca rápida <span style={{border:`1px solid ${T.border}`,borderRadius:4,padding:"1px 5px"}}>Ctrl+K</span>
          </div>
          <div style={{fontSize:10,color:T.faint,marginTop:8,textAlign:"center"}}>v2.0.0 · Dashboard Gerencial</div>
        </div>
      </div>

      {/* Main */}
      <div className="dg-main" style={{marginLeft:240,flex:1,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
        <div className="dg-topbar" style={{background:T.card,borderBottom:`1px solid ${T.border}`,padding:T.compact?"10px 24px":"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50,transition:"background .2s",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0}}>
            <button onClick={()=>setSidebarOpen(true)} className="dg-hamburger" style={{background:T.card2,border:`1px solid ${T.border}`,color:T.sub,borderRadius:8,padding:8,cursor:"pointer",alignItems:"center"}}><Menu size={16}/></button>
            <div style={{fontSize:18,fontWeight:700,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{titles[page]}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",justifyContent:"flex-end"}}>
            <button onClick={printDashboard} className="no-print" style={{display:"flex",alignItems:"center",gap:6,background:T.card2,color:T.sub,border:`1px solid ${T.border}`,borderRadius:20,padding:"6px 14px",cursor:"pointer",fontSize:13,fontWeight:600}}>
              <Download size={14}/> <span className="dg-topbar-label">Exportar PDF</span>
            </button>
            <button onClick={()=>setPresentMode(true)} className="no-print" style={{display:"flex",alignItems:"center",gap:6,background:T.card2,color:T.sub,border:`1px solid ${T.border}`,borderRadius:20,padding:"6px 14px",cursor:"pointer",fontSize:13,fontWeight:600}}>
              <Maximize2 size={14}/> <span className="dg-topbar-label">Apresentação</span>
            </button>
            <button onClick={()=>setCompact(!compact)} title="Modo compacto" style={{display:"flex",alignItems:"center",gap:6,background:compact?"#8b5cf6":"#8b5cf620",color:compact?"#fff":"#8b5cf6",border:"1px solid #8b5cf6",borderRadius:20,padding:"6px 14px",cursor:"pointer",fontSize:13,fontWeight:600,transition:"all .2s"}}>
              <Minus size={14}/> <span className="dg-topbar-label">{compact?"Modo Normal":"Modo Compacto"}</span>
            </button>
            <button onClick={()=>setDark(!dark)} style={{display:"flex",alignItems:"center",gap:6,background:dark?"#1e3a5f":"#fef9c3",color:dark?"#60a5fa":"#b45309",border:`1px solid ${dark?"#3b82f6":"#fbbf24"}`,borderRadius:20,padding:"6px 14px",cursor:"pointer",fontSize:13,fontWeight:600,transition:"all .2s"}}>
              {dark?(<><Sun size={14}/> <span className="dg-topbar-label">Tema Claro</span></>):(<><Moon size={14}/> <span className="dg-topbar-label">Tema Escuro</span></>)}
            </button>
            <div className="dg-topbar-label" style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 6px #10b981"}}/>
              <span style={{fontSize:12,color:T.muted,textTransform:"capitalize"}}>{getDynDate()}</span>
            </div>
          </div>
        </div>
        <div className="dg-page" style={{padding:compact?16:24,flex:1}}>
          {page==="home"     &&<HomePage         T={T} onNavigate={setPage}/>}
          {page==="diario"   &&<FechamentoDiario T={T} onMonthClosed={handleMonthClosed} onAtrasoAlert={setAtrasoAlert} currentUser={currentUser} newEntrySignal={newEntrySignal}/>}
          {page==="fechados" &&<MesesFechados    T={T} reloadKey={reloadKey} currentUser={currentUser}/>}
          {page==="analitico"&&<AnaliticoPage    T={T}/>}
          {page==="biblioteca"&&<BibliotecaPage  T={T} onNavigate={setPage}/>}
          {page==="calc-pesos"&&<PesoCalculadoraPage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="calc-unidades"&&<ConversorPage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="tabela-ligas"&&<TabelaLigasPage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="tabela-medidas"&&<TabelaMedidasPage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="tabela-tolerancia"&&<TabelaTolerancePage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="materia-prima"&&<MateriaPrimaPage T={T} onBack={()=>setPage("biblioteca")}/>}
          {page==="usuarios"&&isAdmin(currentUser)&&<UsersPage T={T} currentUser={currentUser} onUserUpdated={setCurrentUser}/>}
          {page==="auditoria"&&isAdmin(currentUser)&&<AuditLogPage T={T}/>}
        </div>
      </div>
    </div>
  );
}
