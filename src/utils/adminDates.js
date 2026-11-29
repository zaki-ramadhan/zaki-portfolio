export const getLatestUpdatedId = (items = []) => {
    if (!Array.isArray(items) || items.length === 0) return null;

    let latestId = null;
    let latestTs = 0;

    for (const item of items) {
        const rawDate = item?.updatedAt || item?.createdAt;
        if (!rawDate || !item?.id) continue;
        const ts = new Date(rawDate).getTime();
        if (!Number.isNaN(ts) && ts >= latestTs) {
            latestTs = ts;
            latestId = item.id;
        }
    }

    return latestId;
};

