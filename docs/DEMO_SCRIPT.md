# GenProof v2 — Demo Video Script (60–90 seconds)

Goal: prove this is a live dApp calling a real GenLayer Intelligent Contract,
not a static landing page. Record at 1080p if possible. Keep the browser URL,
Studionet status, contract address, verdict scores, and explorer links readable.

## Before recording

- Open the GitHub Pages demo in a desktop browser.
- Use a wallet with a small amount of **Studionet test GEN only**.
- Prepare two tabs:
  1. GenProof v2 demo
  2. Contract explorer:
     https://explorer-studio.genlayer.com/address/0x3711A6A4d155fAa26388Da38937C29f336473950
- Do not show seed phrases, private keys, wallet passwords, or unrelated tabs.
- If a write takes longer than the video budget, record the full flow and speed
  up only the waiting section. Do not fake a result.

## Script

### 0:00–0:08 — Problem

**Screen:** Hero section, live Studionet status visible.

**Say:**

> Community quests are hard to verify when the work is a public post, tutorial,
> or feedback. Screenshots are easy to fake, and manual review does not scale.

### 0:08–0:18 — What GenProof does

**Screen:** Scroll to “How it works”.

**Say:**

> GenProof stores quest criteria in a GenLayer Intelligent Contract. A
> participant submits a public proof URL, validators fetch the page, judge it
> with an LLM, and store the consensus verdict on-chain.

### 0:18–0:34 — Live evidence: rejected and approved

**Screen:** “Live on-chain evidence” cards. Click **Refresh from contract**.

**Say:**

> These cards are read live from the contract. Verdict one was rejected at
> sixty out of one hundred because the proof did not clearly mention AI
> consensus. Verdict two was approved at one hundred because it satisfied
> every criterion. This is a verifier, not an auto-approve button.

**Show clearly:**

- Rejected · 60/100
- Approved · 100/100
- Live read labels and reasons

### 0:34–0:48 — Create a quest

**Screen:** Create quest form. Use the “GenLayer explainer” sample or create a
fresh sample quest.

**Say:**

> In v2, the frontend calls the contract directly with GenLayerJS. Reads need
> no wallet. Writes are signed by the user's wallet on Studionet, after a fee
> estimate.

**Action:**

1. Click **Connect wallet** if not already connected.
2. Confirm Studionet chain `61999`.
3. Click **Create quest on Studionet**.
4. Show the fee estimate and wallet popup briefly.
5. Sign with test GEN only.
6. Show transaction hash and explorer link.

If finalization is slow, cut/speed up the wait and label it honestly, for
example: “Waiting for finalization — sped up.”

### 0:48–1:08 — Verify proof

**Screen:** Verify proof form with the new quest ID, participant name, and a
public proof URL.

**Say:**

> Now I submit a public proof URL. The contract fetches the evidence and
> validators reach consensus on whether it satisfies the criteria.

**Action:**

1. Click **Verify proof on Studionet**.
2. Review and sign the wallet request.
3. Show the submitted hash.
4. When finalized, show status, execution result, score, and reason.

### 1:08–1:22 — Read back + explorer

**Screen:** Read verdict result, then contract/transaction explorer.

**Say:**

> The verdict is read back from contract state, and the transaction is visible
> in the Studio explorer. The same flow can reject weak evidence, which is the
> point.

### 1:22–1:30 — Close

**Screen:** Hero or live evidence cards.

**Say:**

> GenProof brings public evidence, AI judgement, and validator consensus into
> one Intelligent Contract for community quest verification.

## Shorter 60-second cut

- 0:00–0:10 problem + solution
- 0:10–0:28 live rejected/approved evidence
- 0:28–0:42 create quest + wallet signature
- 0:42–0:55 verify proof + verdict
- 0:55–1:00 explorer + closing line

## Recording checklist

- [ ] URL bar shows the public demo
- [ ] “Live · Studionet RPC connected” is visible
- [ ] Verdict #1 rejected 60/100 is readable
- [ ] Verdict #2 approved 100/100 is readable
- [ ] Wallet popup shows Studionet / chain 61999
- [ ] Transaction hash and explorer link are shown
- [ ] Final verdict is read back from the contract
- [ ] No private key, seed phrase, password, or real-fund wallet is shown
- [ ] Waiting time is not misrepresented
