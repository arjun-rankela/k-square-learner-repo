import React from 'react';
import { Claim, rupees } from '../data/claims';

type Props = { claims: Claim[]; onOpen: (id: string) => void };

const groups = [
  { title: 'Ready for assessment', matches: (c: Claim) => c.status === 'Ready for assessment', empty: 'No ready claims.' },
  { title: 'Documents incomplete', matches: (c: Claim) => c.status === 'Documents incomplete', empty: 'No claims waiting for documents.' },
  { title: 'Awaiting supervisor', matches: (c: Claim) => c.status === 'Awaiting supervisor', empty: 'No claims waiting for Prakash.' },
  { title: 'Decided claims', matches: (c: Claim) => c.status === 'Approved' || c.status === 'Rejected', empty: 'No decided claims.' },
];

export default function ClaimsInbox({ claims, onOpen }: Props) {
  return (
    <>
      <div className="page-heading">
        <h1>Claims inbox</h1>
        <p className="muted">Work the oldest ready claim first. Incomplete claims stay separate.</p>
      </div>
      {groups.map((group) => {
        const items = claims.filter(group.matches).sort((a, b) =>
          b.waiting_hours - a.waiting_hours || a.claim_id.localeCompare(b.claim_id));
        return (
          <section className="queue" key={group.title} aria-label={group.title}>
            <h2>{group.title} <span className="count">{items.length}</span></h2>
            {items.length === 0 ? <p className="empty">{group.empty}</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th scope="col">Claim</th><th scope="col">Customer</th><th scope="col">Type</th><th scope="col" className="num">Amount claimed</th><th scope="col" className="num">Waiting</th><th scope="col">Status / missing document</th></tr></thead>
                  <tbody>
                    {items.map((c) => (
                      <tr key={c.claim_id} onClick={() => onOpen(c.claim_id)}>
                        <td><button className="claim-link" onClick={(e) => { e.stopPropagation(); onOpen(c.claim_id); }}>{c.claim_id}</button></td>
                        <td>{c.customer}</td>
                        <td className="capitalize">{c.claim_type}</td>
                        <td className="num">{rupees(c.amount_claimed_inr)}</td>
                        <td className="num">{c.waiting_hours} h</td>
                        <td><span className={'status ' + (c.status === 'Documents incomplete' ? 'status-warn' : '')}>{c.status}</span>
                          {c.status === 'Documents incomplete' && <span className="missing">{c.ai_answer.documents_missing.join('; ') || 'Check missing documents'}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
