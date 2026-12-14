"use client";

import { useSyncExternalStore } from "react";
import { MOTION_OK } from "./gsap";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOTION_OK);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** true si el sistema no pide reducir el movimiento. En el servidor, false: se pinta el estado quieto. */
export function useMotionOk() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(MOTION_OK).matches, () => false);
}
