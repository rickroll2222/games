(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.MCPEWorldRecovery = api;
})(typeof window !== 'undefined' ? window : null, function () {
    'use strict';

    const STORE_NAME = 'FILE_DATA';
    const DATABASE_NAMES = Object.freeze([
        '/home/webuser/game',
        '/home/webuser/minecraft'
    ]);
    const WORLD_LAYOUTS = Object.freeze([
        Object.freeze({
            id: 'current-primary',
            root: '/games/lol.karson/gameWorlds/',
            label: 'Current saves'
        }),
        Object.freeze({
            id: 'current-cache',
            root: '/cache/games/lol.karson/gameWorlds/',
            label: 'Current cached worlds'
        }),
        Object.freeze({
            id: 'legacy-primary',
            root: '/games/com.mojang/minecraftWorlds/',
            label: 'Legacy saves'
        }),
        Object.freeze({
            id: 'legacy-cache',
            root: '/cache/games/com.mojang/minecraftWorlds/',
            label: 'Legacy cached worlds'
        })
    ]);
    const ZIP_ENTRY_LIMIT = 65534;
    const ZIP_BYTE_LIMIT = 0xffffffff;
    const encoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;
    let crcTable = null;

    function encodeUtf8(value) {
        const text = String(value || '');
        if (encoder) return encoder.encode(text);
        const escaped = unescape(encodeURIComponent(text));
        const bytes = new Uint8Array(escaped.length);
        for (let index = 0; index < escaped.length; ++index) {
            bytes[index] = escaped.charCodeAt(index);
        }
        return bytes;
    }

    function asUint8Array(value) {
        if (value instanceof Uint8Array) return value;
        if (value instanceof ArrayBuffer) return new Uint8Array(value);
        if (ArrayBuffer.isView(value)) {
            return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        }
        return null;
    }

    function ensureCrcTable() {
        if (crcTable) return crcTable;
        crcTable = new Uint32Array(256);
        for (let value = 0; value < 256; ++value) {
            let checksum = value;
            for (let bit = 0; bit < 8; ++bit) {
                checksum = (checksum & 1)
                    ? (0xedb88320 ^ (checksum >>> 1))
                    : (checksum >>> 1);
            }
            crcTable[value] = checksum >>> 0;
        }
        return crcTable;
    }

    function crc32(bytes) {
        const data = asUint8Array(bytes);
        if (!data) throw new TypeError('ZIP entry is not binary data');
        const table = ensureCrcTable();
        let checksum = 0xffffffff;
        for (let index = 0; index < data.length; ++index) {
            checksum = table[(checksum ^ data[index]) & 0xff] ^ (checksum >>> 8);
        }
        return (checksum ^ 0xffffffff) >>> 0;
    }

    function writeU16(buffer, offset, value) {
        buffer[offset] = value & 0xff;
        buffer[offset + 1] = (value >>> 8) & 0xff;
    }

    function writeU32(buffer, offset, value) {
        buffer[offset] = value & 0xff;
        buffer[offset + 1] = (value >>> 8) & 0xff;
        buffer[offset + 2] = (value >>> 16) & 0xff;
        buffer[offset + 3] = (value >>> 24) & 0xff;
    }

    function normalizeRelativePath(value) {
        const raw = String(value || '');
        if (!raw || raw.indexOf('\0') !== -1 || /[\x00-\x1f\x7f]/.test(raw)) return '';
        const segments = raw.split('/');
        if (!segments.length || segments.some(segment =>
            !segment || segment === '.' || segment === '..' || segment.indexOf('\\') !== -1)) {
            return '';
        }
        return segments.join('/');
    }

    function parseWorldPath(databaseName, key) {
        const database = String(databaseName || '');
        const path = String(key || '');
        if (!DATABASE_NAMES.includes(database) || !path.startsWith(database + '/')) return null;

        for (const layout of WORLD_LAYOUTS) {
            const prefix = database + layout.root;
            if (!path.startsWith(prefix)) continue;
            const tail = path.slice(prefix.length);
            const slash = tail.indexOf('/');
            if (slash <= 0 || slash === tail.length - 1) return null;
            const worldName = tail.slice(0, slash);
            const relativePath = normalizeRelativePath(tail.slice(slash + 1));
            if (!relativePath || worldName === '.' || worldName === '..' ||
                /[\x00-\x1f\x7f/\\]/.test(worldName)) {
                return null;
            }
            return Object.freeze({
                databaseName: database,
                layoutId: layout.id,
                layoutLabel: layout.label,
                worldName,
                relativePath,
                key: path
            });
        }
        return null;
    }

    function requestResult(request) {
        return new Promise(function (resolve, reject) {
            request.onsuccess = function () { resolve(request.result); };
            request.onerror = function () {
                reject(request.error || new Error('IndexedDB request failed'));
            };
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

    async function existingDatabaseNames(indexedDB) {
        if (!indexedDB || typeof indexedDB.databases !== 'function') return null;
        try {
            const records = await indexedDB.databases();
            return new Set((records || []).map(record => record && record.name).filter(Boolean));
        } catch (_error) {
            return null;
        }
    }

    function openExistingDatabase(indexedDB, name, knownNames) {
        if (knownNames && !knownNames.has(name)) return Promise.resolve(null);
        return new Promise(function (resolve, reject) {
            let created = false;
            let request;
            try {
                request = indexedDB.open(name);
            } catch (error) {
                reject(error);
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
                if (created || !database.objectStoreNames.contains(STORE_NAME)) {
                    try { database.close(); } catch (_error) { }
                    resolve(null);
                    return;
                }
                resolve(database);
            };
            request.onerror = function () {
                if (created || (request.error && request.error.name === 'AbortError')) {
                    resolve(null);
                    return;
                }
                reject(request.error || new Error('Could not open saved-world database'));
            };
        });
    }

    function listKeysForPrefix(database, prefix, keyRangeFactory) {
        return new Promise(function (resolve, reject) {
            const keys = [];
            let transaction;
            try {
                transaction = database.transaction([STORE_NAME], 'readonly');
                const store = transaction.objectStore(STORE_NAME);
                const range = keyRangeFactory && typeof keyRangeFactory.bound === 'function'
                    ? keyRangeFactory.bound(prefix, prefix + '\uffff', false, false)
                    : null;
                const request = store.openKeyCursor(range);
                request.onsuccess = function (event) {
                    const cursor = event.target.result;
                    if (!cursor) return;
                    const key = String(cursor.primaryKey === undefined ? cursor.key : cursor.primaryKey);
                    if (key.startsWith(prefix)) keys.push(key);
                    cursor.continue();
                };
                request.onerror = function () {
                    reject(request.error || new Error('Could not scan saved-world keys'));
                };
                transaction.oncomplete = function () { resolve(keys); };
                transaction.onabort = transaction.onerror = function () {
                    reject(transaction.error || new Error('Saved-world scan failed'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    async function discoverWorlds(options) {
        const environment = options || {};
        const indexedDB = environment.indexedDB;
        const keyRangeFactory = environment.IDBKeyRange;
        if (!indexedDB || typeof indexedDB.open !== 'function') {
            throw new Error('IndexedDB is unavailable in this browser');
        }

        const knownNames = await existingDatabaseNames(indexedDB);
        const worlds = new Map();
        for (const databaseName of DATABASE_NAMES) {
            const database = await openExistingDatabase(indexedDB, databaseName, knownNames);
            if (!database) continue;
            try {
                for (const layout of WORLD_LAYOUTS) {
                    const prefix = databaseName + layout.root;
                    const keys = await listKeysForPrefix(database, prefix, keyRangeFactory);
                    for (const key of keys) {
                        const parsed = parseWorldPath(databaseName, key);
                        if (!parsed) continue;
                        const id = parsed.databaseName + '\n' + parsed.layoutId + '\n' + parsed.worldName;
                        let world = worlds.get(id);
                        if (!world) {
                            world = {
                                id,
                                databaseName: parsed.databaseName,
                                layoutId: parsed.layoutId,
                                layoutLabel: parsed.layoutLabel,
                                worldName: parsed.worldName,
                                records: []
                            };
                            worlds.set(id, world);
                        }
                        world.records.push({
                            key: parsed.key,
                            relativePath: parsed.relativePath
                        });
                    }
                }
            } finally {
                try { database.close(); } catch (_error) { }
            }
        }

        return Array.from(worlds.values())
            .map(world => Object.freeze(Object.assign({}, world, {
                records: Object.freeze(world.records
                    .sort((left, right) => left.relativePath.localeCompare(right.relativePath))
                    .map(record => Object.freeze(record)))
            })))
            .sort((left, right) =>
                left.worldName.localeCompare(right.worldName) ||
                left.layoutLabel.localeCompare(right.layoutLabel) ||
                left.databaseName.localeCompare(right.databaseName));
    }

    async function readRecordChunk(database, records) {
        const transaction = database.transaction([STORE_NAME], 'readonly');
        const completed = transactionComplete(transaction);
        const store = transaction.objectStore(STORE_NAME);
        const values = await Promise.all(records.map(record => requestResult(store.get(record.key))));
        await completed;
        return values;
    }

    async function readWorldFiles(world, options) {
        const environment = options || {};
        const indexedDB = environment.indexedDB;
        const knownNames = await existingDatabaseNames(indexedDB);
        const database = await openExistingDatabase(indexedDB, world.databaseName, knownNames);
        if (!database) throw new Error('The selected saved-world database is no longer available');

        const files = [];
        try {
            const chunkSize = 512;
            for (let offset = 0; offset < world.records.length; offset += chunkSize) {
                const records = world.records.slice(offset, offset + chunkSize);
                const values = await readRecordChunk(database, records);
                for (let index = 0; index < records.length; ++index) {
                    const entry = values[index];
                    if (!entry || !Object.prototype.hasOwnProperty.call(entry, 'contents')) continue;
                    const contents = asUint8Array(entry.contents);
                    const relativePath = normalizeRelativePath(records[index].relativePath);
                    if (!contents || !relativePath) continue;
                    files.push({
                        name: relativePath,
                        data: contents,
                        timestamp: entry.timestamp || null
                    });
                }
            }
        } finally {
            try { database.close(); } catch (_error) { }
        }
        return files.sort((left, right) => left.name.localeCompare(right.name));
    }

    function hashText(value) {
        const bytes = encodeUtf8(value);
        let hash = 0x811c9dc5;
        for (let index = 0; index < bytes.length; ++index) {
            hash ^= bytes[index];
            hash = Math.imul(hash, 0x01000193) >>> 0;
        }
        return hash.toString(16).padStart(8, '0');
    }

    function safeArchiveComponent(value) {
        const original = String(value || 'world');
        let base = original.replace(/[\x00-\x1f\x7f/\\:*?"<>|]/g, '_').trim();
        base = base.replace(/[. ]+$/g, '').slice(0, 96);
        if (!base || base === '.' || base === '..') base = 'world';
        return base + '--' + hashText(original);
    }

    function dosDateTime(value) {
        const date = value instanceof Date && Number.isFinite(value.getTime()) ? value : new Date();
        const year = Math.max(1980, Math.min(2107, date.getFullYear()));
        return {
            time: (((date.getHours() & 0x1f) << 11) |
                ((date.getMinutes() & 0x3f) << 5) |
                (Math.floor(date.getSeconds() / 2) & 0x1f)) & 0xffff,
            date: ((((year - 1980) & 0x7f) << 9) |
                (((date.getMonth() + 1) & 0x0f) << 5) |
                (date.getDate() & 0x1f)) & 0xffff
        };
    }

    class StoredZipBuilder {
        constructor(BlobCtor) {
            this.BlobCtor = BlobCtor;
            this.localParts = [];
            this.centralParts = [];
            this.offset = 0;
            this.count = 0;
        }

        addFile(name, data, timestamp) {
            const normalizedName = normalizeRelativePath(name);
            const bytes = asUint8Array(data);
            if (!normalizedName || !bytes) throw new Error('Invalid recovery archive entry');
            if (this.count >= ZIP_ENTRY_LIMIT) throw new Error('Too many files for one recovery archive');

            const nameBytes = encodeUtf8(normalizedName);
            if (nameBytes.length > 0xffff) throw new Error('Recovery archive path is too long');
            const nextOffset = this.offset + 30 + nameBytes.length + bytes.length;
            if (nextOffset > ZIP_BYTE_LIMIT) {
                throw new Error('Recovery archive is larger than the browser ZIP limit');
            }

            const stamp = dosDateTime(timestamp instanceof Date ? timestamp : new Date(timestamp || Date.now()));
            const checksum = crc32(bytes);
            const localHeader = new Uint8Array(30);
            writeU32(localHeader, 0, 0x04034b50);
            writeU16(localHeader, 4, 20);
            writeU16(localHeader, 6, 0x0800);
            writeU16(localHeader, 8, 0);
            writeU16(localHeader, 10, stamp.time);
            writeU16(localHeader, 12, stamp.date);
            writeU32(localHeader, 14, checksum);
            writeU32(localHeader, 18, bytes.length);
            writeU32(localHeader, 22, bytes.length);
            writeU16(localHeader, 26, nameBytes.length);
            writeU16(localHeader, 28, 0);

            const centralHeader = new Uint8Array(46);
            writeU32(centralHeader, 0, 0x02014b50);
            writeU16(centralHeader, 4, 20);
            writeU16(centralHeader, 6, 20);
            writeU16(centralHeader, 8, 0x0800);
            writeU16(centralHeader, 10, 0);
            writeU16(centralHeader, 12, stamp.time);
            writeU16(centralHeader, 14, stamp.date);
            writeU32(centralHeader, 16, checksum);
            writeU32(centralHeader, 20, bytes.length);
            writeU32(centralHeader, 24, bytes.length);
            writeU16(centralHeader, 28, nameBytes.length);
            writeU16(centralHeader, 30, 0);
            writeU16(centralHeader, 32, 0);
            writeU16(centralHeader, 34, 0);
            writeU16(centralHeader, 36, 0);
            writeU32(centralHeader, 38, 0);
            writeU32(centralHeader, 42, this.offset);

            this.localParts.push(localHeader, nameBytes, bytes);
            this.centralParts.push(centralHeader, nameBytes);
            this.offset = nextOffset;
            this.count++;
        }

        finish() {
            if (!this.count) throw new Error('No recoverable world files were found');
            const centralSize = this.centralParts.reduce((total, part) => total + part.length, 0);
            if (this.offset + centralSize + 22 > ZIP_BYTE_LIMIT) {
                throw new Error('Recovery archive is larger than the browser ZIP limit');
            }
            const end = new Uint8Array(22);
            writeU32(end, 0, 0x06054b50);
            writeU16(end, 4, 0);
            writeU16(end, 6, 0);
            writeU16(end, 8, this.count);
            writeU16(end, 10, this.count);
            writeU32(end, 12, centralSize);
            writeU32(end, 16, this.offset);
            writeU16(end, 20, 0);
            return new this.BlobCtor(
                this.localParts.concat(this.centralParts, [end]),
                { type: 'application/zip' }
            );
        }
    }

    function sourceFolder(world) {
        const databaseLabel = world.databaseName === '/home/webuser/game'
            ? 'current-database'
            : 'legacy-database';
        return databaseLabel + '--' + world.layoutId;
    }

    function backupReadme() {
        return [
            'Orynx read-only world recovery backup',
            '',
            'Each folder under worlds/ is an independent stored copy found in browser IndexedDB.',
            'Copies are intentionally not deduplicated. A legacy copy may be older but still recoverable.',
            'To make one world importable, zip the files inside that world folder and rename the archive to .mcworld.',
            'The world-backup-manifest.json file records the original browser source and world folder name.',
            '',
            'This export did not change browser storage.'
        ].join('\n') + '\n';
    }

    async function buildWorldArchive(world, options) {
        const environment = options || {};
        const files = await readWorldFiles(world, environment);
        const builder = new StoredZipBuilder(environment.Blob || Blob);
        for (const file of files) builder.addFile(file.name, file.data, file.timestamp);
        return {
            blob: builder.finish(),
            fileCount: files.length,
            byteCount: files.reduce((total, file) => total + file.data.length, 0)
        };
    }

    async function buildAllWorldsArchive(worlds, options) {
        const environment = options || {};
        const builder = new StoredZipBuilder(environment.Blob || Blob);
        const generatedAt = new Date();
        const usedFolders = new Set();
        builder.addFile('README.txt', encodeUtf8(backupReadme()), generatedAt);
        const manifestWorlds = [];

        for (const world of worlds) {
            const files = await readWorldFiles(world, environment);
            const folderBase = 'worlds/' + sourceFolder(world) + '/' +
                safeArchiveComponent(world.worldName);
            let folder = folderBase + '/';
            let copyNumber = 2;
            while (usedFolders.has(folder)) {
                folder = folderBase + '--copy-' + copyNumber + '/';
                copyNumber++;
            }
            usedFolders.add(folder);
            let byteCount = 0;
            for (const file of files) {
                builder.addFile(folder + file.name, file.data, file.timestamp);
                byteCount += file.data.length;
            }
            manifestWorlds.push({
                database: world.databaseName,
                source: world.layoutId,
                sourceLabel: world.layoutLabel,
                originalWorldName: world.worldName,
                archiveFolder: folder,
                fileCount: files.length,
                byteCount,
                hasLevelDat: files.some(file => file.name === 'level.dat')
            });
        }

        const manifest = {
            format: 'orynx-read-only-world-backup-v1',
            generatedAt: generatedAt.toISOString(),
            origin: environment.origin || '',
            worlds: manifestWorlds
        };
        builder.addFile(
            'world-backup-manifest.json',
            encodeUtf8(JSON.stringify(manifest, null, 2) + '\n'),
            generatedAt
        );
        return {
            blob: builder.finish(),
            manifest
        };
    }

    function timestampForFilename() {
        return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    }

    function downloadBlob(blob, filename, environment) {
        const env = environment || {};
        const documentObject = env.document || document;
        const URLObject = env.URL || URL;
        const url = URLObject.createObjectURL(blob);
        const link = documentObject.createElement('a');
        link.href = url;
        link.download = filename;
        link.rel = 'noopener';
        documentObject.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URLObject.revokeObjectURL(url); }, 60000);
    }

    function formatSource(world) {
        const databaseLabel = world.databaseName === '/home/webuser/game'
            ? 'current database'
            : 'legacy database';
        return world.layoutLabel + ' / ' + databaseLabel;
    }

    function setStatus(documentObject, message, isError) {
        const status = documentObject.getElementById('status');
        status.textContent = message;
        status.classList.toggle('error', !!isError);
    }

    function renderWorlds(documentObject, worlds, onExport) {
        const list = documentObject.getElementById('world-list');
        list.replaceChildren();
        if (!worlds.length) {
            const empty = documentObject.createElement('div');
            empty.className = 'empty-state';
            empty.textContent = 'No world records were found on this exact site origin.';
            list.appendChild(empty);
            return;
        }

        for (const world of worlds) {
            const card = documentObject.createElement('article');
            card.className = 'world-card';
            const top = documentObject.createElement('div');
            top.className = 'world-card__top';
            const details = documentObject.createElement('div');
            const title = documentObject.createElement('h3');
            title.textContent = world.worldName;
            const source = documentObject.createElement('p');
            source.textContent = formatSource(world);
            const count = documentObject.createElement('span');
            count.className = 'pill';
            count.textContent = world.records.length + ' stored record' +
                (world.records.length === 1 ? '' : 's');
            const button = documentObject.createElement('button');
            button.type = 'button';
            button.textContent = 'Export .mcworld';
            button.addEventListener('click', function () { onExport(world, button); });
            details.append(title, source, count);
            top.append(details, button);
            card.appendChild(top);
            list.appendChild(card);
        }
    }

    function startPage(environment) {
        const env = environment || window;
        const documentObject = env.document;
        const exportAllButton = documentObject.getElementById('export-all');
        const rescanButton = documentObject.getElementById('rescan');
        let worlds = [];
        let busy = false;

        async function scan() {
            if (busy) return;
            busy = true;
            exportAllButton.disabled = true;
            rescanButton.disabled = true;
            setStatus(documentObject, 'Scanning world storage with read-only transactions...', false);
            try {
                worlds = await discoverWorlds({
                    indexedDB: env.indexedDB,
                    IDBKeyRange: env.IDBKeyRange
                });
                renderWorlds(documentObject, worlds, exportOne);
                exportAllButton.disabled = worlds.length === 0;
                setStatus(
                    documentObject,
                    worlds.length
                        ? 'Found ' + worlds.length + ' stored world cop' + (worlds.length === 1 ? 'y.' : 'ies.')
                        : 'No world records were found on ' + env.location.origin + '.',
                    false
                );
            } catch (error) {
                worlds = [];
                renderWorlds(documentObject, worlds, exportOne);
                setStatus(documentObject, error && error.message ? error.message : String(error), true);
            } finally {
                busy = false;
                rescanButton.disabled = false;
            }
        }

        async function exportOne(world, button) {
            if (busy) return;
            busy = true;
            button.disabled = true;
            exportAllButton.disabled = true;
            rescanButton.disabled = true;
            setStatus(documentObject, 'Reading "' + world.worldName + '" without changing storage...', false);
            try {
                const result = await buildWorldArchive(world, {
                    indexedDB: env.indexedDB,
                    Blob: env.Blob
                });
                downloadBlob(
                    result.blob,
                    safeArchiveComponent(world.worldName) + '.mcworld',
                    env
                );
                setStatus(
                    documentObject,
                    'Exported "' + world.worldName + '" (' + result.fileCount + ' files).',
                    false
                );
            } catch (error) {
                setStatus(documentObject, error && error.message ? error.message : String(error), true);
            } finally {
                busy = false;
                button.disabled = false;
                exportAllButton.disabled = worlds.length === 0;
                rescanButton.disabled = false;
            }
        }

        exportAllButton.addEventListener('click', async function () {
            if (busy || !worlds.length) return;
            busy = true;
            exportAllButton.disabled = true;
            rescanButton.disabled = true;
            const worldButtons = documentObject.querySelectorAll('.world-card button');
            worldButtons.forEach(button => { button.disabled = true; });
            setStatus(documentObject, 'Building one read-only backup of every stored world copy...', false);
            try {
                const result = await buildAllWorldsArchive(worlds, {
                    indexedDB: env.indexedDB,
                    Blob: env.Blob,
                    origin: env.location.origin
                });
                downloadBlob(
                    result.blob,
                    'orynx-worlds-' + timestampForFilename() + '.zip',
                    env
                );
                setStatus(
                    documentObject,
                    'Exported ' + result.manifest.worlds.length + ' stored world cop' +
                        (result.manifest.worlds.length === 1 ? 'y.' : 'ies.'),
                    false
                );
            } catch (error) {
                setStatus(documentObject, error && error.message ? error.message : String(error), true);
            } finally {
                busy = false;
                exportAllButton.disabled = worlds.length === 0;
                rescanButton.disabled = false;
                worldButtons.forEach(button => { button.disabled = false; });
            }
        });
        rescanButton.addEventListener('click', scan);
        scan();
    }

    if (typeof window !== 'undefined' && window.document) {
        if (window.document.readyState === 'loading') {
            window.document.addEventListener('DOMContentLoaded', function () {
                startPage(window);
            }, { once: true });
        } else {
            startPage(window);
        }
    }

    return Object.freeze({
        DATABASE_NAMES,
        STORE_NAME,
        WORLD_LAYOUTS,
        StoredZipBuilder,
        buildAllWorldsArchive,
        buildWorldArchive,
        crc32,
        discoverWorlds,
        normalizeRelativePath,
        parseWorldPath,
        readWorldFiles,
        safeArchiveComponent
    });
});
