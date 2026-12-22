import type { Claim } from '../data/claims';

export const SUPERVISOR_LIMIT = 100000;

export type ClaimAction = {
  id: 'request-document' | 'document-received' | 'approve' | 'reject' | 'escalate' | 'send-back';
  label: string;
  nextStatus?: string;
  needsReason?: boolean;
};

export function allowedActions(claim: Claim): ClaimAction[] {
  // Missing documents take priority over the amount; nobody can approve.
  if (claim.status === 'Documents incomplete') {
    return [
      { id: 'request-document', label: 'Ask customer for the missing document' },
      { id: 'document-received', label: 'Document received', nextStatus: 'Ready for assessment' },
    ];
  }

  // Ready claims at or below the limit are decided by the handler.
  if (claim.status === 'Ready for assessment' && claim.amount_claimed_inr <= SUPERVISOR_LIMIT) {
    return [
      { id: 'approve', label: 'Approve', nextStatus: 'Approved' },
      { id: 'reject', label: 'Reject', nextStatus: 'Rejected', needsReason: true },
    ];
  }

  // Above the limit, approval routes to the supervisor rather than closing the claim.
  if (claim.status === 'Ready for assessment') {
    return [
      { id: 'escalate', label: 'Approve and send to supervisor', nextStatus: 'Awaiting supervisor' },
      { id: 'reject', label: 'Reject', nextStatus: 'Rejected', needsReason: true },
    ];
  }

  // Prakash decides escalated claims; a return requires a reason.
  if (claim.status === 'Awaiting supervisor') {
    return [
      { id: 'approve', label: 'Approve', nextStatus: 'Approved' },
      { id: 'send-back', label: 'Send back', nextStatus: 'Ready for assessment', needsReason: true },
    ];
  }

  // Approved, rejected or unrecognised statuses never offer a decision.
  return [];
}
