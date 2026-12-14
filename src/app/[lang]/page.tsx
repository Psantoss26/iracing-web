import { notFound } from "next/navigation";
import { Hero } from "@/components/hero/hero";
import { Closing } from "@/components/sections/closing";
import { Coaching } from "@/components/sections/coaching";
import { Configurator } from "@/components/sections/configurator";
import { DataPreview } from "@/components/sections/data";
import { Guide } from "@/components/sections/guide";
import { HeadingReveal } from "@/components/sections/heading-reveal";
import { Overlays } from "@/components/sections/overlays";
import { Setups } from "@/components/sections/setups";
import { SiteNav } from "@/components/site-nav";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <a
        href="#contenido"
        className="fixed top-3 left-3 z-[60] -translate-y-20 bg-sector px-4 py-2 font-semibold text-asphalt focus:translate-y-0"
      >
        {dict.skipLink}
      </a>
      <SiteNav t={dict.nav} />
      <main id="contenido">
        <Hero t={dict.hero} locale={lang} />
        <Setups t={dict.setups} locale={lang} />
        <Configurator t={dict.configurator} />
        <Guide t={dict.guide} />
        <Overlays t={dict.overlays} locale={lang} />
        <Coaching t={dict.coaching} locale={lang} />
        <DataPreview t={dict.data} locale={lang} />
      </main>
      <Closing t={dict.closing} footer={dict.footer} nav={dict.nav} />
      <HeadingReveal />
    </>
  );
}
