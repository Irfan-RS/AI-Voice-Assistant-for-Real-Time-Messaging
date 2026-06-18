// Client-side End-to-End Encryption (E2EE) using native Web Crypto API (AES-GCM)

export class EncryptionService {
  private static textToBuffer(text: string): Uint8Array {
    return new TextEncoder().encode(text);
  }

  private static bufferToText(buffer: ArrayBuffer): string {
    return new TextDecoder().decode(buffer);
  }

  private static bufferToBase64(buffer: ArrayBuffer): string {
    // Convert buffer to binary string, then base64
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static base64ToBuffer(base64: string): Uint8Array {
    const binary = atob(base64);
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      buffer[i] = binary.charCodeAt(i);
    }
    return buffer;
  }

  private static async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const baseKey = await window.crypto.subtle.importKey(
      "raw",
      this.textToBuffer(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );

    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  /**
   * Encrypts a string of text using AES-GCM with a PBKDF2 derived key.
   * @param text The plain text message.
   * @param secret The passcode or secret token.
   * @returns A base64 encoded string containing the salt, iv, and ciphertext.
   */
  public static async encrypt(text: string, secret: string): Promise<string> {
    if (!text) return "";
    try {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const key = await this.deriveKey(secret, salt);

      const encrypted = await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        key,
        this.textToBuffer(text)
      );

      // Package payload: salt (16 bytes) + iv (12 bytes) + ciphertext (variable)
      const payload = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      payload.set(salt, 0);
      payload.set(iv, salt.length);
      payload.set(new Uint8Array(encrypted), salt.length + iv.length);

      return "[E2EE]" + this.bufferToBase64(payload);
    } catch (err: any) {
      console.error("Encryption failed:", err);
      return `[Encryption Error: ${err.message}]`;
    }
  }

  /**
   * Decrypts a base64 payload created by encrypt().
   * @param ciphertextBase64 Salt + IV + Ciphertext encoded in base64.
   * @param secret The passcode or secret token.
   * @returns The decrypted plain text.
   */
  public static async decrypt(ciphertextBase64: string, secret: string): Promise<string> {
    if (!ciphertextBase64) return "";
    
    // If it does not start with our E2EE tag, it is a normal plain text message
    if (!ciphertextBase64.startsWith("[E2EE]")) {
      return ciphertextBase64;
    }

    // Strip our [E2EE] tag to extract the base64 payload
    const actualCiphertext = ciphertextBase64.substring(6);

    try {
      const payload = this.base64ToBuffer(actualCiphertext);
      if (payload.length < 28) {
        return ciphertextBase64; // Too short to be a valid cipher payload
      }

      const salt = payload.slice(0, 16);
      const iv = payload.slice(16, 28);
      const encryptedData = payload.slice(28);

      const key = await this.deriveKey(secret, salt);
      const decrypted = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        key,
        encryptedData
      );

      return this.bufferToText(decrypted);
    } catch (err) {
      console.error("Decryption failed:", err);
      return "🔒 Decryption failed (Incorrect passcode or key mismatch)";
    }
  }
}
