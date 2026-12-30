// Exact record-ID extraction for finalized GenLayer write transactions.
//
// GenProof's write methods return the newly-created sequential ID as a
// string. The finalized receipt's leader entry carries that return value in
// consensus_data.leader_receipt[].result. This module is deliberately
// fail-closed: if the return value cannot be decoded unambiguously, it
// throws. It never scans old records and never matches by sender/inputs.

function normalizeReturnedId(value) {
  if (typeof value === 'bigint') value = value.toString();
  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value) || value <= 0) return null;
    return String(value);
  }
  if (typeof value !== 'string') return null;

  let text = value.trim();
  // Studionet's simplified receipt renders a returned string as "\"201\"".
  if (text.startsWith('"') && text.endsWith('"')) {
    try {
      const parsed = JSON.parse(text);
      if (typeof parsed !== 'string' && typeof parsed !== 'number') return null;
      text = String(parsed).trim();
    } catch {
      return null;
    }
  }
  if (!/^[1-9][0-9]*$/.test(text)) return null;
  return text;
}

function bytesFromEncoded(value) {
  if (Array.isArray(value)) {
    if (!value.every((byte) => Number.isInteger(byte) && byte >= 0 && byte <= 255)) return null;
    return Uint8Array.from(value);
  }
  if (value instanceof Uint8Array) return value;
  if (typeof value !== 'string' || value.length === 0) return null;

  if (/^0x[0-9a-fA-F]+$/.test(value) && value.length % 2 === 0) {
    const bytes = new Uint8Array((value.length - 2) / 2);
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Number.parseInt(value.slice(2 + i * 2, 4 + i * 2), 16);
    }
    return bytes;
  }

  // Browser and Node both expose atob in supported runtimes.
  try {
    const binary = atob(value);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function decodeCalldataId(bytes, decodeCalldata) {
  if (!bytes || typeof decodeCalldata !== 'function') return null;
  const candidates = [bytes];
  // Full Studionet leader results are status-prefixed: 0x00 = return,
  // followed by GenLayer calldata. Simplified payload.raw omits the status.
  if (bytes.length > 1 && bytes[0] === 0) candidates.unshift(bytes.subarray(1));
  for (const candidate of candidates) {
    try {
      const id = normalizeReturnedId(decodeCalldata(candidate));
      if (id) return id;
    } catch {
      // Try the next representation; ambiguity is handled by the caller.
    }
  }
  return null;
}

function idFromLeaderResult(result, decodeCalldata) {
  if (result === null || result === undefined) return null;

  if (typeof result === 'object') {
    if (result.status && result.status !== 'return') return null;
    const payload = result.payload;
    if (payload && typeof payload === 'object') {
      const readableId = normalizeReturnedId(payload.readable);
      const rawId = decodeCalldataId(bytesFromEncoded(payload.raw), decodeCalldata);
      if (readableId && rawId && readableId !== rawId) {
        throw new Error(`Finalized receipt return value is ambiguous (${readableId} vs ${rawId}).`);
      }
      if (readableId || rawId) return readableId || rawId;
    }
    const payloadId = normalizeReturnedId(payload);
    if (payloadId) return payloadId;
    return decodeCalldataId(bytesFromEncoded(result.raw), decodeCalldata);
  }

  const directId = normalizeReturnedId(result);
  if (directId) return directId;
  return decodeCalldataId(bytesFromEncoded(result), decodeCalldata);
}

export function extractReturnedRecordId(receipt, decodeCalldata) {
  const leaders = receipt?.consensus_data?.leader_receipt;
  if (!Array.isArray(leaders) || leaders.length === 0) {
    throw new Error('Finalized receipt did not include a leader receipt with the returned record ID. No old-record scan was attempted.');
  }

  const ids = new Set();
  for (const entry of leaders) {
    const isLeader = !entry?.mode || entry.mode === 'leader';
    const succeeded = !entry?.execution_result || entry.execution_result === 'SUCCESS';
    if (!isLeader || !succeeded) continue;
    const id = idFromLeaderResult(entry.result, decodeCalldata);
    if (id) ids.add(id);
  }

  if (ids.size === 0) {
    throw new Error('Finalized leader receipt did not contain a decodable returned record ID. No old-record scan was attempted.');
  }
  if (ids.size > 1) {
    throw new Error(`Finalized receipt contained multiple returned record IDs (${[...ids].join(', ')}); refusing to guess.`);
  }
  return [...ids][0];
}

export async function resolveFinalizedRecord({ receipt, decodeCalldata, readRecord }) {
  const recordId = extractReturnedRecordId(receipt, decodeCalldata);
  const record = await readRecord(recordId);
  if (!record) {
    throw new Error(`Finalized transaction returned record ID ${recordId}, but reading that exact ID returned no record.`);
  }
  if (String(record.id) !== recordId) {
    throw new Error(`Finalized transaction returned record ID ${recordId}, but the exact-ID read returned record ${record.id}; refusing to display a mismatched record.`);
  }
  return { recordId, record };
}

export const __test = { normalizeReturnedId };
