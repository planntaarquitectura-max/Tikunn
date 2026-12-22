/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Menu, X, ArrowRight, ArrowDown, ChevronLeft, ChevronRight, Calendar, Play, Plus, Minus } from 'lucide-react';
import { PatternGlyph } from './components/PatternSymbol';
import { HeroScene } from './components/QuantumScene';
import { GoldDust } from './components/GoldDust';

// Mientras se repara Calendly, las citas se piden por correo.
const CALENDLY = 'mailto:info@tikunn.com?subject=Quiero%20agendar%20una%20sesi%C3%B3n&body=Hola%2C%20quiero%20agendar%20una%20sesi%C3%B3n.';
const AGENDA_ENTREVISTA = 'mailto:info@tikunn.com?subject=Quiero%20agendar%20una%20sesi%C3%B3n&body=Hola%2C%20vi%20la%20entrevista%20en%20Campestre%20Media%20y%20quiero%20agendar%20una%20sesi%C3%B3n.';
const VIDEO_ID = 'QVUwzA0kjv8';

const NAV = [
  { id: 'tikun', label: 'Tikún' },
  { id: 'proceso', label: 'Proceso' },
  { id: 'experiencias', label: 'Experiencias' },
  { id: 'sandy', label: 'Sandy Alvo' },
  { id: 'medios', label: 'En medios' },
  { id: 'cursos', label: 'Cursos' },
];

const scrollTo = (id: string) => (e?: React.MouseEvent) => {
  e?.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
};

/* ---------- utilidades visuales ---------- */

const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const Eyebrow: React.FC<{ children: React.ReactNode; center?: boolean }> = ({ children, center }) => (
  <div className={`flex items-center gap-3 mb-6 text-[11px] font-semibold tracking-[0.28em] uppercase text-tk-gold ${center ? 'justify-center' : ''}`}>
    <span className="w-8 h-px bg-tk-gold" />
    {children}
    {center && <span className="w-8 h-px bg-tk-gold" />}
  </div>
);

const GoldButton: React.FC<{ href: string; children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; external?: boolean }> = ({ href, children, onClick, external }) => (
  <a
    href={href}
    onClick={onClick}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className="group inline-flex items-center gap-3 px-7 py-4 bg-tk-ink text-tk-cream text-xs font-semibold tracking-[0.2em] uppercase rounded-full hover:bg-tk-gold transition-colors duration-500"
  >
    {children}
    <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-1" />
  </a>
);

const GhostLink: React.FC<{ href: string; children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; external?: boolean }> = ({ href, children, onClick, external }) => (
  <a
    href={href}
    onClick={onClick}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-stone-600 border-b border-stone-300 pb-1 hover:text-tk-gold hover:border-tk-gold transition-colors"
  >
    {children}
  </a>
);

/* ---------- secciones ---------- */

const Nav: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    h();
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);
  const go = (id: string) => (e: React.MouseEvent) => { setOpen(false); scrollTo(id)(e); };

  return (
    <>
      <nav className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'bg-tk-cream/85 backdrop-blur-md border-b border-stone-200/70 py-3' : 'py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3">
            <img src="/tikunn-simbolo.png" alt="" className="h-9 w-auto" />
            <img src="/tikunn-palabra.png" alt="TIKUNN" className="h-3.5 w-auto" />
          </a>
          <div className="hidden lg:flex items-center gap-8 text-[11px] font-medium tracking-[0.22em] uppercase text-stone-600">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="hover:text-tk-gold transition-colors">{n.label}</a>
            ))}
            <a href={CALENDLY} className="ml-2 px-5 py-2.5 rounded-full border border-tk-gold text-tk-ink hover:bg-tk-gold hover:text-white transition-colors">
              Agenda
            </a>
          </div>
          <button className="lg:hidden p-2 text-tk-ink" onClick={() => setOpen(!open)} aria-label="Menú">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="fixed inset-0 z-40 bg-tk-cream flex flex-col items-center justify-center gap-7 font-serif text-3xl animate-fade-in">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="hover:text-tk-gold transition-colors">{n.label}</a>
          ))}
          <a href={CALENDLY} className="mt-4 text-sm font-sans font-semibold tracking-[0.2em] uppercase text-tk-gold">Agenda tu sesión</a>
        </div>
      )}
    </>
  );
};

/* Portada original: esfera dorada 3D sobre ondas (components/QuantumScene.tsx), ahora con una galaxia en su centro. */
const Hero: React.FC = () => (
  <header className="relative h-screen min-h-[680px] flex items-end lg:items-center overflow-hidden">
    <HeroScene />
    {/* viñeta: transparente alrededor de la esfera, crema hacia los bordes */}
    <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_30%,rgba(249,248,244,0)_0%,rgba(249,248,244,0.25)_38%,rgba(249,248,244,1)_85%)] lg:bg-[radial-gradient(circle_at_70%_45%,rgba(249,248,244,0)_0%,rgba(249,248,244,0.25)_35%,rgba(249,248,244,1)_90%)]" />
    {/* velo para que el texto respire sobre las ondas */}
    <div className="absolute inset-x-0 bottom-0 h-[62%] lg:hidden z-0 pointer-events-none bg-gradient-to-t from-tk-cream via-tk-cream/85 to-transparent" />
    <div className="hidden lg:block absolute inset-y-0 left-0 w-[58%] z-0 pointer-events-none bg-gradient-to-r from-tk-cream via-tk-cream/80 to-transparent" />
    <GoldDust />
    <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 pb-24 lg:pb-0">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="max-w-xl lg:max-w-[560px] mx-auto lg:mx-0 text-center lg:text-left">
        <div className="hidden lg:block"><Eyebrow>Tikún · corrección</Eyebrow></div>
        <div className="lg:hidden"><Eyebrow center>Tikún · corrección</Eyebrow></div>
        <h1 className="font-serif text-[2.6rem] sm:text-6xl lg:text-7xl xl:text-[5.2rem] font-medium leading-[1.02] mb-6 lg:mb-8 text-tk-ink">
          Transforma tus patrones internos
          <span className="block italic font-normal text-stone-500 text-2xl sm:text-3xl lg:text-4xl mt-3 lg:mt-5">expande tu realidad</span>
        </h1>
        <p className="max-w-md mx-auto lg:mx-0 text-base md:text-lg text-stone-600 font-light leading-relaxed mb-8 lg:mb-10">
          Sesiones, programas y talleres para reconocer lo que se repite en tu vida y corregirlo desde la raíz.
        </p>
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-4">
          <GoldButton href={CALENDLY}>Agenda tu sesión</GoldButton>
          <GhostLink href="#medios" onClick={scrollTo('medios')}><Play size={14} /> Ver la entrevista</GhostLink>
        </div>
      </motion.div>
    </div>
    <a href="#tikun" onClick={scrollTo('tikun')} className="absolute bottom-6 lg:bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[11px] tracking-[0.25em] uppercase text-stone-500 hover:text-tk-ink transition-colors">
      Descubre
      <span className="p-2 border border-stone-300 rounded-full bg-white/50"><ArrowDown size={16} /></span>
    </a>
  </header>
);

const KEYWORDS = ['Física cuántica aplicada', 'Constelaciones familiares', 'Decodificación emocional', 'Niño interior', 'Coherencia energética', 'Mirada sistémica', 'Coaching personal'];

const Marquee: React.FC = () => (
  <div className="border-y border-stone-200 bg-white py-5 overflow-hidden">
    <div className="flex w-max animate-marquee">
      {[...KEYWORDS, ...KEYWORDS].map((k, i) => (
        <span key={i} className="flex items-center gap-8 pr-8 font-serif italic text-lg md:text-xl text-stone-500 whitespace-nowrap">
          {k}<span className="w-1.5 h-1.5 rotate-45 bg-tk-gold" />
        </span>
      ))}
    </div>
  </div>
);

const Tikun: React.FC = () => (
  <section id="tikun" className="relative py-28 md:py-40 bg-tk-cream overflow-hidden">
    <div className="absolute -right-10 md:right-10 top-1/2 -translate-y-1/2 font-serif text-[11rem] md:text-[18rem] leading-none text-tk-gold/10 select-none pointer-events-none" dir="rtl" aria-hidden="true">
      תיקון
    </div>
    <div className="max-w-5xl mx-auto px-6 md:px-10 relative">
      <Reveal><Eyebrow>El significado</Eyebrow></Reveal>
      <Reveal delay={0.1}>
        <h2 className="font-serif text-4xl md:text-6xl leading-[1.1] text-tk-ink mb-12">
          Tikún significa <span className="italic text-tk-gold">corrección</span>: aquello que venimos a reparar en esta vida.
        </h2>
      </Reveal>
      <div className="grid md:grid-cols-2 gap-10 md:gap-16 text-lg text-stone-600 leading-relaxed">
        <Reveal delay={0.2}>
          <p>
            Tikunn viene de la palabra aramea <em>Tikún</em>. Se refiere a los aspectos que estamos llamados a reparar de manera individual, para convertirnos en una contribución colectiva a todo lo que nos rodea.
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <p>
            Nacemos con un Tikún que muestra cómo nuestro pasado influye en nuestro presente, y cómo cada elección que hacemos abre, o cierra, las posibilidades de nuestro futuro.
          </p>
        </Reveal>
      </div>
    </div>
  </section>
);

const STEPS = [
  { n: '01', t: 'Reconocer', d: 'Identificamos con precisión el patrón inconsciente que se repite: en tus relaciones, tu economía o tu negocio.' },
  { n: '02', t: 'Liberar', d: 'Trabajamos ese patrón con test muscular, protocolos de resonancia y decodificación emocional.' },
  { n: '03', t: 'Realinear', d: 'Restauramos tu coherencia: lo que pensabas, sentías y elegías vuelve a apuntar en la misma dirección.' },
  { n: '04', t: 'Expandir', d: 'Anclamos un nuevo estado de posibilidad para que el cambio se sostenga en tu vida cotidiana.' },
];

const Proceso: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const lineH = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section id="proceso" className="py-28 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-12 gap-12 mb-20">
          <Reveal className="lg:col-span-5">
            <Eyebrow>El proceso</Eyebrow>
            <h2 className="font-serif text-4xl md:text-6xl leading-[1.05] text-tk-ink">
              Del patrón <span className="italic text-stone-500">a la</span> posibilidad
            </h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-6 lg:col-start-7 flex items-end">
            <p className="text-lg text-stone-600 leading-relaxed">
              Cada línea del símbolo de Tikunn empieza fuera de lugar. El trabajo consiste en devolver cada pieza a su sitio, hasta que la figura completa aparece con claridad.
            </p>
          </Reveal>
        </div>

        <div ref={ref} className="relative">
          <div className="hidden md:block absolute left-[3.25rem] top-0 bottom-0 w-px bg-stone-200">
            <motion.div style={{ height: lineH }} className="w-px bg-tk-gold" />
          </div>
          <div className="space-y-16 md:space-y-20">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={0.05}>
                <div className="grid grid-cols-[4.5rem_1fr] md:grid-cols-[6.5rem_1fr_14rem] gap-6 md:gap-10 items-center">
                  <div className="relative z-10 w-[4.5rem] h-[4.5rem] md:w-[6.5rem] md:h-[6.5rem] rounded-full bg-white border border-stone-200 flex items-center justify-center text-tk-gold">
                    <PatternGlyph chaos={1 - i / 3} className="w-12 h-12 md:w-16 md:h-16" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.28em] text-tk-gold mb-2">{s.n}</div>
                    <h3 className="font-serif text-3xl md:text-4xl text-tk-ink mb-3">{s.t}</h3>
                    <p className="text-stone-600 leading-relaxed max-w-xl">{s.d}</p>
                  </div>
                  <div className="hidden md:block text-right font-serif italic text-stone-300 text-7xl">{s.n}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const EXPERIENCIAS = [
  { t: 'Sesiones individuales', d: 'Coaching uno a uno para reconocer los patrones que se repiten en tu vida y definir tus próximos pasos. Las sesiones pueden incluir test muscular y protocolos de resonancia.' },
  { t: 'Programas cuánticos', d: 'Procesos inmersivos de 6 a 12 semanas para generar saltos cuánticos en áreas fundamentales: abundancia financiera, relaciones conscientes y propósito vital.' },
  { t: 'Resonancia empresarial', d: 'Consultoría estratégica para líderes y fundadores. Alineamos la estructura energética de tu negocio para eliminar fricciones sistémicas y potenciar un crecimiento orgánico.' },
  { t: 'Talleres de frecuencia', d: 'Experiencias grupales de alto impacto donde usamos sonido, movimiento y consciencia para elevar tu vibración basal y anclar nuevos estados de posibilidad.' },
  { t: 'Mentoría estratégica', d: 'Acompañamiento 1 a 1 de alto nivel para visionarios que buscan integrar su diseño humano y energético con sus decisiones de negocio e impacto.' },
];

const Experiencias: React.FC = () => {
  const [open, setOpen] = useState<number>(0);
  return (
    <section id="experiencias" className="py-28 md:py-36 bg-tk-cream">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <Eyebrow>Experiencias</Eyebrow>
              <h2 className="font-serif text-4xl md:text-5xl leading-[1.1] text-tk-ink mb-8">Formas de trabajar <span className="italic text-tk-gold">juntos</span></h2>
              <GoldButton href={CALENDLY}>Reserva una sesión</GoldButton>
            </Reveal>
          </div>
        </div>
        <div className="lg:col-span-8 border-t border-stone-300">
          {EXPERIENCIAS.map((x, i) => {
            const isOpen = open === i;
            return (
              <div key={x.t} className="border-b border-stone-300">
                <button onClick={() => setOpen(isOpen ? -1 : i)} className="w-full flex items-center gap-6 md:gap-10 py-7 md:py-9 text-left group">
                  <span className="text-[11px] font-semibold tracking-[0.28em] text-tk-gold w-8">{String(i + 1).padStart(2, '0')}</span>
                  <span className={`flex-1 font-serif text-2xl md:text-4xl transition-colors ${isOpen ? 'text-tk-gold' : 'text-tk-ink group-hover:text-tk-gold'}`}>{x.t}</span>
                  <span className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${isOpen ? 'border-tk-gold bg-tk-gold text-white' : 'border-stone-300 text-stone-500'}`}>
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                <div className={`grid transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="pl-14 md:pl-[4.5rem] pr-2 md:pr-14 pb-9 text-lg text-stone-600 leading-relaxed max-w-3xl">{x.d}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const Sandy: React.FC = () => {
  const [more, setMore] = useState(false);
  return (
    <section id="sandy" className="relative bg-black text-stone-300 overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-[2/3] max-h-[85vh] lg:max-h-none lg:aspect-auto lg:min-h-[720px] w-full">
          <img src="/sandy-alvo.jpg" alt="Sandy Alvo" className="absolute inset-0 w-full h-full object-contain object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-black" />
        </div>
        <div className="px-6 md:px-12 lg:px-16 py-20 md:py-28 max-w-2xl">
          <Reveal>
            <Eyebrow>Quién te acompaña</Eyebrow>
            <h2 className="font-serif text-5xl md:text-6xl text-white mb-8">Sandy Alvo</h2>
            <p className="text-xl text-stone-200 font-light leading-relaxed mb-6">
              Durante más de once años he integrado principios de física cuántica, coherencia energética y neurociencia aplicada para transformar procesos personales, familiares, profesionales y empresariales.
            </p>
            <p className="text-lg leading-relaxed mb-6">
              Fundé Tikunn como un espacio de expansión: un laboratorio de transformación donde desarrollo seminarios, clases maestras, experiencias de repatterning y proyectos que buscan elevar la conciencia colectiva.
            </p>
          </Reveal>
          <div className={`grid transition-all duration-700 ${more ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden space-y-6 text-lg leading-relaxed">
              <p>Nací en Guadalajara, Jalisco, un territorio donde la sabiduría ancestral convive con la visión de futuro.</p>
              <p>Integro diversas herramientas de coaching y desarrollo personal: facilitación de procesos individuales, física cuántica aplicada, decodificación emocional y constelaciones familiares. Exploro contigo el Niño Interior y los patrones que limitan la vida cotidiana. Mi camino incorpora la base de los Programas de 12 Pasos, la comprensión de los sistemas disfuncionales y una mirada sistémica que atraviesa cada proceso.</p>
              <p>Vivo en Baja California, donde equilibro mi trabajo de acompañamiento con la maternidad consciente junto a mi familia. Acompaño a empresarios, líderes y familias de alto rendimiento a reconocer sus patrones y amplificar impacto, claridad y propósito.</p>
            </div>
          </div>
          <button onClick={() => setMore(!more)} className="mt-6 text-xs font-semibold tracking-[0.2em] uppercase text-tk-gold border-b border-tk-gold/40 pb-1 hover:border-tk-gold">
            {more ? 'Leer menos' : 'Leer biografía completa'}
          </button>
          <figure className="mt-14 pt-10 border-t border-stone-700">
            <blockquote className="font-serif italic text-2xl md:text-3xl text-white leading-snug mb-4">
              “Lo extraordinario siempre es posible, sin importar qué.”
            </blockquote>
            <figcaption className="text-[11px] tracking-[0.25em] uppercase text-stone-500">Chloe Faith Wordsworth</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

const Medios: React.FC = () => {
  const [play, setPlay] = useState(false);
  return (
    <section id="medios" className="py-28 md:py-36 bg-white">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-12 gap-10 mb-14 items-end">
          <Reveal className="lg:col-span-7">
            <Eyebrow>En medios</Eyebrow>
            <h2 className="font-serif text-4xl md:text-6xl leading-[1.08] text-tk-ink">
              ¿Cómo romper patrones y encontrar tu <span className="italic text-tk-gold">propósito de vida</span>?
            </h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="text-lg text-stone-600 leading-relaxed">
              Sandy conversa sobre los patrones que heredamos, cómo se corrigen y lo que cambia cuando decides transformarlos desde adentro.
            </p>
            <p className="mt-4 text-[11px] tracking-[0.25em] uppercase text-stone-400">Campestre Media · Cosas de Mujeres · Diciembre 2026</p>
          </Reveal>
        </div>
        <Reveal>
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-tk-ink shadow-[0_30px_80px_-30px_rgba(28,25,23,0.45)]">
            {play ? (
              <iframe
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
                title="Entrevista a Sandy Alvo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <button onClick={() => setPlay(true)} className="group absolute inset-0 w-full h-full" aria-label="Reproducir entrevista">
                <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-90 group-hover:scale-[1.02] transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-tk-ink/70 to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-tk-cream/95 flex items-center justify-center text-tk-gold shadow-xl group-hover:scale-110 transition-transform duration-500">
                    <Play size={30} className="ml-1" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute left-6 bottom-6 text-left text-white font-serif italic text-xl md:text-2xl">Entrevista con Sandy Alvo</span>
              </button>
            )}
          </div>
        </Reveal>
        <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="font-serif italic text-2xl text-tk-ink">¿Te resonó la entrevista? Da el siguiente paso.</p>
          <div className="flex items-center gap-6">
            <GoldButton href={AGENDA_ENTREVISTA}>Agenda tu sesión</GoldButton>
            <GhostLink href={`https://youtu.be/${VIDEO_ID}`} external>Ver en YouTube</GhostLink>
          </div>
        </div>
      </div>
    </section>
  );
};

/* Para agregar un curso: copia un bloque y cambia los datos. La imagen va en /public. */
const CURSOS = [
  {
    titulo: 'Janucá: Enciende tu luz',
    tipo: 'Clase especial',
    fecha: '4 de diciembre de 2026',
    detalle: 'Árbol genealógico, memoria y transmisión: ocho luces para honrar tu historia. 120 minutos.',
    img: '/curso-januca-2026.jpg',
    formato: 'landscape',
  },
  {
    titulo: 'Espiral de Intenciones 2026',
    tipo: 'Taller online',
    fecha: '19 de diciembre de 2025 y 23 de enero de 2026',
    detalle: 'Deja de forzar tu futuro y aprende a fluir con el universo.',
    img: '/curso-espiral-2025.jpg',
    formato: 'portrait',
  },
];

const Cursos: React.FC = () => (
  <section id="cursos" className="py-28 md:py-36 bg-tk-cream border-t border-stone-200">
    <div className="max-w-7xl mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-12 gap-10 mb-16 items-end">
        <Reveal className="lg:col-span-7">
          <Eyebrow>Historial de cursos</Eyebrow>
          <h2 className="font-serif text-4xl md:text-6xl leading-[1.08] text-tk-ink">
            Encuentros <span className="italic text-tk-gold">recientes</span>
          </h2>
        </Reveal>
        <Reveal delay={0.15} className="lg:col-span-5">
          <p className="text-lg text-stone-600 leading-relaxed">
            Clases y talleres que ya se realizaron. Si quieres enterarte de la próxima fecha antes que nadie, escríbenos.
          </p>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-2 gap-8 md:gap-10">
        {CURSOS.map((c, i) => (
          <Reveal key={c.titulo} delay={i * 0.1}>
            <article className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-stone-200 hover:border-tk-gold/60 transition-colors">
              <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                <img src={c.img} alt={c.titulo} className={`absolute inset-0 w-full h-full object-cover ${c.formato === 'portrait' ? 'object-[50%_40%]' : ''} group-hover:scale-[1.03] transition-transform duration-700`} />
                <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/90 text-[10px] font-semibold tracking-[0.2em] uppercase text-stone-600">Realizado</span>
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="text-[11px] font-semibold tracking-[0.25em] uppercase text-tk-gold mb-3">{c.tipo} · {c.fecha}</div>
                <h3 className="font-serif text-3xl text-tk-ink mb-3">{c.titulo}</h3>
                <p className="text-stone-600 leading-relaxed">{c.detalle}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-6 p-8 md:p-10 rounded-2xl border border-dashed border-tk-gold/50">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.25em] uppercase text-tk-gold mb-2">Próximo encuentro</div>
            <p className="font-serif text-2xl text-tk-ink">Fechas por anunciar</p>
          </div>
          <GhostLink href="mailto:info@tikunn.com?subject=Quiero%20recibir%20las%20pr%C3%B3ximas%20fechas">Avísame de la próxima fecha</GhostLink>
        </div>
      </Reveal>
    </div>
  </section>
);

const TESTIMONIOS = [
  { q: 'Tikunn cambió mi perspectiva completamente. Logré desbloquear patrones que llevaba años repitiendo y encontrar una paz que no conocía.', a: 'María González', r: 'Emprendedora' },
  { q: 'La claridad que obtuve en las sesiones es impresionante. Mi negocio fluye de una manera totalmente distinta desde que realineé mi energía.', a: 'Carlos Rodríguez', r: 'Director creativo' },
  { q: 'Una experiencia profunda y transformadora. Sandy tiene una capacidad única para ver lo que está oculto y guiarte hacia tu verdad.', a: 'Ana López', r: 'Arquitecta' },
  { q: 'Cada sesión me ayuda a ver con claridad lo que antes no podía reconocer. Salgo más en paz, más centrado y con un sentido renovado de dirección.', a: 'Javier Martínez', r: 'Consultor' },
];

const Testimonios: React.FC = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % TESTIMONIOS.length), 8000);
    return () => clearInterval(t);
  }, [i]);
  const t = TESTIMONIOS[i];
  return (
    <section className="py-28 md:py-36 bg-white">
      <div className="max-w-5xl mx-auto px-6 md:px-10 text-center">
        <Eyebrow center>Testimonios</Eyebrow>
        <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="min-h-[16rem] md:min-h-[14rem]">
          <p className="font-serif text-2xl md:text-4xl leading-snug text-tk-ink mb-10">“{t.q}”</p>
          <div className="text-sm font-semibold text-tk-ink">{t.a}</div>
          <div className="text-[11px] tracking-[0.25em] uppercase text-stone-400 mt-1">{t.r}</div>
        </motion.div>
        <div className="flex items-center justify-center gap-6 mt-10">
          <button onClick={() => setI((i - 1 + TESTIMONIOS.length) % TESTIMONIOS.length)} className="p-2 text-stone-400 hover:text-tk-gold" aria-label="Anterior"><ChevronLeft /></button>
          <div className="flex gap-2">
            {TESTIMONIOS.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Testimonio ${k + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? 'w-8 bg-tk-gold' : 'w-1.5 bg-stone-300'}`} />
            ))}
          </div>
          <button onClick={() => setI((i + 1) % TESTIMONIOS.length)} className="p-2 text-stone-400 hover:text-tk-gold" aria-label="Siguiente"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
};

const Cierre: React.FC = () => (
  <section id="agenda" className="relative py-28 md:py-40 bg-tk-cream overflow-hidden border-t border-stone-200">
    <PatternGlyph chaos={0} className="absolute -right-24 -bottom-24 w-[420px] h-[420px] text-tk-gold/15 pointer-events-none" />
    <div className="max-w-4xl mx-auto px-6 md:px-10 text-center relative">
      <Reveal>
        <Eyebrow center>Agenda</Eyebrow>
        <h2 className="font-serif text-5xl md:text-7xl leading-[1.05] text-tk-ink mb-8">
          Tu siguiente patrón <span className="italic text-tk-gold">empieza hoy</span>
        </h2>
        <p className="text-lg md:text-xl text-stone-600 leading-relaxed mb-12 max-w-2xl mx-auto">
          Reserva una sesión 1:1, en línea o presencial, para un proceso profundo de transformación personal.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <GoldButton href={CALENDLY}><Calendar size={16} /> Reservar ahora</GoldButton>
          <GhostLink href="mailto:info@tikunn.com">Escríbenos</GhostLink>
        </div>
      </Reveal>
    </div>
  </section>
);

const Footer: React.FC = () => (
  <footer className="bg-tk-ink text-stone-400 py-16">
    <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row items-center justify-between gap-8">
      <div className="flex items-center gap-4">
        <img src="/tikunn-simbolo.png" alt="" className="h-10 w-auto" />
        <span className="font-serif text-white text-xl tracking-[0.3em]">TIKUNN</span>
      </div>
      <p className="text-[11px] tracking-[0.25em] uppercase text-center">Sesiones · Seminarios · Experiencias cuánticas</p>
      <div className="text-center md:text-right">
        <a href="mailto:info@tikunn.com" className="text-tk-gold hover:text-white transition-colors text-sm">info@tikunn.com</a>
        <div className="text-xs mt-2 text-stone-500">© {new Date().getFullYear()} Tikunn</div>
      </div>
    </div>
    <p className="max-w-3xl mx-auto px-6 md:px-10 mt-12 pt-8 border-t border-stone-700 text-center text-sm leading-relaxed text-stone-400">
      Los servicios de Tikunn son de coaching y desarrollo personal. No son psicoterapia, atención médica ni tratamiento de salud mental, y no los sustituyen. Sandy Alvo no tiene licencia de profesional de la salud en Estados Unidos.
    </p>
  </footer>
);

const App: React.FC = () => (
  <div className="min-h-screen bg-tk-cream text-tk-ink selection:bg-tk-gold selection:text-white">
    <Nav />
    <Hero />
    <Marquee />
    <main>
      <Tikun />
      <Proceso />
      <Experiencias />
      <Sandy />
      <Medios />
      <Cursos />
      <Testimonios />
      <Cierre />
    </main>
    <Footer />
  </div>
);

export default App;
