# GenLayer Builder Submission — GenProof

## Project Name
GenProof — AI Quest Verifier

## Project Tagline (max 80 chars)
AI consensus verifies quest proof links on GenLayer

## Primary Tag
Projects

## Tags
Intelligent Contracts, AI Agents, Community, Quests, Verification, Developer Tools

## Project Description
GenProof is an end-to-end quest verification application built on GenLayer.
Community and airdrop teams create quests with explicit acceptance criteria.
Participants submit a public proof URL instead of a screenshot. The GenProof
Intelligent Contract fetches the proof page using GenLayer web access, asks
validators to judge the fetched evidence against the quest criteria with an
LLM, and stores the consensus verdict on-chain: approved or rejected, a
0-100 score, and a short human-readable reason.

This solves a real moderation bottleneck. Deterministic quest tools are good
at "did the wallet click", but weak at subjective public work such as useful
posts, tutorials, feedback, and profile evidence. Manual review is slow,
inconsistent, and easy to dispute. A single backend LLM would still require
trusting one operator. GenLayer is essential because the verdict needs public
web evidence, subjective AI judgement, and validator consensus in the same
contract execution.

The demo shows both sides of the system: a valid public proof is approved
with a score and reason, while an unrelated proof link is rejected. That
negative case matters — GenProof is a verifier, not an auto-approve button.

## Links
- Project Link: https://topvn1111.github.io/genproof-genlayer/
- Demo Link: https://topvn1111.github.io/genproof-genlayer/
- Repository URL: https://github.com/TOPvn1111/genproof-genlayer
- Contract Addresses: 0x3711A6A4d155fAa26388Da38937C29f336473950
- Explorer: https://explorer-studio.genlayer.com/address/0x3711A6A4d155fAa26388Da38937C29f336473950

## Notes for reviewer
- Contract source: contracts/genproof.py
- Core methods: create_quest, verify_proof, get_quest, get_verdict
- The contract fetches the submitted proof URL inside the non-deterministic
  block and validators independently re-check the same evidence before
  agreeing with the leader verdict.
- Verdicts are strict JSON with approved/score/reason; approval requires
  score >= 70 and every criterion clearly satisfied.

## Verified deployment evidence
- Network: GenLayer Studio (hosted Studionet), Full Consensus
- Contract: 0x3711A6A4d155fAa26388Da38937C29f336473950
- Explorer: https://explorer-studio.genlayer.com/address/0x3711A6A4d155fAa26388Da38937C29f336473950
- Deploy tx: 0xabb350729440956ebd748bba9179dcbca8c3e3e06b24a0cfb6f32937d57a50d1
- Negative case: quest 1 required AI consensus wording; docs proof scored 60/100 and was rejected with a stored reason.
- Approved case: quest 2 / verdict 2 scored 100/100 and was approved with a stored reason.
- Create quest 2 tx: 0xdae621627e4105eab2113ced96378be1c86dbfb8d39a68bf6abceaf93a9319df
- Verify proof 2 tx: 0xe479b3f162f1a056000312feb388b3dba34f0fa7476be4e016fb128790a61960
