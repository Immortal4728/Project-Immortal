interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const SUBMISSIONS_PAGE1_TTL = 15_000;
let page1Cache: CacheEntry<any> | null = null;

export function getSubmissionsPage1Cache() {
    if (page1Cache && Date.now() - page1Cache.timestamp < SUBMISSIONS_PAGE1_TTL) {
        return page1Cache.data;
    }
    return null;
}

export function setSubmissionsPage1Cache(data: any) {
    page1Cache = { data, timestamp: Date.now() };
}

export function invalidateSubmissionsPage1Cache() {
    page1Cache = null;
}

