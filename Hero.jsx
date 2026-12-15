import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as D from "./data.js";
import { useTyping } from "./ui.jsx";
import { SchoolLogo } from "./icons.jsx";
import NeofetchAI from "./NeofetchAI.jsx";

const { KELAS, QUOTES } = D;

export default function Hero() {
  const t = useTyping(QUOTES);
  // Efek kedalaman saat scroll: judul naik dan mengecil sedikit
  const { scrollY } = useScroll(); const calm = useReducedMotion() || !D.EFEK.kedalaman;
  const yTeks = useTransform(scrollY, [0, 700], [0, calm ? 0 : -90]);
  const sTeks = useTransform(scrollY, [0, 700], [1, calm ? 1 : 0.92]);
  return (
    <section id="home" className="relative flex min-h-screen flex-col items-center px-5 pb-14 pt-28 text-center">
      <motion.div style={{ y: yTeks, scale: sTeks, willChange: "transform" }} className="flex flex-col items-center">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="glass mb-4 inline-block rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-[.25em] text-slate-200">
          {KELAS.sekolah}{KELAS.berdiri && <>{" "}<SchoolLogo className="mx-1 inline h-5 w-5 align-[-5px] text-white" />{" "}Sejak {KELAS.berdiri}</>}
        </motion.p>
        <h1 className="font-head font-bold leading-[.95] tracking-tight">
          <motion.span initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="block text-4xl font-medium text-slate-400 sm:text-6xl lg:text-7xl">Welcome to</motion.span>
          <motion.span initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.55 }} className="block text-5xl text-sky-400 sm:text-7xl lg:text-8xl">{KELAS.nama}</motion.span>
        </h1>
      </motion.div>

      <NeofetchAI />

      <p className="glass mx-auto mt-8 block w-fit min-w-[min(88vw,22rem)] rounded-xl px-6 py-3 font-mono text-sm not-italic text-white sm:text-lg">“{t}<span className="ml-0.5 inline-block h-[1em] w-0.5 animate-blink bg-sky-400 align-[-.12em]" />”</p>
      <a href="#tentang" className="kaca mt-6 inline-flex min-h-11 items-center rounded-full px-6 text-sm font-semibold text-white">Kenali kelas kami</a>
    </section>
  );
}
