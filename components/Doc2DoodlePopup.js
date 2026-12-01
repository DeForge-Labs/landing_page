"use client";

import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Libre_Baskerville } from "next/font/google";
import { motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";

import { cn } from "@/lib/utils";

const DOC2DOODLE_URL = "https://doc2doodle.com";

// Short pause so the page paints before the popup comes in.
const OPEN_DELAY_MS = 600;

// Doc2Doodle's own palette, so the popup reads as their product.
const INK = "#293532";
const SQUIGGLE = "#3f63c4";
const PLAY = "#f0902f";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

const Corner = ({ className }) => (
  <span
    aria-hidden="true"
    className={cn(
      // The cream ring keeps the marker visible against the dark overlay.
      "absolute h-2 w-2 rotate-45 bg-black ring-1 ring-[#fcfbf7]",
      className,
    )}
  />
);

const Page = ({ x, y, rotate, fill }) => (
  <g transform={`rotate(${rotate} ${x + 20} ${y + 26})`}>
    <rect
      x={x}
      y={y}
      rx="3"
      width="40"
      height="52"
      fill={fill}
      stroke={INK}
      strokeWidth="1.5"
    />
    {[12, 21, 30].map((offset) => (
      <line
        key={offset}
        x1={x + 8}
        x2={x + 32}
        y1={y + offset}
        y2={y + offset}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    ))}
    <line
      x1={x + 8}
      x2={x + 22}
      y1={y + 39}
      y2={y + 39}
      stroke={INK}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </g>
);

// Pages on the left, a doodled line, a play button on the right: doc to video.
const DocToVideoDoodle = () => {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 400 110"
      aria-hidden="true"
      className="h-auto w-full"
      fill="none"
    >
      <motion.path
        d="M104 66 C 120 72, 136 68, 146 54 C 154 42, 148 28, 138 30 C 126 33, 130 56, 150 62 C 168 67, 174 46, 190 46 C 206 46, 208 68, 224 68 C 238 68, 242 52, 256 52 C 268 52, 272 60, 286 60 C 302 60, 318 56, 340 56"
        stroke={SQUIGGLE}
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduceMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, ease: "easeInOut", delay: 0.3 }}
      />

      <Page x={34} y={26} rotate={-10} fill="#ffffff" />
      <Page x={62} y={34} rotate={8} fill="#f9cf94" />

      <motion.g
        initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5, delay: 1.5 }}
      >
        <circle
          cx="358"
          cy="56"
          r="17"
          fill="#fffdf6"
          stroke={PLAY}
          strokeWidth="2"
        />
        <path d="M353 47.5 L367 56 L353 64.5 Z" fill={PLAY} />
      </motion.g>
    </svg>
  );
};

/**
 * Announcement for Doc2Doodle, shown once per full page load. It lives in the
 * root layout, so client-side navigation between pages does not bring it back.
 */
const Doc2DoodlePopup = () => {
  const contentRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), OPEN_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        {/* z-100 keeps it above the sticky navbar (z-99). */}
        <Dialog.Overlay className="fixed inset-0 z-100 grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          <Dialog.Content
            ref={contentRef}
            onOpenAutoFocus={(event) => {
              // Focus the card itself rather than ringing a button on load, and
              // without scrolling its top out of view on short screens.
              event.preventDefault();
              contentRef.current?.focus({ preventScroll: true });
            }}
            className="relative w-full max-w-md border border-dashed border-black/60 bg-[#fcfbf7] text-[#293532] shadow-2xl outline-none duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            <Corner className="-left-[4.5px] -top-1" />
            <Corner className="-right-[4.5px] -top-1" />
            <Corner className="-bottom-1 -left-[4.5px]" />
            <Corner className="-bottom-1 -right-[4.5px]" />

            <div className="flex items-center justify-between border-b border-dashed border-black/30 py-2 pl-4 pr-2">
              <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest">
                <Image
                  alt=""
                  width={14}
                  height={14}
                  src="/logo/logo-black.svg"
                />
                New from Team Deforge
              </p>

              <Dialog.Close
                aria-label="Close"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm text-[#293532]/70 transition-colors hover:bg-black/5 hover:text-[#293532] focus-visible:outline-2 focus-visible:outline-[#293532]"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="border-b border-dashed border-black/30 bg-[radial-gradient(#29353226_1px,transparent_1px)] bg-[size:14px_14px] px-6 py-3">
              <DocToVideoDoodle />
            </div>

            <div className="flex flex-col gap-3 p-6">
              <Dialog.Title
                className={cn(
                  libreBaskerville.className,
                  "text-3xl tracking-tight",
                )}
              >
                Meet Doc2Doodle
              </Dialog.Title>

              <Dialog.Description className="text-sm leading-relaxed text-[#293532]/80">
                Turn any document into an AI explainer video in minutes. Drop
                in a PDF, a Notion page or a script, and Doc2Doodle storyboards
                and narrates it for you.
              </Dialog.Description>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  target="_blank"
                  rel="noopener"
                  href={DOC2DOODLE_URL}
                  onClick={() => setOpen(false)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[5px] border border-[#293532] bg-[#f7ef96] px-4 py-2.5 text-xs font-medium uppercase tracking-wider transition-[background-color,transform] hover:bg-[#f2e670] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293532]"
                >
                  Visit Doc2Doodle
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <Dialog.Close className="inline-flex cursor-pointer items-center justify-center rounded-[5px] border border-[#293532]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-wider transition-[background-color,transform] hover:bg-black/5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293532]">
                  Maybe later
                </Dialog.Close>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Doc2DoodlePopup;
