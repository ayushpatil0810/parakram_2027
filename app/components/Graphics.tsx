import { useId } from "react";

export function Arrow({ angle = 0 }: { angle?: number }) {
  return <svg aria-hidden="true" style={{ transform: "rotate("+angle+"deg)" }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M2 12h19M12 3l9 9-9 9"/></svg>;
}

export function Crest() {
  return <svg aria-hidden="true" viewBox="0 0 82 54" width="75" fill="currentColor">
    <path d="M2 3h64c16 0 15 11 8 22C68 35 62 38 51 38H38l6-11h8c6 0 10-5 10-10q0-2-5-2H20L2 3Zm21 16h25L27 52H10l15-24L9 19Z"/>
  </svg>;
}

export function Spark() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" width="28" fill="none" stroke="currentColor" strokeWidth="6">
    <path d="M20 0v40M0 20h40M6 6l28 28M6 34L34 6"/>
  </svg>;
}

// Drawn to a common 200-unit cap height so the lettering can stretch with the poster.
export function Masthead() {
  const a = "M0 200 22 0H103L125 200H74L71 164H53L50 200ZM55 129H69L63 38H61Z";
  const r = "M0 0H69Q114 0 114 42V69Q114 94 90 100Q114 106 114 132V200H64V126Q64 116 52 116H50V200H0ZM50 36V82H54Q65 82 65 70V47Q65 36 54 36Z";
  return <svg className="word" viewBox="0 0 997 200" preserveAspectRatio="none" fill="currentColor" fillRule="evenodd" aria-hidden="true">
    <path d="M0 0H70Q114 0 114 44V86Q114 128 70 128H50V200H0ZM50 36V92H54Q65 92 65 80V48Q65 36 54 36Z"/>
    <path transform="translate(103)" d={a}/>
    <path transform="translate(232)" d={r}/>
    <path transform="translate(350)" d={a}/>
    <path transform="translate(479)" d="M0 0H49V80L72 0H123L90 94L123 200H71L49 109V200H0Z"/>
    <path transform="translate(605)" d={r}/>
    <path transform="translate(723)" d={a}/>
    <path transform="translate(852)" d="M0 0H63L72 86H74L83 0H145V200H102V82H100L86 200H58L45 82H43V200H0Z"/>
  </svg>;
}

export function Year() {
  const two = useId();
  return <svg className="year" aria-hidden="true" viewBox="0 0 314 156" fill="currentColor">
    <defs><path id={two} d="M6 41Q19 12 56 4Q86-1 80 26Q76 44 33 82Q67 71 83 76L77 80L79 82Q38 92 12 105L4 99L6 94L2 93Q62 36 62 21Q34 26 16 48Z"/></defs>
    <g transform="skewX(-7) translate(13 8)">
      <use href={"#"+two}/>
      <path fillRule="evenodd" d="M127 3Q155-1 150 33Q143 83 107 101Q72 116 77 73Q80 33 113 11L124 12ZM132 18Q112 27 99 62Q84 106 111 76Q132 46 132 18"/>
      <use href={"#"+two} x="143" y="1"/>
      <path d="M219 16Q254 6 297 8L302 17L298 20L300 22Q259 65 242 107L231 104L232 100L226 99Q238 63 271 25L221 33L223 29L216 32Z"/>
    </g>
    <path d="M2 134Q137 99 299 116L280 119L309 123Q134 119 7 147L20 141L1 143ZM90 147Q183 126 264 133Q167 136 85 153Z"/>
  </svg>;
}

export function Cross({ close = false }: {close?: boolean}) {
  return <svg aria-hidden="true" className={close ? "close-mark" : "expand-mark"} width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
    <path d="M2 12h20"/>
    <path d="M12 2v20"/>
  </svg>;
}
