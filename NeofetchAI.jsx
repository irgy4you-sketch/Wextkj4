import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { INFO, KELAS, STATS } from "./data.js";

// Tampilan gaya neofetch (info sistem Linux) berisi info kelas, plus tanya-jawab AI:
// pertanyaan dan jawaban AI muncul sebagai baris tambahan di dalam tampilan neofetch itu.
// AI bisa menjawab apa saja (pelajaran, pengetahuan umum, cuaca, info kelas). Pertanyaan dikirim ke /api/chat (api/chat.js);
// kunci API hanya ada di server (Environment Variables Vercel). Pertanyaan lanjutan nyambung karena riwayat singkat ikut dikirim.
const info = (label) => INFO.find(([l]) => l === label)?.[1];
const BARIS = [
  ["sekolah", KELAS.sekolah], ["jurusan", info("Jurusan")], ["kelas", KELAS.nama],
  KELAS.berdiri && ["berdiri", KELAS.berdiri], STATS[0] && ["siswa", String(STATS[0][0])], ["wali", info("Wali Kelas")],
].filter((b) => b && b[1]);

// mengetik huruf demi huruf; langsung penuh jika pengguna memilih "kurangi gerakan"
function useKetik(teks, cps, aktif = true) {
  const calm = useReducedMotion(); const [n, setN] = useState(0);
  useEffect(() => {
    if (!aktif || !teks) { setN(0); return; }
    if (calm) { setN(teks.length); return; }
    setN(0); let i = 0; const por = Math.max(1, Math.round(cps / 60)); // beberapa huruf per langkah untuk teks cepat
    const id = setInterval(() => { i = Math.min(teks.length, i + por); setN(i); if (i >= teks.length) clearInterval(id); }, (1000 * por) / cps);
    return () => clearInterval(id);
  }, [teks, cps, aktif, calm]);
  return teks.slice(0, n);
}

const Kursor = () => <span className="cur2" aria-hidden="true" />;
const Titik = () => <span aria-hidden="true" className="inline-flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="cur-dot" style={{ animationDelay: `${i * 0.18}s` }} />)}</span>;

function Isi({ sibuk }) {
  const riwayat = useRef([]); // percakapan singkat untuk pertanyaan lanjutan
  const [input, setInput] = useState(""); const [tanya, setTanya] = useState("");
  const [jawab, setJawab] = useState(""); const [status, setStatus] = useState("diam");
  const cmd = useKetik("neofetch", 16); const siap = cmd === "neofetch";
  const ketik = useKetik(jawab, Math.max(90, jawab.length / 5), !!jawab); // jawaban panjang diketik lebih cepat
  const loading = status === "loading";

  async function kirim(teks) {
    const q = teks.trim().slice(0, 500); if (!q || loading) return;
    sibuk.current = true; setTanya(q); setJawab(""); setInput(""); setStatus("loading");
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 35000);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pertanyaan: q, riwayat: riwayat.current.slice(-6) }), signal: ctl.signal });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "AI sedang tidak tersedia. Coba lagi nanti.");
      const j = String(d.jawaban || ""); setJawab(j); setStatus("diam");
      riwayat.current = [...riwayat.current, { r: "u", t: q }, { r: "a", t: j }].slice(-6);
    } catch (e) {
      setJawab(e.name === "AbortError" ? "AI terlalu lama menjawab. Coba lagi sebentar." : e.message || "AI sedang tidak tersedia. Coba lagi nanti."); setStatus("galat");
    } finally { clearTimeout(timer); }
  }

  const baru = () => { riwayat.current = []; setTanya(""); setJawab(""); setStatus("diam"); sibuk.current = false; };
  return (
    <div className="mx-auto mt-8 min-h-[19em] w-full max-w-[26rem] text-left font-mono text-[12.5px] leading-[1.9] text-[#cfcac0]">
      <p><span className="text-[#8fd6b5]">$</span> {cmd}{!siap && <Kursor />}</p>
      {siap && (
        <div className="mt-2 flex items-start gap-4">
          <svg viewBox="0 0 28 28" className="sig mt-1 h-12 w-12 shrink-0 fill-white" aria-hidden="true">
            <rect x="2" y="19" width="4" height="7" rx="1.4" /><rect x="9" y="14" width="4" height="12" rx="1.4" />
            <rect x="16" y="9" width="4" height="17" rx="1.4" /><rect x="23" y="4" width="4" height="22" rx="1.4" />
          </svg>
          <dl className="m-0 grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-3.5">
            {BARIS.map(([k, v], i) => (
              <Fragment key={k}>
                <dt className="nf-row text-[#8fd6b5]" style={{ animationDelay: `${i * 110}ms` }}>{k}</dt>
                <dd className="nf-row m-0 text-white" style={{ animationDelay: `${i * 110}ms` }}>{v}</dd>
              </Fragment>
            ))}
            {tanya && (
              <>
                <div className="col-span-2 my-1.5 border-t border-white/10" />
                <dt className="text-[#8fd6b5]">tanya</dt><dd className="m-0 whitespace-pre-wrap break-words text-slate-300">{tanya}</dd>
                <dt className="text-[#8fd6b5]">ai</dt>
                <dd className={`m-0 whitespace-pre-wrap break-words ${status === "galat" ? "text-slate-300" : "text-white"}`} aria-hidden="true">
                  {loading ? <Titik /> : <>{ketik}{ketik.length < jawab.length && <Kursor />}</>}
                </dd>
              </>
            )}
          </dl>
        </div>
      )}
      <span className="sr-only" role="status">{loading ? "AI sedang menjawab" : jawab}</span>
      {siap && (
        <>
          <form onSubmit={(e) => { e.preventDefault(); kirim(input); }} className="mt-4 flex items-center gap-2">
            <label htmlFor="tanya-ai" className="sr-only">Tanya apa saja kepada AI</label>
            <span className="text-[#8fd6b5]" aria-hidden="true">$</span>
            <input id="tanya-ai" value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} disabled={loading} autoComplete="off" autoCapitalize="off" spellCheck={false}
              placeholder="tanya apa saja" className="min-w-0 flex-1 bg-transparent text-[16px] text-white caret-[#8fd6b5] outline-none placeholder:text-zinc-500" />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Kirim pertanyaan" className="kaca grid h-11 w-11 shrink-0 place-items-center rounded-full text-white disabled:opacity-40">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
          {tanya && <div className="mt-2"><button type="button" disabled={loading} onClick={baru} className="min-h-10 rounded-full px-1 text-xs text-zinc-400 underline-offset-4 hover:text-white hover:underline disabled:opacity-40">Percakapan baru</button></div>}
        </>
      )}
    </div>
  );
}

// Saat hero muncul lagi di layar, neofetch mengetik ulang (kecuali pengunjung sedang bertanya).
export default function NeofetchAI() {
  const [siklus, setSiklus] = useState(0); const ref = useRef(null); const sibuk = useRef(false); const keluar = useRef(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) keluar.current = true;
      else if (keluar.current && !sibuk.current) { keluar.current = false; setSiklus((s) => s + 1); }
    }, { threshold: 0.3 });
    o.observe(ref.current); return () => o.disconnect();
  }, []);
  return <div ref={ref} className="w-full"><Isi key={siklus} sibuk={sibuk} /></div>;
}
