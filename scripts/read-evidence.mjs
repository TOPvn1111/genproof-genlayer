import { createClient, chains } from 'genlayer-js';

const CONTRACT_ADDRESS = '0x3711A6A4d155fAa26388Da38937C29f336473950';
const client = createClient({ chain: chains.studionet });

async function readJson(functionName, id) {
  const raw = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName,
    args: [String(id)]
  });
  if (!raw) throw new Error(`${functionName}(${id}) returned empty data`);
  return typeof raw === 'string' ? JSON.parse(raw) : raw;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const [quest1, quest2, verdict1, verdict2] = await Promise.all([
  readJson('get_quest', '1'),
  readJson('get_quest', '2'),
  readJson('get_verdict', '1'),
  readJson('get_verdict', '2')
]);

console.log('Quest 1:', JSON.stringify(quest1));
console.log('Quest 2:', JSON.stringify(quest2));
console.log('Verdict 1:', JSON.stringify(verdict1));
console.log('Verdict 2:', JSON.stringify(verdict2));

assert(verdict1.approved === false && verdict1.score === 60, 'Verdict 1 must be rejected at 60/100');
assert(verdict2.approved === true && verdict2.score === 100, 'Verdict 2 must be approved at 100/100');

console.log('PASS: live Studionet evidence matches rejected 60/100 and approved 100/100.');
