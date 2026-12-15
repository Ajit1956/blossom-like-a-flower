import { fetchEmbeddingFromVertexAI } from './geminiClient.js';

export const NOT_A_FLOWER_THRESHOLD = 0.22;
export const LOW_CONFIDENCE_THRESHOLD = 0.35;

export async function identifyFlowerFromUri(uri, hint) {
  try {
    const vertexResult = await fetchEmbeddingFromVertexAI(uri, hint);
    if (!vertexResult) return null;

    if (vertexResult.isTimeout) {
      return {
        isTimeout: true,
        message: "Connection timed out. Please check your network connection and try again."
      };
    }

    const topScore = vertexResult.top_score !== undefined ? Number(vertexResult.top_score) : null;

    // Hard cutoff: below 0.22 is definitely not a flower (e.g. floor, table, saree, room)
    if (topScore !== null && topScore < NOT_A_FLOWER_THRESHOLD) {
      console.log(`[DINOv2] Snapped object is below flower threshold: ${topScore.toFixed(4)} < ${NOT_A_FLOWER_THRESHOLD}`);
      return {
        isNotFlower: true,
        top_score: topScore,
        message: "No flower detected in this photo. Please aim directly at a flower blossom."
      };
    }

    // Flag low confidence if between 0.22 and 0.35 (e.g. taken from distance)
    const isLowConfidence = topScore !== null && topScore < LOW_CONFIDENCE_THRESHOLD;
    vertexResult.isLowConfidence = isLowConfidence;

    if (vertexResult.isNoMatch || vertexResult.no_match) {
      return { isNoMatch: true, top_score: topScore, matchedFlower: vertexResult.matchedFlower, message: vertexResult.message || "Flower not in the list." };
    }

    if (vertexResult.matchedFlower) {
      const fid = String(vertexResult.matchedFlower.id || '');
      const name = String(vertexResult.matchedFlower.mothers_name || vertexResult.matchedFlower.name || '').toLowerCase();

      // Check if matched flower is an N-vector (e.g. N1, N2) or flagged as non-list
      if (
        fid.toUpperCase().startsWith('N') || 
        vertexResult.matchedFlower.is_no_match || 
        name.includes('not in the list')
      ) {
        console.log(`[DINOv2 N-Vector Match]: Matched non-list vector ID ${fid} - returning 'Flower not in the list.'`);
        return { isNoMatch: true, top_score: topScore, matchedFlower: vertexResult.matchedFlower, message: "Flower not in the list." };
      }

      console.log('[DINOv2 Matched Flower]:', vertexResult.matchedFlower.botanical_name || vertexResult.matchedFlower.mothers_name);
      return vertexResult;
    }

    if (vertexResult.error) {
      return { isNoMatch: true, top_score: topScore, message: vertexResult.error || "Flower not in the list." };
    }

    return { isNoMatch: true, top_score: topScore, message: "Flower not in the list." };
  } catch (err) {
    console.error('[DINOv2 AI API] Failed:', err);
    return null;
  }
}

