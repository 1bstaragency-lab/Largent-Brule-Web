import Image from "next/image";

export default function LookbookPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6]">

      {/* Header */}
      <div className="px-8 pt-16 pb-12 text-center">
        <p className="text-[8px] text-neutral-400 uppercase tracking-[0.8em] font-light mb-4">
          S/S 26
        </p>
        <h1 className="text-[11px] uppercase tracking-[0.6em] font-medium text-black">
          Lookbook
        </h1>
      </div>

      {/* Image stack */}
      <div className="flex flex-col gap-1">

        {/* Look 01 — Wide */}
        <div className="relative w-full aspect-[1920/823]">
          <Image
            src="/lookbook/ss26-look-01.png"
            alt="L'Argent Brûlé S/S 26 — Look 01"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
        </div>

        {/* Looks 02–04 — Portrait row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
          {[
            { src: "/lookbook/ss26-look-02.png", alt: "L'Argent Brûlé S/S 26 — Look 02" },
            { src: "/lookbook/ss26-look-03.png", alt: "L'Argent Brûlé S/S 26 — Look 03" },
            { src: "/lookbook/ss26-look-04.png", alt: "L'Argent Brûlé S/S 26 — Look 04" },
          ].map((look) => (
            <div key={look.src} className="relative w-full aspect-[4/5]">
              <Image
                src={look.src}
                alt={look.alt}
                fill
                className="object-cover object-center"
                sizes="(min-width: 768px) 33vw, 100vw"
              />
            </div>
          ))}
        </div>

        {/* Look 05 — Wide */}
        <div className="relative w-full aspect-[1920/823]">
          <Image
            src="/lookbook/ss26-look-05.png"
            alt="L'Argent Brûlé S/S 26 — Look 05"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>

        {/* Look 06 — Wide */}
        <div className="relative w-full aspect-[1920/823]">
          <Image
            src="/lookbook/ss26-look-06.png"
            alt="L'Argent Brûlé S/S 26 — Look 06"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>

      </div>

      {/* Footer */}
      <div className="py-16 text-center">
        <span className="text-[8px] text-neutral-300 uppercase tracking-[0.6em]">
          L&apos;Argent Brûlé
        </span>
      </div>

    </div>
  );
}
