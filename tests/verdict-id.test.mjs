import assert from 'node:assert/strict';
import { abi } from 'genlayer-js';
import { extractReturnedRecordId, resolveFinalizedRecord } from '../src/verdict-id.js';

const decode = abi.calldata.decode;
let passed = 0;
function check(name, fn) {
  return Promise.resolve().then(fn).then(() => {
    passed += 1;
    console.log(`PASS ${name}`);
  });
}

function receiptWithResult(result) {
  return {
    statusName: 'FINALIZED',
    txExecutionResultName: 'FINISHED_WITH_RETURN',
    consensus_data: {
      leader_receipt: [
        { mode: 'leader', execution_result: 'SUCCESS', result },
        // A validator/idle entry must never be mistaken for the return value.
        { mode: 'validator', execution_result: 'ERROR', result: { status: 'contract_error', payload: 'idle' } }
      ]
    }
  };
}

await check('reviewer regression: ID 201 wins over identical older verdict in 1-200', async () => {
  const sender = '0x1111111111111111111111111111111111111111';
  const shared = {
    quest_id: '7',
    participant: 'TOPvn',
    proof_url: 'https://example.com/proof',
    submitter: sender
  };
  const records = new Map([
    ['42', { ...shared, id: '42', approved: false, score: 40, reason: 'Older consensus rejected it.' }],
    ['201', { ...shared, id: '201', approved: true, score: 95, reason: 'New consensus approved it.' }]
  ]);
  const reads = [];
  const receipt = receiptWithResult({ status: 'return', payload: { readable: '"201"' } });

  const { recordId, record } = await resolveFinalizedRecord({
    receipt,
    decodeCalldata: decode,
    readRecord: async (id) => {
      reads.push(id);
      return records.get(id) || null;
    }
  });

  assert.equal(recordId, '201');
  assert.deepEqual(reads, ['201'], 'only the returned ID may be read; no 1-200 scan');
  assert.equal(record.approved, true);
  assert.equal(record.score, 95);
});

await check('full receipt base64 status-prefixed calldata decodes returned ID', () => {
  const calldata = abi.calldata.encode('201');
  const statusPrefixed = Buffer.concat([Buffer.from([0]), Buffer.from(calldata)]);
  const receipt = receiptWithResult(statusPrefixed.toString('base64'));
  assert.equal(extractReturnedRecordId(receipt, decode), '201');
});

await check('simplified receipt payload.raw decodes returned ID', () => {
  const receipt = receiptWithResult({
    status: 'return',
    payload: { raw: [...abi.calldata.encode('202')] }
  });
  assert.equal(extractReturnedRecordId(receipt, decode), '202');
});

await check('missing return ID fails closed instead of scanning', () => {
  const receipt = receiptWithResult({ status: 'contract_error', payload: 'idle' });
  assert.throws(() => extractReturnedRecordId(receipt, decode), /No old-record scan/);
});

await check('ambiguous leader return IDs fail closed', () => {
  const receipt = receiptWithResult({ status: 'return', payload: { readable: '"201"' } });
  receipt.consensus_data.leader_receipt.push({
    mode: 'leader',
    execution_result: 'SUCCESS',
    result: { status: 'return', payload: { readable: '"202"' } }
  });
  assert.throws(() => extractReturnedRecordId(receipt, decode), /multiple returned record IDs/);
});

await check('exact-ID read mismatch is refused', async () => {
  const receipt = receiptWithResult({ status: 'return', payload: { readable: '"201"' } });
  await assert.rejects(
    resolveFinalizedRecord({
      receipt,
      decodeCalldata: decode,
      readRecord: async () => ({ id: '42', approved: false, score: 40 })
    }),
    /refusing to display a mismatched record/
  );
});

console.log(`\n${passed}/6 verdict-ID tests passed.`);
