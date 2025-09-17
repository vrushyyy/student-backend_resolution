import CryptoJS from "crypto-js";

const BACKEND_KEY = process.env.BACKEND_ENC_KEY || "a27bfdbeefc1a5b435aebae6e34dc64d744dc36545c3dbcd6b2d63b7a2b5e5d3";
export const encryptLevel2 = (alreadyEncryptedData: string): string => {
  try {
    const doubleEncrypted = CryptoJS.AES.encrypt(alreadyEncryptedData, BACKEND_KEY).toString();
    console.log('🔐 Backend Level 2 Encryption applied');
    return doubleEncrypted;
  } catch (error) {
    console.error('❌ Backend encryption failed:', error);
    throw new Error('Backend encryption failed');
  }
};
export const decryptLevel2 = (doubleEncryptedData: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(doubleEncryptedData, BACKEND_KEY);
    const singleEncrypted = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!singleEncrypted) {
      throw new Error('Failed to decrypt - invalid key or corrupted data');
    }
    
    console.log('🔓 Backend Level 2 Decryption applied (still encrypted for frontend)');
    return singleEncrypted;
  } catch (error) {
    console.error('❌ Backend decryption failed:', error);
    throw new Error('Backend decryption failed');
  }
};

export const encryptData = encryptLevel2;
export const decryptData = decryptLevel2;