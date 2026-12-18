import React, { useEffect, useRef, useState } from "react";

import jaber from "../../assets/githubImage.jpg";
import qrGithub from "../../assets/qr-github.svg";

import { FiAward, FiCheckCircle, FiMove } from "react-icons/fi";
import Container from "../common/Container";
import Images from "../common/Images";
import Button from "../common/Button";
import Reveal from "../common/Reveal";

const barcodeBars = [
  2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4, 1, 3, 1, 2,
];

const idFacts = [
  { label: "Exp", value: "1+ Yr" },
  { label: "Projects", value: "15+" },
  { label: "Base", value: "BD" },
];

const easeOutBack = (t) => {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Builds the two lanyard strands from the fixed pin (100, 8) to the
// moving clip point (100 + dx, 140 + dy). The pin never moves; only the
// loop stretches/narrows as the card is pulled.
const strapPath = (side, dx, dy) => {
  const sign = side === "left" ? -1 : 1;
  const bottomX = 100 + dx;
  const bottomY = Math.max(28, 140 + dy);
  const stretch = Math.hypot(dx, dy);
  const spread = Math.max(22, 82 - stretch * 0.22);
  const lean = dx * 0.4;

  const elbowX = 100 + sign * spread + lean;
  const c1x = 100 + sign * spread * 0.9 + lean * 0.5;
  const c1y = 8 + (bottomY - 8) * 0.18;
  const elbowY = 8 + (bottomY - 8) * 0.45;
  const c3y = 8 + (bottomY - 8) * 0.72;
  const c2x = bottomX + sign * 16;
  const c2y = bottomY - (bottomY - 8) * 0.15;
  const endX = bottomX + sign * 10;

  return `M 100 8 C ${c1x} 8, ${elbowX} ${c1y}, ${elbowX} ${elbowY} C ${elbowX} ${c3y}, ${c2x} ${c2y}, ${endX} ${bottomY}`;
};

const Aboutme = () => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [motion, setMotion] = useState({ dx: 0, dy: 0, scale: 1 });
  const [dragging, setDragging] = useState(false);
  const [returning, setReturning] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const dragStart = useRef(null);
  const didDrag = useRef(false);
  const motionRef = useRef(motion);
  const rafRef = useRef(null);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const updateMotion = (updater) => {
    const next =
      typeof updater === "function" ? updater(motionRef.current) : updater;
    motionRef.current = next;
    setMotion(next);
  };

  const animateScale = (to, duration) => {
    if (prefersReducedMotion()) {
      updateMotion((m) => ({ ...m, scale: to }));
      return;
    }
    cancelAnimationFrame(rafRef.current);
    const startTime = performance.now();
    const from = motionRef.current.scale;
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      updateMotion((m) => ({ ...m, scale: from + (to - from) * eased }));
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const animateReturn = () => {
    if (prefersReducedMotion()) {
      updateMotion({ dx: 0, dy: 0, scale: 1 });
      return;
    }
    cancelAnimationFrame(rafRef.current);
    const from = { ...motionRef.current };
    const startTime = performance.now();
    const duration = 620;
    setReturning(true);
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = easeOutBack(t);
      updateMotion({
        dx: from.dx * (1 - eased),
        dy: from.dy * (1 - eased),
        scale: from.scale + (1 - from.scale) * eased,
      });
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        updateMotion({ dx: 0, dy: 0, scale: 1 });
        setReturning(false);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    cancelAnimationFrame(rafRef.current);
    setReturning(false);
    setInteracted(true);
    didDrag.current = false;
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      baseDx: motionRef.current.dx,
      baseDy: motionRef.current.dy,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setTilt({ x: 0, y: 0 });
    setDragging(true);
    animateScale(1.08, 180);
  };

  const handlePointerMove = (e) => {
    if (dragStart.current) {
      if (e.pointerId !== dragStart.current.id) return;
      const dx = dragStart.current.baseDx + (e.clientX - dragStart.current.x);
      const dy = dragStart.current.baseDy + (e.clientY - dragStart.current.y);
      if (Math.hypot(dx, dy) > 4) didDrag.current = true;
      updateMotion((m) => ({ ...m, dx, dy }));
      return;
    }
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -(py * 7), y: px * 9 });
  };

  const endDrag = (e) => {
    if (!dragStart.current) return;
    const { id } = dragStart.current;
    if (e && e.pointerId !== id) return;
    if (e?.currentTarget?.hasPointerCapture?.(id)) {
      e.currentTarget.releasePointerCapture(id);
    }
    dragStart.current = null;
    setDragging(false);
    setTilt({ x: 0, y: 0 });
    animateReturn();
    setTimeout(() => {
      didDrag.current = false;
    }, 0);
  };

  const handleClickCapture = (e) => {
    if (didDrag.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const resetTilt = () => {
    if (!dragStart.current) setTilt({ x: 0, y: 0 });
  };

  const leftStrap = strapPath("left", motion.dx, motion.dy);
  const rightStrap = strapPath("right", motion.dx, motion.dy);
  const isBusy = dragging || returning;

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white dark:bg-[#0F172B]"
    >
      <div className="py-20 lg:py-32 w-full overflow-hidden border-t border-slate-200 dark:border-slate-800/50 relative z-10">
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[400px] h-[400px] bg-[#FE9A00]/5 blur-[120px] rounded-full pointer-events-none"></div>

        <Container className="w-full max-w-[360px] md:max-w-[720px] lg:max-w-[1140px] mx-auto px-4">
          <div className="lg:flex lg:justify-between items-center lg:gap-x-16">
            <div className="left lg:w-[42%] flex flex-col items-center relative mb-16 lg:mb-0">
              {/* Ambient glows */}
              <div className="absolute top-24 left-1/2 -translate-x-1/2 h-[560px] w-[360px] rounded-full bg-gradient-to-b from-[#FE9A00]/25 via-[#FE9A00]/8 to-transparent blur-[90px] pointer-events-none"></div>
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 h-20 w-56 rounded-full bg-slate-900/10 blur-2xl pointer-events-none dark:bg-black/40"></div>

              <Reveal className="relative flex flex-col items-center">
                <div
                  className={`id-hang relative flex flex-col items-center ${
                    isBusy ? "[animation-play-state:paused]" : ""
                  }`}
                >
                  {/* Lanyard strap */}
                <div className="relative w-[200px] h-[140px]">
                  <svg
                    className="w-full h-full overflow-visible"
                    viewBox="0 0 200 140"
                    fill="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="lanyardGrad"
                        x1="100"
                        y1="8"
                        x2="100"
                        y2={140 + Math.max(0, motion.dy)}
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#FFC04D" />
                        <stop offset="45%" stopColor="#FE9A00" />
                        <stop offset="100%" stopColor="#C2710A" />
                      </linearGradient>
                      <linearGradient
                        id="lanyardEdge"
                        x1="100"
                        y1="8"
                        x2="100"
                        y2={140 + Math.max(0, motion.dy)}
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#D97706" />
                        <stop offset="100%" stopColor="#8F4E06" />
                      </linearGradient>
                    </defs>

                    {/* Soft shadow */}
                    <g transform="translate(0 4)" opacity="0.14">
                      <path
                        d={leftStrap}
                        stroke="#0F172B"
                        strokeWidth="15"
                        strokeLinecap="round"
                      />
                      <path
                        d={rightStrap}
                        stroke="#0F172B"
                        strokeWidth="15"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Outer edge */}
                    <path
                      d={leftStrap}
                      stroke="url(#lanyardEdge)"
                      strokeWidth="15"
                      strokeLinecap="round"
                    />
                    <path
                      d={rightStrap}
                      stroke="url(#lanyardEdge)"
                      strokeWidth="15"
                      strokeLinecap="round"
                    />

                    {/* Fill */}
                    <path
                      d={leftStrap}
                      stroke="url(#lanyardGrad)"
                      strokeWidth="11"
                      strokeLinecap="round"
                    />
                    <path
                      d={rightStrap}
                      stroke="url(#lanyardGrad)"
                      strokeWidth="11"
                      strokeLinecap="round"
                    />

                    {/* Woven texture */}
                    <path
                      d={leftStrap}
                      stroke="#FFE2B0"
                      strokeOpacity="0.6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="3 5"
                    />
                    <path
                      d={rightStrap}
                      stroke="#FFE2B0"
                      strokeOpacity="0.6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="3 5"
                    />
                  </svg>

                  {/* Pin / hook holding the lanyard */}
                  <span className="absolute left-1/2 top-2 z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-white via-slate-100 to-slate-300 shadow-[0_3px_8px_rgba(15,23,42,0.3),inset_0_1px_1px_rgba(255,255,255,0.9)] ring-1 ring-slate-300/80 dark:from-slate-500 dark:via-slate-700 dark:to-slate-900 dark:ring-slate-600">
                    <span className="h-2 w-2 rounded-full bg-slate-300 shadow-[inset_0_1px_2px_rgba(15,23,42,0.45)] dark:bg-slate-600" />
                  </span>
                </div>

                {/* Metal clip */}
                <div
                  className="relative z-10 -mt-1.5 flex flex-col items-center will-change-transform"
                  style={{
                    transform: `translate3d(${motion.dx}px, ${motion.dy}px, 0)`,
                  }}
                >
                  <span className="h-2.5 w-5 rounded-t-full border-2 border-b-0 border-slate-400 dark:border-slate-500" />
                  <span className="relative h-4 w-9 overflow-hidden rounded-[5px] border border-slate-400/80 bg-gradient-to-b from-slate-200 via-white to-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.4),inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-slate-500/80 dark:from-slate-500 dark:via-slate-300 dark:to-slate-600">
                    <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-slate-400/60 dark:bg-slate-600/60" />
                  </span>
                </div>

                {/* ID Card */}
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onPointerLeave={resetTilt}
                  onClickCapture={handleClickCapture}
                  onDragStart={(e) => e.preventDefault()}
                  style={{
                    transform: `perspective(1000px) translate3d(${motion.dx}px, ${motion.dy}px, 0) scale(${motion.scale}) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  }}
                  className={`relative -mt-4 w-[280px] origin-top select-none rounded-[24px] bg-gradient-to-b from-white via-slate-100 to-slate-300 p-[1.5px] will-change-transform sm:w-[300px] dark:from-slate-500/70 dark:via-slate-700/60 dark:to-slate-900/80 ${
                    dragging
                      ? "z-30 cursor-grabbing shadow-[0_50px_100px_-20px_rgba(15,23,42,0.6),0_18px_35px_-18px_rgba(254,154,0,0.35)]"
                      : `z-0 cursor-grab shadow-[0_35px_70px_-25px_rgba(15,23,42,0.5),0_10px_20px_-12px_rgba(15,23,42,0.25)] ${
                          returning ? "" : "transition-transform duration-200 ease-out"
                        }`
                  }`}
                >
                  <div className="relative overflow-hidden rounded-[22.5px] bg-white ring-1 ring-black/[0.04] dark:bg-[#111A2E] dark:ring-white/[0.06]">
                    {/* Guilloche security pattern */}
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-70 dark:opacity-50"
                      aria-hidden="true"
                    >
                      <defs>
                        <pattern
                          id="idGuilloche"
                          width="36"
                          height="36"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(-28)"
                        >
                          <path
                            d="M0 18 Q 9 4 18 18 T 36 18"
                            fill="none"
                            stroke="#FE9A00"
                            strokeOpacity="0.12"
                            strokeWidth="1"
                          />
                          <path
                            d="M0 18 Q 9 32 18 18 T 36 18"
                            fill="none"
                            stroke="#FE9A00"
                            strokeOpacity="0.07"
                            strokeWidth="1"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#idGuilloche)" />
                    </svg>

                    {/* Hover sheen */}
                    <span className="id-sheen pointer-events-none absolute inset-0 z-20" />

                    <div className="relative z-10">
                      {/* Slot hole */}
                      <div className="flex justify-center pt-3.5">
                        <div className="relative h-[9px] w-[52px] rounded-full bg-slate-200 shadow-[inset_0_2px_3px_rgba(15,23,42,0.3)] ring-1 ring-slate-300/70 dark:bg-slate-800 dark:ring-slate-700">
                          <span className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 rounded-full bg-white/70 dark:bg-white/10" />
                        </div>
                      </div>

                      {/* Brand band */}
                      <div className="relative mt-3.5 overflow-hidden bg-gradient-to-r from-[#FE9A00] via-[#FFA51F] to-[#E08600] px-4 py-2.5">
                        <div
                          className="pointer-events-none absolute inset-0 opacity-[0.14]"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(135deg, #fff 0 6px, transparent 6px 12px)",
                          }}
                        />
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/40" />
                        <div className="relative flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-white text-[10px] font-black leading-none text-[#D97706] shadow-sm">
                              J
                            </span>
                            <span className="flex flex-col leading-none">
                              <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-white">
                                Portfolio ID
                              </span>
                              <span className="mt-1 text-[6.5px] font-semibold uppercase tracking-[0.22em] text-white/75">
                                Verified Developer
                              </span>
                            </span>
                          </div>
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[8px] font-bold tracking-[0.14em] text-white ring-1 ring-white/30">
                            DEV-001
                          </span>
                        </div>
                      </div>

                      {/* Photo */}
                      <div className="px-4 pt-3.5">
                        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.45)] dark:border-slate-700 dark:bg-slate-800">
                          <div className="aspect-[1/1.02] w-full overflow-hidden">
                            <Images
                              imgSrc={jaber}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>

                          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/20" />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/30 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-white/95 ring-1 ring-white/20 backdrop-blur-sm">
                            <span className="h-1 w-1 rounded-full bg-[#FFB733]" />
                            Frontend Developer
                          </span>

                          <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-[#FE9A00] text-white shadow-[0_4px_12px_rgba(254,154,0,0.55)]">
                            <FiCheckCircle className="h-3.5 w-3.5" />
                          </span>

                          {/* Hologram seal */}
                          <span className="id-holo absolute bottom-2.5 right-2.5 h-7 w-7 rounded-full ring-1 ring-white/50" />
                        </div>
                      </div>

                      {/* Name */}
                      <div className="px-4 pt-4 text-center">
                        <h4 className="font-Poppins text-[15.5px] font-extrabold uppercase tracking-[0.05em] text-slate-900 dark:text-white">
                          Md Jaber Hossain
                        </h4>
                        <div className="mt-2 flex items-center justify-center gap-2">
                          <span className="h-px w-5 bg-gradient-to-r from-transparent to-[#FE9A00]/50" />
                          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FE9A00]/25 bg-[#FE9A00]/10 px-2.5 py-[3px] text-[9px] font-bold uppercase tracking-[0.16em] text-[#D97706] dark:text-[#FFB733]">
                            <span className="h-1 w-1 rounded-full bg-current" />
                            React.js · Next.js
                          </p>
                          <span className="h-px w-5 bg-gradient-to-l from-transparent to-[#FE9A00]/50" />
                        </div>
                      </div>

                      {/* Facts */}
                      <div className="mx-4 mt-3.5 grid grid-cols-3 rounded-xl border border-slate-200/80 bg-slate-50/80 py-2.5 dark:border-slate-700/60 dark:bg-white/[0.03]">
                        {idFacts.map((fact) => (
                          <div
                            key={fact.label}
                            className="border-l border-dashed border-slate-300/70 px-1.5 text-center first:border-l-0 dark:border-slate-600/60"
                          >
                            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                              {fact.label}
                            </p>
                            <p className="mt-0.5 font-Poppins text-[11.5px] font-extrabold text-slate-800 dark:text-slate-100">
                              {fact.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* QR + Barcode */}
                      <div className="mt-3.5 flex items-center gap-3.5 px-4">
                        <a
                          href="https://github.com/mdjaberdev"
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Scan to visit Md Jaber Hossain's GitHub profile"
                          className="group/qr relative shrink-0"
                        >
                          <span className="block rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_4px_10px_-4px_rgba(15,23,42,0.25)] transition-all duration-200 group-hover/qr:-translate-y-0.5 group-hover/qr:border-[#FE9A00]/50 group-hover/qr:shadow-[0_8px_16px_-6px_rgba(254,154,0,0.45)] dark:border-slate-700">
                            <img
                              src={qrGithub}
                              alt="QR code linking to GitHub profile"
                              draggable={false}
                              className="h-[56px] w-[56px] rounded-md"
                            />
                          </span>
                          <span className="mt-1.5 block text-center text-[7px] font-bold uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                            Scan me
                          </span>
                        </a>

                        <div className="min-w-0 flex-1 pb-3">
                          <div className="flex h-8 items-stretch justify-center gap-[2px] rounded-md bg-slate-50/70 px-2 py-1 dark:bg-white/[0.02]">
                            {barcodeBars.map((width, i) => (
                              <span
                                key={i}
                                style={{ width: `${width}px` }}
                                className="rounded-[1px] bg-slate-800/85 dark:bg-slate-300/85"
                              />
                            ))}
                          </div>
                          <p className="mt-1.5 text-center text-[7px] font-semibold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">
                            Jaber · Portfolio
                          </p>
                        </div>
                      </div>

                      {/* Bottom strip */}
                      <div className="relative mt-4 overflow-hidden bg-[#0F172B] px-4 py-2 dark:bg-[#FE9A00]">
                        <div
                          className="pointer-events-none absolute inset-0 opacity-[0.08]"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(135deg, #fff 0 5px, transparent 5px 10px)",
                          }}
                        />
                        <div className="relative flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[7px] font-bold uppercase tracking-[0.24em] text-white/85 dark:text-[#0F172B]/85">
                            <span className="h-1 w-1 rounded-full bg-[#FFB733] dark:bg-[#0F172B]" />
                            Portfolio · Verified
                          </span>
                          <span className="text-[7px] font-bold uppercase tracking-[0.24em] text-[#FFB733] dark:text-[#0F172B]">
                            Est. 2024
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                </div>
              </Reveal>

              {/* Drag hint */}
              <Reveal delay={140}>
                <p
                  aria-hidden={interacted}
                  className={`pointer-events-none mt-7 flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 shadow-sm backdrop-blur-sm transition-all duration-500 dark:border-slate-700/70 dark:bg-slate-800/60 dark:text-slate-400 ${
                    interacted ? "translate-y-1 opacity-0" : "opacity-100"
                  }`}
                >
                  <FiMove className="h-3.5 w-3.5 text-[#FE9A00]" />
                  Drag card to pull the lanyard
                </p>
              </Reveal>
            </div>

            <div className="right lg:w-[53%] text-center lg:text-left">
              <Reveal>
                <span className="inline-flex items-center gap-2 text-[#FE9A00] text-sm font-bold tracking-wider uppercase mb-2">
                  <span className="h-[2px] w-6 rounded-full bg-[#FE9A00]" />
                  About Me
                </span>
              </Reveal>

              <Reveal delay={80}>
                <h3 className="font-extrabold font-Poppins text-[36px] lg:text-[46px] text-slate-900 dark:text-white leading-tight tracking-tight">
                  Md Jaber Hossain
                </h3>
              </Reveal>

              <Reveal delay={140}>
                <p className="text-slate-600 dark:text-slate-400 font-semibold text-[15px] lg:text-[17px] mt-2.5 flex items-center justify-center lg:justify-start gap-2 tracking-wide">
                  Frontend Developer (React.js & Next.js)
                </p>
              </Reveal>

              <Reveal delay={200}>
                <p className="text-slate-600 dark:text-[#b0c1d8] text-[15px] lg:text-[16px] py-6 leading-relaxed max-w-[620px] mx-auto lg:mx-0">
                  I specialize in building rich, interactive web applications
                  using{" "}
                  <span className="text-slate-900 dark:text-white font-medium hover:text-[#FE9A00] transition-colors duration-200">
                    React.js
                  </span>{" "}
                  and{" "}
                  <span className="text-slate-900 dark:text-white font-medium hover:text-[#FE9A00] transition-colors duration-200">
                    Next.js
                  </span>
                  . With over a year of experience, I focus on transforming
                  complex design concepts into clean, semantic, and highly
                  optimized code, ensuring an exceptional User Experience (UX).
                </p>
              </Reveal>

              <Reveal delay={260}>
                <div className="grid grid-cols-2 gap-4 max-w-[450px] mx-auto lg:mx-0 mb-8 text-left">
                  <div className="group flex items-center gap-3.5 p-4 bg-slate-100 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/80 rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FE9A00]/30 hover:shadow-[0_10px_25px_-15px_rgba(254,154,0,0.4)] dark:hover:border-[#FE9A00]/30">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FE9A00]/10 text-[#FE9A00] text-xl transition-colors duration-300 group-hover:bg-[#FE9A00] group-hover:text-white">
                      <FiAward />
                    </div>
                    <div>
                      <span className="text-slate-900 dark:text-white font-bold text-lg block leading-tight">
                        1+ Year
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Experience
                      </span>
                    </div>
                  </div>

                  <div className="group flex items-center gap-3.5 p-4 bg-slate-100 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/80 rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FE9A00]/30 hover:shadow-[0_10px_25px_-15px_rgba(254,154,0,0.4)] dark:hover:border-[#FE9A00]/30">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FE9A00]/10 text-[#FE9A00] text-xl transition-colors duration-300 group-hover:bg-[#FE9A00] group-hover:text-white">
                      <FiCheckCircle />
                    </div>
                    <div>
                      <span className="text-slate-900 dark:text-white font-bold text-lg block leading-tight">
                        15+
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Projects Done
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={320}>
                <div className="flex justify-center lg:justify-start">
                  <a
                    href="/resumeJaber.pdf"
                    download="resumeJaber.pdf"
                    className="inline-block"
                  >
                    <Button btnText={"Download Resume"} />
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
};

export default Aboutme;
