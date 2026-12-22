import React, { useState } from 'react';
import { CLAIMS, Claim } from './data/claims';
import ClaimsInbox from './components/ClaimsInbox';
import AiSummary from './components/AiSummary';
import Decision from './components/Decision';
import { allowedActions, ClaimAction } from './utils/claimRules';

type Screen = 'inbox' | 'summary' | 'decision';

export default function App() {
  const [claims, setClaims] = useState<Claim[]>(CLAIMS);
  const [screen, setScreen] = useState<Screen>('inbox');
  const [openId, setOpenId] = useState<string | null>(null);
  const claim = claims.find((c) => c.claim_id === openId);

  const navigate = (next: Screen) => {
    setScreen(next);
    window.scrollTo(0, 0);
  };
  const open = (id: string) => {
    setOpenId(id);
    navigate('summary');
  };

  // Re-check the same rules when advancing state. A reason is validated but
  // not saved: only the status changes in this in-memory demonstration.
  const decide = (id: ClaimAction['id'], reason = '') => {
    setClaims((previous) => previous.map((c) => {
      if (c.claim_id !== openId) return c;
      const action = allowedActions(c).find((a) => a.id === id);
      if (!action?.nextStatus || (action.needsReason && !reason.trim())) return c;
      return { ...c, status: action.nextStatus };
    }));
  };

  return (
    <>
      <header>
        <div className="banner">Prototype: made-up claims, nothing is saved</div>
        <div className="brand"><span className="brand-mark" aria-hidden="true">M</span> Meridian Mutual <span className="brand-divider">/</span> <span className="brand-sub">Claims workspace</span></div>
      </header>
      <main>
        {screen === 'inbox' && <ClaimsInbox claims={claims} onOpen={open} />}
        {screen === 'summary' && claim && (
          <AiSummary claim={claim} onBack={() => navigate('inbox')} onNext={() => navigate('decision')} />
        )}
        {screen === 'decision' && claim && (
          <Decision key={claim.claim_id + ':' + claim.status} claim={claim} onBack={() => navigate('summary')} onInbox={() => navigate('inbox')} onDecide={decide} />
        )}
      </main>
    </>
  );
}
