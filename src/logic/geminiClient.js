import { Platform } from 'react-native';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { API_BASE_URL, markAiEngineWarm } from '../config/api.js';

const API_URL = API_BASE_URL;
const BACKEND_URL = `${API_URL}/api/vertex`;

/**
 * Converts a data: or blob: URI to a Web Blob object safely across all browsers.
 */
async function uriToBlob(uri) {
  if (!uri) throw new Error('Empty URI provided');
  
  if (uri.startsWith('data:')) {
    const parts = uri.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  const response = await fetch(uri);
  return await response.blob();
}

export async function fetchEmbeddingFromVertexAI(imageUri, hint) {
  console.log(`[DINOv2 AI] Forwarding image payload to backend route: ${BACKEND_URL}`);
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000); // 45-second timeout to allow container cold-boot wakeups

    let targetUri = imageUri;
    
    // Attempt resizing/compressing image if manipulator is supported
    try {
      console.log(`[DINOv2 AI] Resizing image for optimal upload speed (max width 512px, 80% JPEG)...`);
      const manipulatedImage = await manipulateAsync(
        imageUri,
        [{ resize: { width: 512 } }],
        { compress: 0.8, format: SaveFormat.JPEG }
      );
      if (manipulatedImage && manipulatedImage.uri) {
        targetUri = manipulatedImage.uri;
        console.log(`[DINOv2 AI] Image resized successfully: ${manipulatedImage.width}x${manipulatedImage.height}`);
      }
    } catch (manipErr) {
      console.warn(`[DINOv2 AI] Image manipulator fallback (using original URI):`, manipErr.message);
    }

    const formData = new FormData();

    if (Platform.OS === 'web') {
      console.log(`[DINOv2 AI Web] Converting URI to binary Blob...`);
      const blob = await uriToBlob(targetUri);
      const sizeKB = (blob.size / 1024).toFixed(1);
      console.log(`[DINOv2 AI Web] Final payload size: ${sizeKB} KB (Target: <100 KB)`);
      formData.append('image', blob, 'flower.jpg');
    } else {
      console.log(`[DINOv2 AI Native] Preparing file payload for SDK 57...`);
      
      // In SDK 57 / React Native 0.86, fetch() / Blob handles file URIs seamlessly:
      let attached = false;
      try {
        const fileResponse = await fetch(targetUri);
        const fileBlob = await fileResponse.blob();
        if (fileBlob && fileBlob.size > 0) {
          formData.append('image', fileBlob, 'flower.jpg');
          attached = true;
          console.log(`[DINOv2 AI Native] Attached via Blob: ${(fileBlob.size / 1024).toFixed(1)} KB`);
        }
      } catch (blobErr) {
        console.warn(`[DINOv2 AI Native] Blob conversion fallback:`, blobErr.message);
      }

      if (!attached) {
        // Fallback to normalized file object for iOS and Android
        const cleanUri = Platform.OS === 'android' ? targetUri : targetUri.replace('file://', '');
        formData.append('image', {
          uri: cleanUri,
          name: 'flower.jpg',
          type: 'image/jpeg'
        });
        console.log(`[DINOv2 AI Native] Prepared target URI: ${cleanUri}`);
      }
    }

    console.log(`[DINOv2 AI] Sending POST request to Cloud Run backend...`);
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error(`[DINOv2 AI] Backend returned status ${response.status}: ${errText}`);
      return null;
    }

    const data = await response.json();
    markAiEngineWarm();
    console.log(`\n========================================`);
    console.log(`>>> FAISS TOP SCORE: ${data?.top_score} <<<`);
    console.log(`>>> BEST MATCH ID: ${data?.matchedFlower?.id} - ${data?.matchedFlower?.mothers_name || data?.matchedFlower?.botanical_name} <<<`);
    console.log(`========================================\n`);
    console.log(`[DINOv2 AI] Cloud Run response received successfully:`, JSON.stringify(data));
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      console.warn(`[DINOv2 AI] Request timed out after 10 seconds.`);
      return { isTimeout: true, error: 'Request timed out' };
    } else {
      console.error(`[DINOv2 AI] Error hitting Cloud Run backend:`, err.message || err);
    }
    return null;
  }
}
