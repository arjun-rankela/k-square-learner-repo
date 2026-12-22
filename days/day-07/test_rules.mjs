// Node 22.18+ (native TypeScript type stripping); no external dependencies.
import assert from 'node:assert/strict';
import { allowedActions, SUPERVISOR_LIMIT } from './prototype-v1/utils/claimRules.ts';

const actions = (status, amount_claimed_inr) =>
  allowedActions({ status, amount_claimed_inr });

assert.equal(SUPERVISOR_LIMIT, 100000);
for (const amount of [0, 38500, 100000, 100001, 210000]) {
  assert.deepEqual(actions('Documents incomplete', amount).map(a => a.id),
    ['request-document', 'document-received']);
}
console.log('PASS: Incomplete status overrides amount, even above the supervisor limit.');
assert.equal(actions('Ready for assessment', 100000)[0].nextStatus, 'Approved');
assert.equal(actions('Ready for assessment', 100001)[0].nextStatus, 'Awaiting supervisor');
assert.equal(actions('Ready for assessment', 100001)[0].label, 'Approve and send to supervisor');
console.log('PASS: Exact supervisor boundary: Rs 1,00,000 direct, Rs 1,00,001 escalated.');
assert.equal(actions('Ready for assessment', 100000)[1].needsReason, true);
assert.equal(actions('Ready for assessment', 100001)[1].needsReason, true);
assert.equal(actions('Awaiting supervisor', 100001)[1].needsReason, true);
assert.equal(actions('Awaiting supervisor', 100001)[1].nextStatus, 'Ready for assessment');
console.log('PASS: All Reject and Send back actions require a reason; return is Ready.');
for (const value of ['Approved', 'Rejected', 'Unknown']) assert.deepEqual(actions(value, 100001), []);
console.log('PASS: Terminal and unknown statuses fail closed.');
console.log('\n4 rule checks passed.');
