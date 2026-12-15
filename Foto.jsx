import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KELAS } from "./data.js";
import { Heading, Reveal, Section } from "./ui.jsx";
import { Camera } from "./icons.jsx";

// Foto kelas. Diketuk = terbuka layar penuh supaya wajah-wajahnya terlihat jelas.
export default function Foto() {
  const [buka, setBuka] = useState(false); const tutup = useRef(null); const pemicu = useRef(null);
  useEffect(() => {
    if (!buka) return;
    document.body.style.overflow = "hidden"; tutup.current?.focus();
    const esc = (e) => e.key === "Escape" && setBuka(false);
    addEventListener("keydown", esc);
    const dari = pemicu.current;
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", esc); dari?.focus(); };
  }, [buka]);
  return (
    <Section id="foto">
      <Heading icon={Camera} sub={`${KELAS.nama}, ${KELAS.sekolah}.`}>Foto Kelas</Heading>
      <Reveal className="mx-auto max-w-3xl">
        {KELAS.foto ? (
          <button ref={pemicu} type="button" onClick={() => setBuka(true)} aria-label="Perbesar foto kelas" className="group block w-full rounded-[28px] text-left">
            <div className="glass rounded-[28px] p-2 shadow-[0_30px_70px_rgba(0,0,0,.85)] transition-transform duration-500 group-active:scale-[.985]">
              <img src={KELAS.foto} alt={`Foto kelas ${KELAS.nama}`} loading="lazy" className="block h-auto w-full rounded-[20px]" />
            </div>
            <p className="mt-4 flex justify-between gap-4 font-mono text-xs text-zinc-400"><span>{KELAS.nama}</span><span>Ketuk untuk memperbesar</span></p>
          </button>
        ) : (
          <div className="glass grid aspect-[4/3] place-items-center rounded-[28px] text-sm text-zinc-400">Foto kelas belum diisi di data.js</div>
        )}
      </Reveal>
      <AnimatePresence>
        {buka && (
          <motion.div role="dialog" aria-modal="true" aria-label="Foto kelas diperbesar" onClick={() => setBuka(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[60] grid place-items-center bg-black/95 p-3">
            <motion.img src={KELAS.foto} alt={`Foto kelas ${KELAS.nama}`} onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }} transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="max-h-[88vh] max-w-full rounded-2xl object-contain" />
            <button ref={tutup} type="button" onClick={() => setBuka(false)} aria-label="Tutup foto" className="kaca absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-white">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
