import type { Metadata } from 'next';
import Image from 'next/image';
import { ApprovalSlot, Shell } from '../components';
export const metadata:Metadata={title:'Get involved | SCeNe Coalition',description:'Talk to SCeNe Coalition about a nature-based project, funding the regional pipeline, policy collaboration or coalition support.'};
export default function Contact(){return <Shell><main>
  <section className="page-hero contact-hero"><Image src="/images/overview-bg.jpg" alt="Southeast Asian landscape from SCeNe project assets" fill sizes="100vw" priority />
    <div className="contact-hero-inner">
      <div><h1>Start the conversation.</h1><p>Tell us about the place, project or question you are working on. The coalition will connect you with the right offer and member organisations.</p><p>This form is not open yet. Until it is, write to <a href="mailto:info@scenecoalition.org">info@scenecoalition.org</a>.</p></div>
      <div className="contact-panel focus-ink"><form><label>Name<input type="text" placeholder="Your name" /></label><label>Organisation<input type="text" placeholder="Organisation or community" /></label><label>Email<input type="email" placeholder="name@organisation.org" /></label><label>What brings you here?<select defaultValue=""><option value="" disabled>Select a path</option><option>Project support</option><option>Funding or investment</option><option>Policy or standards collaboration</option><option>Join or support the coalition</option></select></label><label className="wide">What are you working on?<textarea rows={5} placeholder="Share the place, goal and most useful next step." /></label><button className="button button-primary" type="button" disabled>Send enquiry</button></form><ApprovalSlot title="Contact owner and form destination" detail="Confirm the receiving email or CRM, privacy copy, consent requirements and response expectation before enabling submission." /></div>
    </div>
  </section>
  </main></Shell>}
