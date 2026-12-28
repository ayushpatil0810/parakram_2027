"use client";

import { useEffect } from "react";

export default function Showtime() {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (()=>void) | undefined;
    let generation = 0;
    function update() {
      const token = ++generation;
      dispose?.();
      dispose = undefined;
      if (preference.matches) return;
      import("./choreography").then(({start}) => {
        if (generation === token) dispose = start();
      });
    }
    preference.addEventListener("change",update);
    update();
    return () => {
      generation++;
      preference.removeEventListener("change",update);
      dispose?.();
    };
  }, []);
  return null;
}
