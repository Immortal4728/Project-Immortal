const sessionCache = new Map<string, { data: any; timestamp: number }>();

export function getStudentSessionCache(key: string, ttlMs: number) {
    const cached = sessionCache.get(key);
    if (cached && Date.now() - cached.timestamp < ttlMs) {
        return cached.data;
    }
    return null;
}

export function setStudentSessionCache(key: string, data: any) {
    sessionCache.set(key, { data, timestamp: Date.now() });
}

export function invalidateStudentSessionCache(email?: string, orderId?: string) {
    if (email && orderId) {
        sessionCache.delete(`${email}:${orderId}`);
        return;
    }
    sessionCache.clear();
}

