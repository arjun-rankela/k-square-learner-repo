import React, { useState } from 'react';
import { Claim, rupees } from '../data/claims';
import { allowedActions, ClaimAction, SUPERVISOR_LIMIT } from '../utils/claimRules';

type Props = {
  claim: Claim;
  onBack: () => void;
  onInbox: () => void;
  onDecide: (id: ClaimAction['id'], reason?: string) => void;
};

export default function Decision({ claim, onBack, onInbox, onDecide }: Props) {
  const [reasonAction, setReasonAction] = useState<ClaimAction | null>(null);
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState('');
  const actions = allowedActions(claim);

  const choose = (action: ClaimAction) => {
    setNotice('');
    if (action.needsReason) {
      setReasonAction(action);
      setReason('');
    } else if (action.id === 'request-document') {
      setReasonAction(null);
      setNotice('Request noted in this prototype. No message was actually sent.');
    } else {
      onDecide(action.id);
    }
  };

  return (
    <>
      <button className="link" onClick={onBack}>← Back to summary</button>
      <div className="page-heading"><h1>Decision for {claim.claim_id}</h1><p className="muted">{claim.customer} · <span className="capitalize">{claim.claim_type}</span> claim</p></div>
      <div className="card decision-card">
        <div className="decision-overview">
          <div><span className="muted">Current status</span><strong className="decision-status" role="status">{claim.status}</strong></div>
          <div><span className="muted">Amount claimed</span><strong className="decision-status">{rupees(claim.amount_claimed_inr)}</strong></div>
        </div>
        {claim.status === 'Documents incomplete' && <div className="alert"><strong>Approval unavailable — missing document</strong><ul>{claim.ai_answer.documents_missing.map(d => <li key={d}>{d}</li>)}</ul></div>}
        {claim.status === 'Ready for assessment' && <>
          <p>Sunita, the handler, decides after checking the claim and its documents.</p>
          {claim.amount_claimed_inr > SUPERVISOR_LIMIT && <div className="alert"><strong>Supervisor approval required</strong><p>Claims above {rupees(SUPERVISOR_LIMIT)} go to Prakash. This action will not approve payment.</p></div>}
          {claim.ai_answer.documents_missing.length > 0 && <p className="muted">Document receipt is simulated; original sample text is unchanged.</p>}
        </>}
        {claim.status === 'Awaiting supervisor' && <div className="alert"><strong>Prakash, the supervisor, decides.</strong><p>Supervisor view is simulated; there is no role-based login.</p></div>}
        {claim.status === 'Approved' && <p>Payment by Finance: not built yet</p>}
        {claim.status === 'Rejected' && <p>This claim is closed as rejected.</p>}
        {actions.length > 0 && <div className="actions">
          {actions.map((action, i) => <button key={action.id} className={i === 0 ? '' : 'quiet'} onClick={() => choose(action)}>{action.label}</button>)}
        </div>}
        {reasonAction && <form className="reason-form" onSubmit={e => {
          e.preventDefault();
          if (!reason.trim()) return;
          onDecide(reasonAction.id, reason.trim());
          setReasonAction(null);
        }}>
          <label htmlFor="reason"><strong>Reason for {reasonAction.label.toLowerCase()} (required)</strong></label>
          <textarea id="reason" required rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="Enter the reason" autoFocus />
          <button type="submit" disabled={!reason.trim()}>Confirm {reasonAction.label.toLowerCase()}</button>
          <button className="quiet" type="button" onClick={() => setReasonAction(null)}>Cancel</button>
        </form>}
        {notice && <p className="notice" role="status">{notice}</p>}
      </div>
      <button className="link" onClick={onInbox}>Return to claims inbox</button>
    </>
  );
}
