/**
 * Encryption Key Service
 * 
 * Manages the SQLCipher encryption key using expo-secure-store.
 * Key is generated once and stored in Android Keystore.
 */

import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const KEY_ALIAS = 'moneystack_db_key';
const KEY_LENGTH = 32; // 256-bit key

class EncryptionKeyService {
    private cachedKey: string | null = null;

    /**
     * Get or create the database encryption key.
     */
    async getOrCreateKey(): Promise<string> {
        if (this.cachedKey) return this.cachedKey;

        let key = await SecureStore.getItemAsync(KEY_ALIAS);

        if (!key) {
            key = await this.generateSecureKey();
            await SecureStore.setItemAsync(KEY_ALIAS, key, {
                keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
            });
            console.log('EncryptionKeyService: New key generated');
        }

        this.cachedKey = key;
        return key;
    }

    private async generateSecureKey(): Promise<string> {
        const randomBytes = await Crypto.getRandomBytesAsync(KEY_LENGTH);
        return Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    }

    clearCache(): void {
        this.cachedKey = null;
    }
}

export const encryptionKeyService = new EncryptionKeyService();
