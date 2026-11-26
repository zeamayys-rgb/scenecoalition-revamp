'use client';

import Image from 'next/image';
import { useState } from 'react';
import SteeringCommitteeModal from '../SteeringCommitteeModal';

export default function GovernanceSection() {
  const [showGovernance, setShowGovernance] = useState(false);

  return <section className="section governance" id="coalition-governance">
    <div><h2>How the coalition works.</h2><p>Nine steering committee members guide four working groups. A secretariat keeps the shared work moving and connects decisions across the coalition.</p></div>
    <div className="governance-action">
      <div className="governance-buttons">
        <SteeringCommitteeModal />
        <button
          className="button button-secondary"
          type="button"
          aria-expanded={showGovernance}
          aria-controls="governance-structure-diagram"
          onClick={() => setShowGovernance(current => !current)}
        >
          {showGovernance ? 'Hide Governance Structure' : 'Coalition Governance Structure'}
        </button>
      </div>
      <p>Fundraising, NbS Tool, NbS Portfolio and NbS Incubator are led by coalition members.</p>
    </div>
    {showGovernance && <div className="governance-structure-panel" id="governance-structure-diagram">
      <Image
        src="/images/governance-structure.png"
        alt="SCeNe Coalition governance structure showing the Steering Committee and four working groups"
        width={2672}
        height={1998}
        sizes="(max-width: 900px) 100vw, 90vw"
      />
    </div>}
  </section>;
}
