import airportsData from './airports.json' with { type: 'json' };

export const airports = airportsData;

/**
 * Fast search through global airports with tiered relevance scoring.
 * @param {string} query Search string (airport code, city, name, or country)
 * @param {number} limit Maximum results to return (default 40)
 * @returns {Array} Sorted list of matching airport objects
 */
export function searchAirports(query, limit = 40) {
    if (!query || typeof query !== 'string' || !query.trim()) {
        return [];
    }

    const q = query.toLowerCase().trim();

    const exactCode = [];
    const startsCode = [];
    const startsCity = [];
    const startsName = [];
    const containsOther = [];

    for (let i = 0; i < airports.length; i++) {
        const a = airports[i];
        const code = a.code ? a.code.toLowerCase() : '';
        const city = a.city ? a.city.toLowerCase() : '';
        const name = a.name ? a.name.toLowerCase() : '';
        const country = a.country ? a.country.toLowerCase() : '';

        if (code === q) {
            exactCode.push(a);
        } else if (code.startsWith(q)) {
            startsCode.push(a);
        } else if (city.startsWith(q)) {
            startsCity.push(a);
        } else if (name.startsWith(q)) {
            startsName.push(a);
        } else if (city.includes(q) || name.includes(q) || country.includes(q) || code.includes(q)) {
            containsOther.push(a);
        }

        // Early exit when we have more than enough quality candidates
        if (exactCode.length + startsCode.length + startsCity.length + startsName.length >= limit * 2) {
            break;
        }
    }

    return [...exactCode, ...startsCode, ...startsCity, ...startsName, ...containsOther].slice(0, limit);
}

export default airports;
