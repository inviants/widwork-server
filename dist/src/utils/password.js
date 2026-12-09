import argon2 from "argon2";
// Hash password using Argon2id
export async function hashPassword(password) {
    return argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    });
}
// Verify password
export async function verifyPassword(password, passwordHash) {
    try {
        return await argon2.verify(passwordHash, password);
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=password.js.map