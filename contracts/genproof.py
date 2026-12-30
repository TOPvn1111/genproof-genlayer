# v0.4.0
# { "Depends": "py-genlayer:kzybg95x1gn21dw72m7hyg0maaap04n4nx55j9yt6fkdqxtz6bz0" }

import genlayer as gl
from genlayer.types import *
import json


class GenProof(gl.contract.Contract):
    """AI quest-proof verifier for community / airdrop tasks.

    A quest creator stores a task and its acceptance criteria. A participant
    submits a public proof URL. Validators fetch the proof page, ask an LLM
    whether the evidence satisfies the criteria, and reach consensus on a
    strict JSON verdict: approved / rejected, score 0-100, and a short reason.

    Both write methods return the newly-created sequential ID. Clients must
    use that finalized return value to read the exact record; they must not
    scan historical IDs or match by sender/inputs.
    """

    quests: gl.storage.TreeMap[str, str]
    verdicts: gl.storage.TreeMap[str, str]
    quest_count: u256
    verdict_count: u256

    def __init__(self):
        self.quest_count = u256(0)
        self.verdict_count = u256(0)

    @gl.public.write
    def create_quest(self, title: str, criteria: str, reward_points: u256) -> str:
        quest_id = str(int(self.quest_count) + 1)
        self.quest_count = u256(int(self.quest_count) + 1)
        self.quests[quest_id] = json.dumps({
            "id": quest_id,
            "title": title,
            "criteria": criteria,
            "reward_points": int(reward_points),
            "creator": str(gl.message.sender_address),
        })
        return quest_id

    @gl.public.view
    def get_quest(self, quest_id: str) -> str:
        return self.quests.get(quest_id, "")

    @gl.public.view
    def get_verdict(self, verdict_id: str) -> str:
        return self.verdicts.get(verdict_id, "")

    @gl.public.write
    def verify_proof(self, quest_id: str, participant: str, proof_url: str) -> str:
        quest_raw = self.quests.get(quest_id, "")
        if quest_raw == "":
            raise Exception("Quest not found")
        quest = json.loads(quest_raw)
        title = quest["title"]
        criteria = quest["criteria"]
        url = proof_url

        def leader():
            page = gl.nondet.web.render(url, mode="text")
            prompt = f"""
You are verifying a community quest submission.

Quest title: {title}
Acceptance criteria: {criteria}
Participant: {participant}
Proof URL: {url}

Fetched proof page text (may be truncated):
{page[:6000]}

Decide only from the fetched evidence. If the page does not clearly prove
the criteria, reject. Return ONLY valid JSON with this exact shape:
{{"approved": true, "score": 0, "reason": "short reason"}}
score must be an integer from 0 to 100. approved must be true only when
score >= 70 and every required criterion is clearly satisfied.
"""
            raw = gl.nondet.exec_prompt(prompt)
            return raw

        def validator(leader_result) -> bool:
            if not isinstance(leader_result, gl.vm.Return):
                return False
            try:
                data = json.loads(leader_result.calldata)
            except Exception:
                return False
            if not isinstance(data.get("approved"), bool):
                return False
            score = data.get("score")
            if not isinstance(score, int) or score < 0 or score > 100:
                return False
            if data["approved"] and score < 70:
                return False
            if not isinstance(data.get("reason"), str) or len(data["reason"]) < 3:
                return False
            # Independently re-check the same public evidence.
            page = gl.nondet.web.render(url, mode="text")
            prompt = f"""
Quest title: {title}
Acceptance criteria: {criteria}
Participant: {participant}
Proof URL: {url}
Fetched proof page text:
{page[:6000]}

Leader verdict: {leader_result.calldata}
Return ONLY "AGREE" if the leader verdict is justified by the evidence,
otherwise return ONLY "DISAGREE".
"""
            check = gl.nondet.exec_prompt(prompt)
            return "AGREE" in check and "DISAGREE" not in check

        raw_verdict = gl.vm.run_nondet(leader, validator)
        verdict = json.loads(raw_verdict)

        verdict_id = str(int(self.verdict_count) + 1)
        self.verdict_count = u256(int(self.verdict_count) + 1)
        self.verdicts[verdict_id] = json.dumps({
            "id": verdict_id,
            "quest_id": quest_id,
            "participant": participant,
            "proof_url": proof_url,
            "approved": verdict["approved"],
            "score": verdict["score"],
            "reason": verdict["reason"],
            "submitter": str(gl.message.sender_address),
        })
        return verdict_id
