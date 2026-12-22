'use client';

// The closing call to action shared by About, the offer pages and the Portfolio: a photo card inside the
// page gutters. With a mouse, the photo dims and a spotlight follows the pointer (--x/--y, read by
// .closing-cta-dim in globals.css). Keyboard focus puts the spotlight on the action. Touch, reduced
// motion and no scripting all get the same card at rest, so nothing depends on the effect.

import Image from 'next/image';

type Props = {
  id: string; // the heading's id, which labels the section
  title: string;
  image: string;
  position?: string; // object-position, to keep the photo's subject in frame
  credit?: string; // as printed in the photo's source
  children: React.ReactNode; // the action: one .button link
};

export default function ClosingCta({ id, title, image, position = '50% 50%', credit, children }: Props) {
  return <section className="px-[var(--pad-x)] py-[var(--section-y)]" aria-labelledby={id}>
    <div
      className="closing-cta-card relative isolate flex min-h-80 flex-col justify-end gap-8 overflow-hidden rounded-card bg-forest p-8 text-surface md:flex-row md:items-end md:justify-between md:p-12"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
      }}
    >
      <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover" style={{ objectPosition: position }} />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest/95 via-forest/60 to-forest/25" aria-hidden="true" />
      <div className="closing-cta-dim" aria-hidden="true" />
      <div>
        <h2 id={id} className="m-0 max-w-[15ch]">{title}</h2>
        {credit && <p className="mb-0 mt-6 text-xs text-on-dark-muted">{credit}</p>}
      </div>
      {children}
    </div>
  </section>;
}
