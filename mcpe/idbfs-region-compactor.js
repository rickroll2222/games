'use strict';

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.MCPERegionCompactor = api;
})(typeof window !== 'undefined' ? window : null, function () {
    const SECTOR_BYTES = 4096;
    const HEADER_ENTRIES = 1024;
    const HEADER_BYTES = SECTOR_BYTES;
    const COMPRESSION_MAGIC = 0x315a4349;
    const COMPRESSION_GUARD = 0xcea5bcb6;
    const COMPRESSION_HEADER_BYTES = 12;
    const IDBFS_STORE_NAME = 'FILE_DATA';
    const DEFAULT_DATABASES = ['/home/webuser/game', '/home/webuser/minecraft'];
    const MANIFEST_KEY = 'mcpe_compacted_infinite_regions_v1';
    const MAX_MANIFEST_ENTRIES = 4096;

    function asUint8Array(value) {
        if (value instanceof Uint8Array) return value;
        if (value instanceof ArrayBuffer) return new Uint8Array(value);
        if (ArrayBuffer.isView(value)) {
            return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        }
        return null;
    }

    function isInfiniteRegionPath(path) {
        return /\/region\/r(?:8)?\.-?\d+\.-?\d+\.dat$/.test(String(path || ''));
    }

    function isCompressedPayload(payload) {
        if (!payload || payload.length < COMPRESSION_HEADER_BYTES) return false;
        const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
        return view.getUint32(0, false) === COMPRESSION_MAGIC &&
            view.getUint32(4, false) === COMPRESSION_GUARD &&
            view.getUint32(8, false) > 0;
    }

    function makeCompressionEnvelope(raw, compressed) {
        const encoded = new Uint8Array(COMPRESSION_HEADER_BYTES + compressed.length);
        const view = new DataView(encoded.buffer);
        view.setUint32(0, COMPRESSION_MAGIC, false);
        view.setUint32(4, COMPRESSION_GUARD, false);
        view.setUint32(8, raw.length, false);
        encoded.set(compressed, COMPRESSION_HEADER_BYTES);
        return encoded;
    }

    function readRegionAllocations(source) {
        if (!source || source.length < HEADER_BYTES) {
            return { ok: false, reason: 'region header is missing' };
        }
        const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
        const physicalSectors = Math.floor(source.length / SECTOR_BYTES);
        if (physicalSectors < 1) {
            return { ok: false, reason: 'region has no physical sectors' };
        }

        const occupied = new Uint8Array(physicalSectors);
        occupied[0] = 1;
        const allocations = [];
        for (let index = 0; index < HEADER_ENTRIES; index++) {
            const packed = view.getInt32(index * 4, true);
            const sector = packed >>> 8;
            const count = packed & 0xff;
            if (sector === 0 && count === 0) continue;
            if (sector < 1 || count < 1 || sector + count > physicalSectors) {
                return { ok: false, reason: 'region allocation is outside the file' };
            }
            for (let current = sector; current < sector + count; current++) {
                if (occupied[current]) {
                    return { ok: false, reason: 'region allocations overlap' };
                }
                occupied[current] = 1;
            }

            const offset = sector * SECTOR_BYTES;
            const storedLength = view.getInt32(offset, true);
            if (storedLength < 4 || storedLength > count * SECTOR_BYTES) {
                return { ok: false, reason: 'region chunk length is invalid' };
            }
            allocations.push({
                index,
                payload: source.subarray(offset + 4, offset + storedLength)
            });
        }
        return { ok: true, allocations };
    }

    async function compactRegionBytes(contents, compressPayload) {
        const source = asUint8Array(contents);
        if (!source || typeof compressPayload !== 'function') {
            return { ok: false, changed: false, reason: 'unsupported region input' };
        }
        const parsed = readRegionAllocations(source);
        if (!parsed.ok) {
            return { ok: false, changed: false, reason: parsed.reason };
        }

        const chunks = [];
        let nextSector = 1;
        let changed = false;
        let rawChunks = 0;
        let compressedChunks = 0;
        for (const allocation of parsed.allocations) {
            let payload = allocation.payload;
            if (isCompressedPayload(payload)) {
                compressedChunks++;
            } else {
                rawChunks++;
                const compressed = asUint8Array(await compressPayload(payload));
                if (compressed) {
                    const encoded = makeCompressionEnvelope(payload, compressed);
                    if (encoded.length < payload.length) {
                        payload = encoded;
                        compressedChunks++;
                        changed = true;
                    }
                }
            }

            const storedLength = payload.length + 4;
            const sectorCount = Math.ceil(storedLength / SECTOR_BYTES);
            if (sectorCount < 1 || sectorCount > 255) {
                return { ok: false, changed: false, reason: 'compacted chunk exceeds the region format' };
            }
            chunks.push({
                index: allocation.index,
                payload,
                storedLength,
                sector: nextSector,
                sectorCount
            });
            nextSector += sectorCount;
        }

        const compacted = new Uint8Array(nextSector * SECTOR_BYTES);
        const compactedView = new DataView(compacted.buffer);
        for (const chunk of chunks) {
            compactedView.setInt32(
                chunk.index * 4,
                (chunk.sector << 8) | chunk.sectorCount,
                true
            );
            const offset = chunk.sector * SECTOR_BYTES;
            compactedView.setInt32(offset, chunk.storedLength, true);
            compacted.set(chunk.payload, offset + 4);
        }

        if (compacted.length !== source.length) changed = true;
        return {
            ok: true,
            changed,
            bytes: changed ? compacted : source,
            bytesBefore: source.length,
            bytesAfter: compacted.length,
            rawChunks,
            compressedChunks
        };
    }

    async function compressWithBrowserStream(bytes, environment) {
        const CompressionStreamCtor = environment.CompressionStream;
        const BlobCtor = environment.Blob;
        const ResponseCtor = environment.Response;
        const stream = new BlobCtor([bytes]).stream()
            .pipeThrough(new CompressionStreamCtor('deflate'));
        return new Uint8Array(await new ResponseCtor(stream).arrayBuffer());
    }

    function requestResult(request) {
        return new Promise(function (resolve, reject) {
            request.onsuccess = function () { resolve(request.result); };
            request.onerror = function () { reject(request.error || new Error('IndexedDB request failed')); };
        });
    }

    function transactionComplete(transaction) {
        return new Promise(function (resolve, reject) {
            transaction.oncomplete = function () { resolve(); };
            transaction.onabort = function () {
                reject(transaction.error || new Error('IndexedDB transaction aborted'));
            };
            transaction.onerror = function () {
                reject(transaction.error || new Error('IndexedDB transaction failed'));
            };
        });
    }

    function openExistingDatabase(indexedDB, name) {
        return new Promise(function (resolve) {
            let created = false;
            let request;
            try {
                request = indexedDB.open(name);
            } catch (_error) {
                resolve(null);
                return;
            }
            request.onupgradeneeded = function (event) {
                if (event.oldVersion === 0) {
                    created = true;
                    try { request.transaction.abort(); } catch (_error) { }
                }
            };
            request.onsuccess = function () {
                const database = request.result;
                if (created || !database.objectStoreNames.contains(IDBFS_STORE_NAME)) {
                    try { database.close(); } catch (_error) { }
                    resolve(null);
                    return;
                }
                resolve(database);
            };
            request.onerror = function () {
                if (request.error && request.error.name !== 'AbortError') {
                    console.warn('[Storage] Could not inspect saved worlds:', request.error);
                }
                resolve(null);
            };
        });
    }

    async function listRegionRecords(database) {
        const transaction = database.transaction([IDBFS_STORE_NAME], 'readonly');
        const completed = transactionComplete(transaction);
        const store = transaction.objectStore(IDBFS_STORE_NAME);
        if (!store.indexNames.contains('timestamp')) return [];
        const index = store.index('timestamp');
        const records = [];
        await new Promise(function (resolve, reject) {
            const request = index.openKeyCursor();
            request.onsuccess = function (event) {
                const cursor = event.target.result;
                if (!cursor) {
                    resolve();
                    return;
                }
                if (isInfiniteRegionPath(cursor.primaryKey)) {
                    records.push({
                        path: String(cursor.primaryKey),
                        timestamp: Number(cursor.key)
                    });
                }
                cursor.continue();
            };
            request.onerror = function () {
                reject(request.error || new Error('Could not list saved regions'));
            };
        });
        await completed;
        return records;
    }

    async function readRecord(database, path) {
        const transaction = database.transaction([IDBFS_STORE_NAME], 'readonly');
        const completed = transactionComplete(transaction);
        const result = await requestResult(
            transaction.objectStore(IDBFS_STORE_NAME).get(path)
        );
        await completed;
        return result;
    }

    async function writeRecord(database, path, entry) {
        const transaction = database.transaction([IDBFS_STORE_NAME], 'readwrite');
        const completed = transactionComplete(transaction);
        transaction.objectStore(IDBFS_STORE_NAME).put(entry, path);
        await completed;
    }

    function readManifest(storage) {
        try {
            const parsed = JSON.parse(storage.getItem(MANIFEST_KEY) || '{}');
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            const entries = Object.entries(parsed);
            if (entries.length > MAX_MANIFEST_ENTRIES) return {};
            return parsed;
        } catch (_error) {
            return {};
        }
    }

    function writeManifest(storage, manifest) {
        try {
            const entries = Object.entries(manifest);
            const bounded = entries.length <= MAX_MANIFEST_ENTRIES
                ? manifest
                : Object.fromEntries(entries.slice(entries.length - MAX_MANIFEST_ENTRIES));
            storage.setItem(MANIFEST_KEY, JSON.stringify(bounded));
        } catch (_error) {
            // Compaction remains safe without the performance-only manifest.
        }
    }

    async function compactPersistedRegions(options) {
        const environment = options && options.environment
            ? options.environment
            : (typeof window !== 'undefined' ? window : {});
        const indexedDB = environment.indexedDB;
        const storage = environment.localStorage;
        if (!indexedDB || !storage || typeof environment.CompressionStream !== 'function' ||
            typeof environment.Blob !== 'function' || typeof environment.Response !== 'function') {
            return { supported: false, filesCompacted: 0, bytesFreed: 0 };
        }

        const databaseNames = options && Array.isArray(options.databaseNames)
            ? options.databaseNames
            : DEFAULT_DATABASES;
        const manifest = readManifest(storage);
        const stats = {
            supported: true,
            filesChecked: 0,
            filesCompacted: 0,
            chunksCompressed: 0,
            bytesFreed: 0,
            errors: 0
        };

        for (const databaseName of databaseNames) {
            const database = await openExistingDatabase(indexedDB, databaseName);
            if (!database) continue;
            try {
                const records = await listRegionRecords(database);
                for (const record of records) {
                    const manifestId = databaseName + '\n' + record.path;
                    if (manifest[manifestId] === record.timestamp) continue;
                    stats.filesChecked++;
                    try {
                        const entry = await readRecord(database, record.path);
                        const contents = entry && asUint8Array(entry.contents);
                        if (!contents) {
                            stats.errors++;
                            continue;
                        }
                        const result = await compactRegionBytes(contents, function (payload) {
                            return compressWithBrowserStream(payload, environment);
                        });
                        if (!result.ok) {
                            stats.errors++;
                            continue;
                        }
                        if (result.changed) {
                            const replacement = Object.assign({}, entry, { contents: result.bytes });
                            await writeRecord(database, record.path, replacement);
                            stats.filesCompacted++;
                            stats.chunksCompressed += result.compressedChunks;
                            stats.bytesFreed += Math.max(0, result.bytesBefore - result.bytesAfter);
                        }
                        manifest[manifestId] = record.timestamp;
                        writeManifest(storage, manifest);
                    } catch (error) {
                        stats.errors++;
                        console.warn(
                            '[Storage] Infinite region compaction skipped:',
                            error && error.message ? error.message : error
                        );
                    }
                }
            } finally {
                try { database.close(); } catch (_error) { }
            }
        }
        return stats;
    }

    return Object.freeze({
        COMPRESSION_GUARD,
        COMPRESSION_HEADER_BYTES,
        COMPRESSION_MAGIC,
        HEADER_BYTES,
        SECTOR_BYTES,
        compactPersistedRegions,
        compactRegionBytes,
        isCompressedPayload,
        isInfiniteRegionPath,
        readRegionAllocations
    });
});
