# GenProof v3 — Builder resubmission notes

## What changed after review

Thank you for the precise feedback. The previous frontend located a newly
finalized verdict by scanning IDs 1-200 and matching sender + submitted
inputs. That could display an older identical verdict when the new verdict ID
was above 200.

GenProof v3 removes the scan completely:

1. `verify_proof` / `create_quest` return the newly created sequential ID.
2. The frontend waits for `FINALIZED` and verifies
   `FINISHED_WITH_RETURN`.
3. It decodes the returned ID from the finalized leader receipt
   (`consensus_data.leader_receipt[].result`) using `genlayer-js`
   `abi.calldata.decode` for encoded forms.
4. It reads only `get_verdict(returnedId)` / `get_quest(returnedId)`.
5. Missing, ambiguous, or mismatched IDs fail closed with an explicit error;
   no historical record is substituted.
6. The pending UI clears the previous verdict and the final UI shows the
   transaction hash, quest ID, and returned verdict ID together.

## Regression evidence

Run:

```bash
npm install
npm run check
npm run test:read
```

The automated regression test creates the exact reviewer scenario: older
verdict 42 and new verdict 201 share sender, quest, participant, and proof URL
but have different consensus outcomes. It asserts that the resolver reads only
ID 201, never scans 1-200, and returns the new verdict. Five additional tests
cover full/simplified receipt encodings, missing IDs, ambiguous IDs, and
exact-ID mismatches. `test:read` verifies the live Studionet evidence:
verdict 1 rejected 60/100 and verdict 2 approved 100/100.

## Product summary

GenProof is an end-to-end quest verification dApp on GenLayer Studionet.
Community teams create quests with explicit criteria. Participants submit a
public proof URL. The Intelligent Contract fetches the evidence, validators
judge it with an LLM under consensus, and the contract stores approved/rejected,
score 0-100, and a human-readable reason on-chain.

## Links

- Demo: https://topvn1111.github.io/genproof-genlayer/
- Repository: https://github.com/TOPvn1111/genproof-genlayer
- Contract: `0x3711A6A4d155fAa26388Da38937C29f336473950`
- Explorer: https://explorer-studio.genlayer.com/address/0x3711A6A4d155fAa26388Da38937C29f336473950
- Rejected evidence: verdict 1, 60/100
- Approved evidence: verdict 2, 100/100

## Honest limitations

Studionet only; public proof URLs only; participant display name is not yet
cryptographically bound to a social account; reward points are metadata with
no payout escrow yet. No traction, revenue, partnership, or mainnet claim is
made.
