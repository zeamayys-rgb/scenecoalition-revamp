'use client';

import Image from 'next/image';
import { useRef } from 'react';

const committee = [
  { name: 'Allison Lewin', role: 'Director, APAC Climate Partnerships', organisation: 'The Nature Conservancy (TNC)', image: '/images/steering-committee/allison.webp' },
  { name: 'Jeffrey Silverman', role: 'Senior Director, Carbon Development, APAC Region', organisation: 'Conservation International (CI) Asia Pacific', image: '/images/steering-committee/jeffrey.webp' },
  { name: 'Colin Moore', role: 'Regional Carbon Advisor for Southeast Asia', organisation: 'Wildlife Conservation Society (WCS)', image: '/images/steering-committee/colin.webp' },
  { name: 'Nirarta Samadhi', role: 'Country Director', organisation: 'World Resources Institute (WRI) Indonesia', image: '/images/steering-committee/nirarta.webp' },
  { name: 'Regan Pairojmahakij', role: 'Climate Change Programme Lead', organisation: 'RECOFTC', image: '/images/steering-committee/regan.webp' },
  { name: 'Sonja Luz', role: 'Chief Executive Officer', organisation: 'Mandai Nature', image: '/images/steering-committee/sonja.webp' },
  { name: 'Tran Quynh Chi', role: 'Regional Director, Asia Landscape', organisation: 'IDH, the Sustainable Trade Initiative', image: '/images/steering-committee/tran.webp' },
  { name: 'Vinayagan Dharmarajah', role: 'Regional Director, Asia', organisation: 'BirdLife International', image: '/images/steering-committee/vinayagan.webp' },
  { name: 'Vivek Kumar', role: 'Chief Executive Officer', organisation: 'World Wide Fund for Nature (WWF) Singapore', image: '/images/steering-committee/vivek.webp' },
] as const;

export default function SteeringCommitteeModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // showModal() otherwise lands focus on the scrolling shell div, so a keyboard
  // user starts on nothing and has to tab blind to find the way out.
  const open = () => {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };

  return <>
    <button className="button button-primary" type="button" ref={openerRef} onClick={open}>
      Meet the Steering Committee
    </button>
    <dialog className="committee-dialog" ref={dialogRef} aria-labelledby="committee-title" onClose={() => openerRef.current?.focus()} onCancel={() => dialogRef.current?.close()} onKeyDown={(event) => {
      if (event.key === 'Escape') dialogRef.current?.close();
    }} onClick={(event) => {
      if (event.target === event.currentTarget) dialogRef.current?.close();
    }}>
      <div className="committee-dialog-shell" data-lenis-prevent>
        <header className="committee-dialog-header">
          <div><h2 id="committee-title">Steering Committee</h2><p>Nine leaders from the member organisations guide coalition decisions and shared priorities.</p></div>
          <button className="committee-close" type="button" ref={closeRef} onClick={() => dialogRef.current?.close()} aria-label="Close Steering Committee">×</button>
        </header>
        <div className="committee-grid">
          {committee.map(member => <article key={member.name}>
            <div className="committee-portrait"><Image src={member.image} alt={`${member.name}, ${member.organisation}`} fill sizes="124px" /></div>
            <div className="committee-profile"><h3>{member.name}</h3><p>{member.role}</p><strong>{member.organisation}</strong></div>
          </article>)}
        </div>
      </div>
    </dialog>
  </>;
}
