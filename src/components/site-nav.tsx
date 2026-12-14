"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { Wordmark } from "./logo";

export function SiteNav({ t }: { t: Dictionary["nav"] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? "border-b border-line bg-asphalt/90 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
        <a href="#inicio" aria-label={t.home} className="text-chalk">
          <Wordmark />
        </a>

        <nav aria-label={t.label} className="hidden lg:block">
          <ul className="flex items-center gap-6 text-small xl:gap-7">
            {t.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-fog transition-colors hover:text-chalk">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a href="#configurador" className="btn btn-primary hidden min-h-0 whitespace-nowrap py-2.5 text-small xl:inline-flex">
          {t.cta}
        </a>

        <button
          type="button"
          className="relative -mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? t.close : t.open}
          onClick={() => setOpen((v) => !v)}
        >
          <span
            className={`absolute h-0.5 w-6 bg-chalk transition-transform duration-300 ${
              open ? "rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`absolute h-0.5 w-6 bg-chalk transition-transform duration-300 ${
              open ? "-rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </div>

      <nav
        id="menu-movil"
        aria-label={t.label}
        hidden={!open}
        className="border-t border-line bg-asphalt lg:hidden"
      >
        <ul className="shell flex flex-col py-4">
          {t.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="type-wide block py-3 text-h3 font-semibold text-chalk"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="pt-4 pb-2">
            <a href="#configurador" onClick={() => setOpen(false)} className="btn btn-primary">
              {t.cta}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
