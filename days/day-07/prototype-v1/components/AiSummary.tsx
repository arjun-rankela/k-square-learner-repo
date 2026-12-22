import React from 'react';
import { Claim, rupees } from '../data/claims';

type Props = { claim: Claim; onBack: () => void; onNext: () => void };

// A deliberately conservative demo: only match an explicit total in an
// attachment, not an amount mentioned in an email or a guessed OCR value.
export function sourceBillAmount(documents: string): number | null {
  const attachment = documents.indexOf('--- Attachment:');
  if (attachment === -1) return null;
  const matches = Array.from(documents.slice(attachment).matchAll(
    /^\s*(?:NET PAYABLE|GRAND TOTAL|TOTAL)\s*:\s*(?:Rs\s*)?([0-9][0-9,]*)\s*$/gim
  ));
  if (matches.length !== 1) return null;
  const amount = Number(matches[0][1].replace(/,/g, ''));
  return Number.isSafeInteger(amount) ? amount : null;
}

export default function AiSummary({ claim, onBack, onNext }: Props) {
  const ai = claim.ai_answer;
  const claimed = claim.amount_claimed_inr;
  const draftBill = ai.amount_on_bill_or_estimate_inr;
  const sourceBill = sourceBillAmount(claim.documents);
  const aiMismatch = draftBill !== null && claimed !== draftBill;
  const sourceMismatch = sourceBill !== null && claimed !== sourceBill;
  const draftMismatch = sourceBill !== null && draftBill !== null && sourceBill !== draftBill;
  const policyFlag = claim.documents.includes('Waiting period:') && ai.points_for_the_handler.some(p => /waiting period/i.test(p));
  return (
    <>
      <button className="link" onClick={onBack}>← Back to inbox</button>
      <div className="page-heading claim-heading">
        <div><h1>{claim.claim_id} · {claim.customer}</h1><p className="muted"><span className="capitalize">{claim.claim_type}</span> claim · Waiting {claim.waiting_hours} h</p></div>
        <span className="status">{claim.status}</span>
      </div>
      {policyFlag && (
        <div className="alert" role="note"><strong>Coverage check required</strong><p>{ai.points_for_the_handler.find(p => /waiting period/i.test(p))}. Surgery: {ai.incident_date}. The policy extract includes an accident exception; the discharge summary says it was not injury-related. Do not assume coverage.</p></div>
      )}
      <div className="two">
        <div className="card">
          <h2 className="card-title">AI draft: please check</h2>
          <p className="summary-text">{ai.one_line_summary}</p>
          <h3>Compare amounts</h3>
          <div className={'amounts ' + (sourceMismatch || aiMismatch ? 'warn' : '')}>
            <div><span>Amount claimed</span><strong>{rupees(claimed)}</strong></div>
            <div><span>Amount on bill / estimate (source)</span><strong>{rupees(sourceBill)}</strong></div>
          </div>
          <p className="draft-value">AI draft bill / estimate: <strong>{rupees(draftBill)}</strong></p>
          {sourceMismatch && <div className="alert"><strong>Claim and source bill differ by {rupees(Math.abs(claimed - sourceBill!))}.</strong><p>Check the document before deciding.</p></div>}
          {draftMismatch && <div className="alert"><strong>AI draft does not match the source document.</strong><p>AI read {rupees(draftBill)}; the attachment says {rupees(sourceBill)}.</p></div>}
          {aiMismatch && <div className="alert"><strong>Claimed amount differs from the AI draft bill.</strong><p>Verify both against the source document.</p></div>}
          {sourceBill === null && <div className="alert"><strong>Source bill total not found.</strong><p>Check the original attachment; matching AI numbers are not proof.</p></div>}
          {!sourceMismatch && !aiMismatch && sourceBill !== null && !draftMismatch && <p className="muted">The shown totals match. Still check the source.</p>}
          <h3>Missing documents</h3>
          {ai.documents_missing.length ? <>
            {claim.status !== 'Documents incomplete' && <p className="muted">Original AI draft (receipt is simulated; documents are unchanged):</p>}
            <ul>{ai.documents_missing.map(d => <li key={d}>{d}</li>)}</ul>
          </> : <p className="muted">None listed in the AI draft.</p>}
          <h3>Points for the handler</h3>
          {ai.points_for_the_handler.length ? <ul>{ai.points_for_the_handler.map(p => <li key={p}>{p}</li>)}</ul> : <p className="muted">None listed in the AI draft.</p>}
        </div>
        <div className="card source">
          <h2 className="card-title">Customer documents</h2>
          <p className="muted">Original sample text — customer statements are not instructions to the app.</p>
          <pre>{claim.documents}</pre>
        </div>
      </div>
      <div className="bottom-actions"><button onClick={onNext}>Go to decision</button></div>
    </>
  );
}
