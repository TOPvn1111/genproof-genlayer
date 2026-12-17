# GenProof — AI Quest Verifier for GenLayer

GenProof verifies community and airdrop quest submissions with a GenLayer
Intelligent Contract instead of manual spreadsheet checks.

## Problem
Quest platforms can check deterministic actions, but many real tasks are
subjective or live on public web pages: “write a useful post about X”,
“publish a tutorial”, “share feedback with evidence”, “complete the public
profile step”. Teams either trust screenshots, hire moderators, or reject
valid users because checking every link is slow and inconsistent.

## Solution
1. A quest creator creates a quest with a title, acceptance criteria and
   reward points.
2. A participant submits a public proof URL.
3. The Intelligent Contract fetches the proof page with GenLayer web access.
4. Validators use an LLM to judge the fetched evidence against the criteria.
5. Consensus stores a strict verdict on-chain: approved/rejected, score
   0–100, and a short reason.

## Why GenLayer
A normal backend LLM can produce an answer, but users must trust the operator.
GenProof needs public evidence fetching, subjective judgement, and validator
consensus in one contract. That is exactly the Intelligent Contract model:
non-deterministic web + LLM work, wrapped by an equivalence principle so the
stored verdict is a consensus result rather than one server's opinion.

## Contract
- `contracts/genproof.py`
- `create_quest(title, criteria, reward_points)`
- `verify_proof(quest_id, participant, proof_url)`
- `get_quest(quest_id)` / `get_verdict(verdict_id)`

## Deploy (testnet)
```bash
npm install -g genlayer
genlayer network set testnet-asimov
genlayer deploy --contract contracts/genproof.py
```
Keep the deployed contract address for the Builder submission. Never commit a
private key, seed phrase, or `.env` file.

## Demo flow
1. Create quest: “Write a public post explaining GenLayer Intelligent
   Contracts” with criteria requiring the post to mention AI consensus and
   web access.
2. Submit a public post/article URL as proof.
3. Run verification and show the stored verdict, score and reason.
4. Submit an unrelated URL and show a rejection, proving the verifier does
   not approve everything.

## Roadmap
- Wallet-signed participant identity binding
- Quest expiry and one-verdict-per-participant rules
- Reward payout hook for approved verdicts
- Appeals with additional evidence
- Public leaderboard of verified contributors
