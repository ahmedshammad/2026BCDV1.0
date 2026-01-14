/**
 * Compute SHA-256 hash of a file (same as issuer)
 */
export async function computeFileHash(file, onProgress = null) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  if (onProgress) {
    onProgress(100);
  }
  
  return hashHex;
}