import crypto from 'crypto';

// Use a fallback for dev if ENCRYPTION_KEY is missing, but warn in logs.
const ALGORITHM = 'aes-256-gcm';
const KEY_HEX = process.env.ENCRYPTION_KEY || '0000000000000000000000000000000000000000000000000000000000000000'; // 32 bytes hex
const KEY = Buffer.from(KEY_HEX, 'hex');

if (process.env.NODE_ENV === 'production' && !process.env.ENCRYPTION_KEY) {
  console.warn('WARNING: ENCRYPTION_KEY not set in production. Using insecure default.');
}

export function encryptField(text: string): string {
  if (!text) return '';
  const iv = crypto.randomBytes(12); // GCM standard IV size
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag().toString('hex');

  // Format: IV:AuthTag:EncryptedData
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decryptField(encryptedText: string): string {
  if (!encryptedText) return '';
  const parts = encryptedText.split(':');
  if (parts.length !== 3) {
      // Return original text if not encrypted or malformed (fallback)
      return encryptedText;
  }

  const [ivHex, authTagHex, encryptedHex] = parts;

  try {
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      KEY,
      Buffer.from(ivHex, 'hex')
    );

    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    console.error('Decryption failed:', error);
    return '[Decryption Error]';
  }
}
