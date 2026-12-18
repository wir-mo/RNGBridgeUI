import axios from "axios";

const REPOSITORY = "enwi/RNGBridgeDoc";
// Release files can't be downloaded by other websites, files inside of the repository can
const FILE_PATH = "webinstaller/firmware/RNGBridge.bin";
// Software up to this version only supports a single device type and is not available at FILE_PATH
const LAST_UNSUPPORTED_VERSION = "2.12.0";
// First byte of every ESP8266 binary
const MAGIC_BYTE = 0xe9;

export const RELEASES_PAGE = `https://github.com/${REPOSITORY}/releases`;

/**
 * Compares two versions like 2.12.0
 * @param {String} a - First version
 * @param {String} b - Second version
 * @return {Number} Positive if a is newer, negative if b is newer, otherwise 0
 */
export function compare_versions(a, b) {
    const parse = (version) => version.split(/[.-]/).map((v) => parseInt(v));
    const [left, right] = [parse(a), parse(b)];
    for (let i = 0; i < 3; ++i) {
        const difference = (left[i] || 0) - (right[i] || 0);
        if (difference !== 0) {
            return difference;
        }
    }
    return 0;
}

/**
 * Requests all releases which can be installed by the UI
 * @return {Promise<Array>} Releases, newest first
 */
export async function fetch_releases() {
    const { data } = await axios.get(
        `https://api.github.com/repos/${REPOSITORY}/releases?per_page=50`
    );
    return data
        .filter(
            ({ draft, tag_name }) =>
                !draft &&
                /^\d+\.\d+\.\d+/.test(tag_name) &&
                compare_versions(tag_name, LAST_UNSUPPORTED_VERSION) > 0
        )
        .map((release) => ({
            version: release.tag_name,
            prerelease: release.prerelease,
            date: release.published_at,
            notes: release.body ?? "",
        }))
        .sort((a, b) => compare_versions(b.version, a.version));
}

/**
 * Downloads the software of a release
 * @param {String} version - Version of the release
 * @param {Function} onProgress - Gets called with the progress in percent
 * @return {Promise<Blob>} Software binary
 */
export async function download_release(version, onProgress) {
    const { data, status } = await axios.get(
        `https://raw.githubusercontent.com/${REPOSITORY}/${encodeURIComponent(version)}/${FILE_PATH}`,
        {
            responseType: "blob",
            validateStatus: (code) => code === 200 || code === 404,
            onDownloadProgress: ({ progress }) =>
                onProgress((progress ?? 0) * 100),
        }
    );
    if (status === 404) {
        throw new Error(`There is no software binary for version ${version}`);
    }
    const [firstByte] = new Uint8Array(await data.slice(0, 1).arrayBuffer());
    if (firstByte !== MAGIC_BYTE) {
        throw new Error("The downloaded file is not a valid software binary");
    }
    return data;
}
