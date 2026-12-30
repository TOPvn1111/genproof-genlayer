# GenProof v3 — AI Quest Verifier for GenLayer

GenProof verifies community and airdrop quest submissions with a GenLayer
Intelligent Contract instead of manual spreadsheet checks or screenshot trust.

**Live demo:** https://topvn1111.github.io/genproof-genlayer/  
**Contract:** `0x3711A6A4d155fAa26388Da38937C29f336473950`  
**Network:** GenLayer Studionet (hosted development network, chain ID `61999`)  
**Explorer:** https://explorer-studio.genlayer.com/address/0x3711A6A4d155fAa26388Da38937C29f336473950

> GenProof v3 is a working static dApp frontend for the deployed Studionet
> contract. It is not a mainnet deployment and must never be used with real GEN.

## Problem

Quest platforms can check deterministic actions, but many valuable tasks are
subjective or live on public web pages:

- “Write a useful post about this protocol.”
- “Publish a beginner tutorial.”
- “Share product feedback with evidence.”
- “Complete this public profile step.”

Teams either trust screenshots, hire moderators, or reject valid users because
checking every link is slow and inconsistent. A single backend LLM is faster,
but participants still have to trust one operator's judgement.

## Solution

1. A quest creator stores a title, explicit acceptance criteria, and reward
   points.
2. A participant submits a public proof URL instead of a screenshot.
3. The Intelligent Contract fetches the proof page with GenLayer web access.
4. Validators use an LLM to judge the fetched evidence against the criteria.
5. Consensus stores a strict verdict on-chain: approved/rejected, score
   0–100, and a short human-readable reason.

Approval requires a score of at least 70 and every required criterion clearly
satisfied. If the evidence is missing, private, vague, or unrelated, the
contract is instructed to reject it.

## Why GenLayer

GenProof needs three things in one contract execution:

- **Public web evidence** — fetch the submitted proof page.
- **Subjective AI judgement** — decide whether the evidence satisfies natural
  language criteria.
- **Validator consensus** — make the stored verdict a consensus result rather
  than one server's opinion.

That is exactly the Intelligent Contract model: non-deterministic web + LLM
work wrapped by an equivalence principle.

## v3 dApp

The v3 frontend is a dependency-light static page (`index.html`) designed for
GitHub Pages. It loads a vendored browser bundle of the pinned official SDK
`genlayer-js@2.2.1` from `assets/genlayer-sdk.bundle.js`, with CDN fallbacks if
the local asset is missing. The bundle is reproducible from `src/sdk-entry.js`
with `npm run build:sdk`.

### Read path — no wallet

On page load, the dApp creates a read-only client:

```js
import { createClient, chains } from 'genlayer-js';

const readClient = createClient({ chain: chains.studionet });
const verdict = await readClient.readContract({
  address: '0x3711A6A4d155fAa26388Da38937C29f336473950',
  functionName: 'get_verdict',
  args: ['2']
});
```

The two evidence cards are populated from live `get_verdict("1")` and
`get_verdict("2")` reads. If the RPC fails, the UI shows an error and does not
present hard-coded scores as live data.

Users can also read any quest or verdict by ID with `get_quest` /
`get_verdict`.

### Write path — user's wallet signs

Writes use an EIP-1193 browser wallet such as MetaMask or OKX Wallet:

```js
const writeClient = createClient({
  chain: chains.studionet,
  account: walletAddress,
  provider: window.ethereum
});

const estimate = await writeClient.estimateTransactionFeesForWrite(write);
const hash = await writeClient.writeContract({
  ...write,
  fees: {
    distribution: estimate.distribution,
    messageAllocations: estimate.messageAllocations,
    feeValue: estimate.feeValue
  }
});
const receipt = await readClient.waitForTransactionReceipt({
  hash,
  waitUntil: 'finalized',
  fullTransaction: true,
  interval: 3000,
  retries: 160
});
```

The app:

- requests the wallet account only after the user clicks connect/write;
- adds/switches the wallet to Studionet chain `61999`;
- estimates fees before asking for a signature;
- warns that this is Studionet/test GEN only;
- waits for `FINALIZED` and checks `txExecutionResultName`;
- only reports success when execution is `FINISHED_WITH_RETURN`;
- links every submitted hash to the Studio explorer;
- decodes the quest/verdict ID returned by that finalized call from
  `consensus_data.leader_receipt[].result`, then reads only
  `get_quest(returnedId)` / `get_verdict(returnedId)`;
- fails closed if the returned ID is missing, ambiguous, or mismatched. It
  never scans historical IDs and never matches by sender or submitted inputs,
  so an older identical verdict cannot be displayed beside a new transaction.

No private key, seed phrase, or ephemeral funded account is hard-coded. An
ephemeral `createAccount()` account was not chosen for the public demo because
it would be unfunded and would encourage unsafe key handling in the browser.

## Contract

Source: [`contracts/genproof.py`](contracts/genproof.py)

| Method | Type | Purpose |
|---|---|---|
| `create_quest(title, criteria, reward_points)` | write | Store a quest and return its sequential ID |
| `verify_proof(quest_id, participant, proof_url)` | write | Fetch proof, run AI validator consensus, store verdict |
| `get_quest(quest_id)` | view | Return quest JSON string, or empty string if missing |
| `get_verdict(verdict_id)` | view | Return verdict JSON string, or empty string if missing |

Stored verdict shape:

```json
{
  "id": "2",
  "quest_id": "2",
  "participant": "TOPvn",
  "proof_url": "https://docs.genlayer.com/developers/intelligent-contracts/introduction",
  "approved": true,
  "score": 100,
  "reason": "The public page clearly mentions GenLayer and Intelligent Contracts, and explains web access through APIs that fetch real-time information.",
  "submitter": "0x6a82DcD0ed1cb9Fedab39585634c889d2EE0908E"
}
```

## Reviewer-feedback fix (v3)

The first Builder review correctly identified a correctness bug: after a
finalized `verify_proof`, v2 scanned verdict IDs 1-200 and matched sender +
quest + participant + proof URL. If a new verdict ID was above 200 and an
older verdict had identical inputs, the UI could present the older verdict
beside the new transaction.

v3 removes that scan completely. `verify_proof` and `create_quest` already
return their new sequential ID. After `FINALIZED` +
`FINISHED_WITH_RETURN`, the frontend reads the leader receipt result, decodes
it with `genlayer-js` `abi.calldata.decode` when encoded, and calls
`get_verdict(returnedId)` / `get_quest(returnedId)` exactly once. The pending
UI clears any previous verdict, and the final UI displays transaction hash,
quest ID, and returned verdict ID together. Missing/ambiguous/mismatched IDs
produce an explicit error instead of substituting historical data.

## Verified Studionet evidence

- Deploy tx:
  `0xabb350729440956ebd748bba9179dcbca8c3e3e06b24a0cfb6f32937d57a50d1`
- Quest 1 required explicit AI-consensus wording. The GenLayer docs proof was
  **rejected at 60/100** because it did not clearly mention AI consensus.
  - Create quest tx:
    `0x5dcfd02cdaa248340c96d7bf60abc51c709418de31ced6ee76c9ad11a79626db`
  - Verify proof tx:
    `0x392f448f2388142966907d3e52d322d0021e177dd87df17c03c73b2bbe2be4da`
- Quest 2 required GenLayer, Intelligent Contracts, and web access. The same
  public docs proof was **approved at 100/100**.
  - Create quest tx:
    `0xdae621627e4105eab2113ced96378be1c86dbfb8d39a68bf6abceaf93a9319df`
  - Verify proof tx:
    `0xe479b3f162f1a056000312feb388b3dba34f0fa7476be4e016fb128790a61960`

The negative case matters: GenProof is a verifier, not an auto-approve button.

## Run locally

No build step is required for the static dApp:

```bash
cd genproof-builder
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

For automated regression tests and the Node read-evidence check:

```bash
npm install
npm run check
npm run test:read
```

`npm run check` includes the reviewer regression case: verdict `201` and an
older verdict `42` have the same sender, quest, participant, and proof URL but
different consensus outcomes. The test proves the resolver reads only ID
`201`, never scans IDs 1-200, and displays the new approved verdict. Additional
tests cover full/simplified receipt encodings, missing IDs, ambiguous IDs, and
exact-ID read mismatches.

The script reads quest/verdict `1` and `2` from Studionet with
`genlayer-js@2.2.1` and exits non-zero if the expected evidence is missing.

## GitHub Pages

GitHub Pages can serve the repository root directly:

1. Push `index.html`, `assets/`, `src/`, `README.md`, `contracts/`, `docs/`,
   `scripts/`, `package.json`, and `package-lock.json`.
2. In GitHub, open **Settings → Pages**.
3. Choose **Deploy from a branch**, branch `main`, folder `/(root)`.
4. Open the published Pages URL and confirm the two evidence cards load live.

Do not commit `node_modules`, `.env`, private keys, seed phrases, or wallet
exports.

## Safe write test

Write testing requires the user's own wallet and test GEN on Studionet:

1. Open the dApp in a desktop browser with MetaMask or OKX Wallet.
2. Click **Connect wallet** and approve only the account connection.
3. Approve adding/switching to **Genlayer Studio Network**, chain `61999`,
   RPC `https://studio.genlayer.com/api`.
4. Confirm the wallet balance is test GEN on Studionet. If it is zero, obtain
   Studionet test funds through GenLayer Studio's faucet flow for that address;
   never transfer real GEN for this demo.
5. Create one sample quest, review the fee estimate and wallet popup, then sign.
6. Wait for the UI to show `FINALIZED` + `FINISHED_WITH_RETURN`, open the
   explorer link, and read the new quest ID back.
7. Verify a public proof URL against that quest and read the verdict back.

If the wallet rejects the custom chain, legacy transaction format, or fee
request, stop and record the exact error. Do not bypass it by exporting a
private key into the page.

## Limitations

- **Studionet only:** hosted development state can reset; this is not durable
  mainnet infrastructure.
- **Public proof only:** validators must be able to fetch the URL. Login-only
  pages, private posts, and screenshots are weak or invalid evidence.
- **No identity binding yet:** `participant` is a display string; the stored
  `submitter` is the signing address, but social-account ownership is not
  cryptographically proven.
- **No payout yet:** reward points are metadata. There is no token escrow or
  automatic reward distribution.
- **No count getter:** the deployed contract has sequential IDs but no public
  count method. This is no longer used to locate write results: v3 uses the
  finalized transaction's returned ID directly. A future redeploy can add
  counts/pagination for browsing, but correctness does not depend on them.
- **AI judgement can be wrong:** criteria should be explicit, evidence should
  be public, and high-value quests should include an appeal path.
- **Vendored SDK bundle:** GitHub Pages has no build step in this repo, so a
  pinned `genlayer-js@2.2.1` browser bundle is committed under `assets/`.
  Rebuild it from `src/sdk-entry.js` whenever the SDK version changes.

## Roadmap

- Deploy to a durable GenLayer testnet and then mainnet when appropriate.
- Add `get_counts`, pagination, quest expiry, and one-verdict-per-participant
  rules.
- Bind participant identity to wallet/social account ownership.
- Add appeals with additional evidence.
- Add reward escrow/payout hooks for approved verdicts.
- Add a public leaderboard of verified contributors.
- Bundle the frontend with a reproducible build and dependency audit.

## Project files

- `index.html` — v3 static dApp
- `assets/genlayer-sdk.bundle.js` — vendored `genlayer-js@2.2.1` browser bundle
- `src/sdk-entry.js` — reproducible SDK bundle entry point
- `src/verdict-id.js` — fail-closed finalized-return ID extraction/resolution
- `tests/verdict-id.test.mjs` — reviewer regression and receipt-decoding tests
- `contracts/genproof.py` — Intelligent Contract source
- `scripts/read-evidence.mjs` — Node live-read verification
- `docs/DEMO_SCRIPT.md` — 60–90 second demo video script
- `docs/X_POST_V2.md` — draft X post for v2 (historical) (not posted automatically)
- `submission/builder-submission.md` — original Builder submission notes
