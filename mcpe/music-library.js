'use strict';

(function (root, factory) {
    const api = factory();

    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    }

    if (!root || !root.document) return;

    const controller = new api.BrowserMusicLibrary(root);
    root.MCPEMusicLibrary = controller;

    const initialize = () => {
        controller.init().catch((error) => {
            console.warn('[MusicLibrary] Initialization failed:', error && error.message ? error.message : error);
        });
    };

    if (root.document.readyState === 'loading') {
        root.document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
})(typeof window !== 'undefined' ? window : null, function () {
    const MUSIC_TICKS_PER_SECOND = 20;
    const MUSIC_TICK_MS = 1000 / MUSIC_TICKS_PER_SECOND;
    const CONSOLE_NORMAL_DELAY_MAX_TICKS = MUSIC_TICKS_PER_SECOND * 60 * 3;
    const INITIAL_DELAY_MAX_MS = CONSOLE_NORMAL_DELAY_MAX_TICKS * MUSIC_TICK_MS;
    const REPEAT_DELAY_MIN_MS = 0;
    const REPEAT_DELAY_MAX_MS = INITIAL_DELAY_MAX_MS;
    const MAX_TRACKS = 500;
    const MAX_SCANNED_ENTRIES = 5000;
    const MAX_METADATA_BYTES = 2 * 1024 * 1024;
    const MAX_COVER_ART_BYTES = 1536 * 1024;
    const NATIVE_ARTWORK_SIZE = 16;
    const JUKEBOX_FADE_MS = 240;
    const JUKEBOX_FADE_STEPS = 8;
    const EMPTY_ARTWORK = new Uint8Array(0);
    const DATABASE_NAME = 'mcpe-user-music';
    const DATABASE_VERSION = 1;
    const DATABASE_STORE = 'settings';
    const DATABASE_RECORD_KEY = 'library';
    const ENABLED_STORAGE_KEY = 'mcpe_custom_music_enabled';
    const SHUFFLE_STORAGE_KEY = 'mcpe_custom_music_shuffle';
    const FREQUENCY_STORAGE_KEY = 'mcpe_custom_music_frequency';
    const AUDIO_FILE_PATTERN = /\.(?:aac|flac|m4a|mp3|oga|ogg|wav|webm)$/i;
    const FREQUENCY_PROFILES = Object.freeze([
        Object.freeze({ name: 'Frequent', delayMaxTicks: CONSOLE_NORMAL_DELAY_MAX_TICKS / 2 }),
        Object.freeze({ name: 'Normal', delayMaxTicks: CONSOLE_NORMAL_DELAY_MAX_TICKS }),
        Object.freeze({ name: 'Rare', delayMaxTicks: CONSOLE_NORMAL_DELAY_MAX_TICKS * 2 })
    ]);
    const DEFAULT_FREQUENCY_INDEX = 1;

    function consoleMusicDelayMs(random, frequencyIndex) {
        const profile = getFrequencyProfile(frequencyIndex);
        const randomValue = Math.max(0, Math.min(0.999999999, Number((random || Math.random)())));
        const delayTicks = Math.floor(randomValue * profile.delayMaxTicks);
        return delayTicks * MUSIC_TICK_MS;
    }

    function getFrequencyProfile(frequencyIndex) {
        const index = Number(frequencyIndex);
        return FREQUENCY_PROFILES[Number.isInteger(index) && index >= 0 && index < FREQUENCY_PROFILES.length
            ? index
            : DEFAULT_FREQUENCY_INDEX];
    }

    function initialDelayMs(random, frequencyIndex) {
        return consoleMusicDelayMs(random, frequencyIndex);
    }

    function repeatDelayMs(random, frequencyIndex) {
        return consoleMusicDelayMs(random, frequencyIndex);
    }

    function buildShuffleOrder(keys, lastPlayedKey, random) {
        const order = Array.from(keys || []);
        const nextRandom = random || Math.random;
        for (let index = order.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.max(0, Math.min(0.999999999, Number(nextRandom()))) * (index + 1));
            const value = order[index];
            order[index] = order[swapIndex];
            order[swapIndex] = value;
        }
        if (order.length > 1 && order[0] === lastPlayedKey) {
            const value = order[0];
            order[0] = order[1];
            order[1] = value;
        }
        return order;
    }

    function parseMusicVolume(optionsText, fallback) {
        const match = String(optionsText || '').match(/^\s*audio_music\s*:\s*(-?(?:\d+(?:\.\d*)?|\.\d+))\s*$/m);
        if (!match) return fallback;
        const value = Number(match[1]);
        if (!Number.isFinite(value)) return fallback;
        return Math.max(0, Math.min(1, value));
    }

    function parseSoundVolume(optionsText, fallback) {
        const match = String(optionsText || '').match(/^\s*audio_sound\s*:\s*(-?(?:\d+(?:\.\d*)?|\.\d+))\s*$/m);
        if (!match) return fallback;
        const value = Number(match[1]);
        if (!Number.isFinite(value)) return fallback;
        return Math.max(0, Math.min(1, value));
    }

    function fallbackTrackTitle(fileName) {
        const name = String(fileName || '').trim();
        const withoutExtension = name.replace(/\.[^.]+$/, '').trim();
        return withoutExtension || name || 'Unknown track';
    }

    function cleanMetadataText(value) {
        return Array.from(String(value || '')
            .replace(/[\u0000-\u001f\u007f]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()).slice(0, 160).join('');
    }

    function bytesMatch(bytes, offset, value) {
        if (!bytes || offset < 0 || offset + value.length > bytes.length) return false;
        for (let index = 0; index < value.length; index++) {
            if (bytes[offset + index] !== value.charCodeAt(index)) return false;
        }
        return true;
    }

    function readUint24BE(bytes, offset) {
        if (offset < 0 || offset + 3 > bytes.length) return -1;
        return bytes[offset] * 0x10000 + bytes[offset + 1] * 0x100 + bytes[offset + 2];
    }

    function readUint32BE(bytes, offset) {
        if (offset < 0 || offset + 4 > bytes.length) return -1;
        return bytes[offset] * 0x1000000 + bytes[offset + 1] * 0x10000 +
            bytes[offset + 2] * 0x100 + bytes[offset + 3];
    }

    function readUint32LE(bytes, offset) {
        if (offset < 0 || offset + 4 > bytes.length) return -1;
        return bytes[offset] + bytes[offset + 1] * 0x100 +
            bytes[offset + 2] * 0x10000 + bytes[offset + 3] * 0x1000000;
    }

    function readSyncSafe(bytes, offset) {
        if (offset < 0 || offset + 4 > bytes.length) return -1;
        return ((bytes[offset] & 0x7f) << 21) | ((bytes[offset + 1] & 0x7f) << 14) |
            ((bytes[offset + 2] & 0x7f) << 7) | (bytes[offset + 3] & 0x7f);
    }

    function decodeMetadataText(bytes, encoding) {
        if (!bytes || bytes.length === 0) return '';
        let start = 0;
        let decoderName = 'iso-8859-1';
        if (encoding === 1) {
            if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
                decoderName = 'utf-16le';
                start = 2;
            } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
                decoderName = 'utf-16be';
                start = 2;
            } else {
                decoderName = 'utf-16le';
            }
        } else if (encoding === 2) {
            decoderName = 'utf-16be';
        } else if (encoding === 3) {
            decoderName = 'utf-8';
        }
        try {
            return cleanMetadataText(new TextDecoder(decoderName).decode(bytes.subarray(start)));
        } catch (_error) {
            let text = '';
            for (let index = start; index < bytes.length; index++) text += String.fromCharCode(bytes[index]);
            return cleanMetadataText(text);
        }
    }

    function decodeUtf8Raw(bytes) {
        try {
            return new TextDecoder('utf-8').decode(bytes);
        } catch (_error) {
            let text = '';
            for (let index = 0; index < bytes.length; index++) text += String.fromCharCode(bytes[index]);
            return text;
        }
    }

    function encodedStringEnd(bytes, offset, encoding) {
        if (encoding === 1 || encoding === 2) {
            for (let index = offset; index + 1 < bytes.length; index += 2) {
                if (bytes[index] === 0 && bytes[index + 1] === 0) return index + 2;
            }
            return bytes.length;
        }
        const end = bytes.indexOf(0, offset);
        return end < 0 ? bytes.length : end + 1;
    }

    function removeId3Unsynchronization(bytes) {
        const output = new Uint8Array(bytes.length);
        let length = 0;
        for (let index = 0; index < bytes.length; index++) {
            output[length++] = bytes[index];
            if (bytes[index] === 0xff && index + 1 < bytes.length && bytes[index + 1] === 0x00) index++;
        }
        return output.subarray(0, length);
    }

    function sniffArtworkMime(bytes, declaredMime) {
        const declared = cleanMetadataText(declaredMime).toLowerCase();
        if (declared.indexOf('image/') === 0) return declared;
        if (bytes && bytes.length >= 8 && bytes[0] === 0x89 && bytesMatch(bytes, 1, 'PNG')) return 'image/png';
        if (bytes && bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
        if (bytes && bytes.length >= 6 && (bytesMatch(bytes, 0, 'GIF87a') || bytesMatch(bytes, 0, 'GIF89a'))) return 'image/gif';
        if (bytes && bytes.length >= 12 && bytesMatch(bytes, 0, 'RIFF') && bytesMatch(bytes, 8, 'WEBP')) return 'image/webp';
        return '';
    }

    function makeArtwork(bytes, declaredMime) {
        if (!bytes || bytes.length === 0 || bytes.length > MAX_COVER_ART_BYTES) return null;
        const mime = sniffArtworkMime(bytes, declaredMime);
        return mime ? { mime, bytes: new Uint8Array(bytes) } : null;
    }

    function parseId3PictureFrame(payload, version) {
        if (!payload || payload.length < 5) return null;
        const encoding = payload[0];
        let offset = 1;
        let mime = '';
        if (version === 2) {
            mime = bytesMatch(payload, offset, 'PNG') ? 'image/png' :
                (bytesMatch(payload, offset, 'JPG') ? 'image/jpeg' : '');
            offset += 3;
        } else {
            const mimeEnd = payload.indexOf(0, offset);
            if (mimeEnd < 0) return null;
            mime = decodeMetadataText(payload.subarray(offset, mimeEnd), 0);
            offset = mimeEnd + 1;
        }
        if (offset >= payload.length) return null;
        offset++; // Picture type.
        offset = encodedStringEnd(payload, offset, encoding);
        return makeArtwork(payload.subarray(offset), mime);
    }

    function parseId3Metadata(bytes) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!bytes || bytes.length < 10 || !bytesMatch(bytes, 0, 'ID3')) return metadata;
        const version = bytes[3];
        if (version < 2 || version > 4) return metadata;
        const declaredSize = readSyncSafe(bytes, 6);
        if (declaredSize < 0) return metadata;
        const tagEnd = Math.min(bytes.length, 10 + declaredSize);
        let offset = 10;
        if ((bytes[5] & 0x40) !== 0 && version >= 3 && offset + 4 <= tagEnd) {
            const extendedSize = version === 4 ? readSyncSafe(bytes, offset) : readUint32BE(bytes, offset);
            if (extendedSize > 0) offset += version === 4 ? extendedSize : extendedSize + 4;
        }

        while (offset < tagEnd) {
            const headerSize = version === 2 ? 6 : 10;
            if (offset + headerSize > tagEnd) break;
            const idLength = version === 2 ? 3 : 4;
            let frameId = '';
            for (let index = 0; index < idLength; index++) frameId += String.fromCharCode(bytes[offset + index]);
            if (!/^[A-Z0-9]{3,4}$/.test(frameId)) break;
            const frameSize = version === 2 ? readUint24BE(bytes, offset + 3) :
                (version === 4 ? readSyncSafe(bytes, offset + 4) : readUint32BE(bytes, offset + 4));
            if (frameSize <= 0 || offset + headerSize + frameSize > tagEnd) break;
            let payload = bytes.subarray(offset + headerSize, offset + headerSize + frameSize);
            if ((bytes[5] & 0x80) !== 0 || (version === 4 && (bytes[offset + 9] & 0x02) !== 0)) {
                payload = removeId3Unsynchronization(payload);
            }
            if ((frameId === 'TIT2' || frameId === 'TT2') && payload.length > 1) {
                metadata.title = decodeMetadataText(payload.subarray(1), payload[0]);
            } else if ((frameId === 'TPE1' || frameId === 'TP1') && payload.length > 1) {
                metadata.artist = decodeMetadataText(payload.subarray(1), payload[0]);
            } else if (!metadata.artwork && (frameId === 'APIC' || frameId === 'PIC')) {
                metadata.artwork = parseId3PictureFrame(payload, version);
            }
            offset += headerSize + frameSize;
        }
        return metadata;
    }

    function decodeBase64Bytes(value) {
        const source = String(value || '').replace(/\s+/g, '');
        if (!source || source.length > Math.ceil(MAX_COVER_ART_BYTES * 4 / 3) + 8) return null;
        try {
            if (typeof atob === 'function') {
                const decoded = atob(source);
                const bytes = new Uint8Array(decoded.length);
                for (let index = 0; index < decoded.length; index++) bytes[index] = decoded.charCodeAt(index);
                return bytes;
            }
            if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(source, 'base64'));
        } catch (_error) { }
        return null;
    }

    function parseFlacPictureBlock(bytes) {
        if (!bytes || bytes.length < 32) return null;
        let offset = 4; // Picture type.
        const mimeLength = readUint32BE(bytes, offset);
        offset += 4;
        if (mimeLength < 0 || offset + mimeLength + 4 > bytes.length) return null;
        const mime = decodeMetadataText(bytes.subarray(offset, offset + mimeLength), 3);
        offset += mimeLength;
        const descriptionLength = readUint32BE(bytes, offset);
        offset += 4;
        if (descriptionLength < 0 || offset + descriptionLength + 20 > bytes.length) return null;
        offset += descriptionLength + 16; // Description plus width, height, depth and palette size.
        const pictureLength = readUint32BE(bytes, offset);
        offset += 4;
        if (pictureLength <= 0 || pictureLength > MAX_COVER_ART_BYTES || offset + pictureLength > bytes.length) return null;
        return makeArtwork(bytes.subarray(offset, offset + pictureLength), mime);
    }

    function parseVorbisComments(bytes, offset) {
        const metadata = { title: '', artist: '', artwork: null };
        let cursor = offset;
        const vendorLength = readUint32LE(bytes, cursor);
        cursor += 4;
        if (vendorLength < 0 || cursor + vendorLength + 4 > bytes.length) return metadata;
        cursor += vendorLength;
        const commentCount = Math.min(1000, readUint32LE(bytes, cursor));
        cursor += 4;
        let rawCover = '';
        let rawCoverMime = '';
        for (let index = 0; index < commentCount && cursor + 4 <= bytes.length; index++) {
            const length = readUint32LE(bytes, cursor);
            cursor += 4;
            if (length < 0 || cursor + length > bytes.length) break;
            const comment = decodeUtf8Raw(bytes.subarray(cursor, cursor + length));
            cursor += length;
            const separator = comment.indexOf('=');
            if (separator <= 0) continue;
            const key = comment.slice(0, separator).trim().toUpperCase();
            const rawValue = comment.slice(separator + 1).trim();
            if (key === 'TITLE' && !metadata.title) metadata.title = cleanMetadataText(rawValue);
            if (key === 'ARTIST' && !metadata.artist) metadata.artist = cleanMetadataText(rawValue);
            if (key === 'METADATA_BLOCK_PICTURE' && !metadata.artwork) {
                const picture = decodeBase64Bytes(rawValue);
                if (picture) metadata.artwork = parseFlacPictureBlock(picture);
            }
            if (key === 'COVERART') rawCover = rawValue;
            if (key === 'COVERARTMIME') rawCoverMime = cleanMetadataText(rawValue);
        }
        if (!metadata.artwork && rawCover) {
            const picture = decodeBase64Bytes(rawCover);
            if (picture) metadata.artwork = makeArtwork(picture, rawCoverMime);
        }
        return metadata;
    }

    function parseFlacMetadata(bytes) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!bytes || bytes.length < 8 || !bytesMatch(bytes, 0, 'fLaC')) return metadata;
        let offset = 4;
        while (offset + 4 <= bytes.length) {
            const typeAndLast = bytes[offset];
            const type = typeAndLast & 0x7f;
            const length = readUint24BE(bytes, offset + 1);
            offset += 4;
            if (length < 0 || offset + length > bytes.length) break;
            const block = bytes.subarray(offset, offset + length);
            if (type === 4) Object.assign(metadata, parseVorbisComments(block, 0));
            if (type === 6 && !metadata.artwork) metadata.artwork = parseFlacPictureBlock(block);
            offset += length;
            if ((typeAndLast & 0x80) !== 0) break;
        }
        return metadata;
    }

    function mergeMetadata(target, source) {
        if (!source) return target;
        if (!target.title && source.title) target.title = source.title;
        if (!target.artist && source.artist) target.artist = source.artist;
        if (!target.artwork && source.artwork) target.artwork = source.artwork;
        return target;
    }

    function parseOggMetadata(bytes) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!bytes || bytes.length < 27 || !bytesMatch(bytes, 0, 'OggS')) return metadata;
        let offset = 0;
        let packetParts = [];
        let packetLength = 0;
        let completedPackets = 0;
        while (offset + 27 <= bytes.length && completedPackets < 12) {
            if (!bytesMatch(bytes, offset, 'OggS')) break;
            const segmentCount = bytes[offset + 26];
            const tableOffset = offset + 27;
            const dataOffset = tableOffset + segmentCount;
            if (dataOffset > bytes.length) break;
            let pageCursor = dataOffset;
            for (let segment = 0; segment < segmentCount; segment++) {
                const length = bytes[tableOffset + segment];
                if (pageCursor + length > bytes.length || packetLength + length > MAX_METADATA_BYTES) return metadata;
                packetParts.push(bytes.subarray(pageCursor, pageCursor + length));
                packetLength += length;
                pageCursor += length;
                if (length < 255) {
                    const packet = new Uint8Array(packetLength);
                    let destination = 0;
                    packetParts.forEach((part) => { packet.set(part, destination); destination += part.length; });
                    if (bytesMatch(packet, 0, '\u0003vorbis')) mergeMetadata(metadata, parseVorbisComments(packet, 7));
                    if (bytesMatch(packet, 0, 'OpusTags')) mergeMetadata(metadata, parseVorbisComments(packet, 8));
                    packetParts = [];
                    packetLength = 0;
                    completedPackets++;
                }
            }
            offset = pageCursor;
        }
        return metadata;
    }

    function findMp4DataPayload(bytes, atomType) {
        for (let index = 4; index + 16 <= bytes.length; index++) {
            const typeMatches = atomType.charCodeAt(0) === bytes[index] &&
                bytesMatch(bytes, index + 1, atomType.slice(1));
            if (!typeMatches) continue;
            const atomStart = index - 4;
            const atomSize = readUint32BE(bytes, atomStart);
            const atomEnd = atomSize >= 16 && atomStart + atomSize <= bytes.length
                ? atomStart + atomSize : Math.min(bytes.length, index + MAX_COVER_ART_BYTES + 64);
            for (let childType = index + 4; childType + 12 <= atomEnd; childType++) {
                if (!bytesMatch(bytes, childType, 'data')) continue;
                const childStart = childType - 4;
                const childSize = readUint32BE(bytes, childStart);
                const payloadStart = childStart + 16;
                const payloadEnd = childSize >= 16 && childStart + childSize <= atomEnd
                    ? childStart + childSize : atomEnd;
                if (payloadStart <= payloadEnd) return bytes.subarray(payloadStart, payloadEnd);
            }
        }
        return null;
    }

    function parseMp4Metadata(bytes) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!bytes || bytes.length < 16) return metadata;
        const title = findMp4DataPayload(bytes, '\u00a9nam');
        const artist = findMp4DataPayload(bytes, '\u00a9ART') || findMp4DataPayload(bytes, 'aART');
        const artwork = findMp4DataPayload(bytes, 'covr');
        if (title) metadata.title = decodeMetadataText(title, 3);
        if (artist) metadata.artist = decodeMetadataText(artist, 3);
        if (artwork) metadata.artwork = makeArtwork(artwork, '');
        return metadata;
    }

    function parseWaveMetadata(bytes) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!bytes || bytes.length < 12 || !bytesMatch(bytes, 0, 'RIFF') || !bytesMatch(bytes, 8, 'WAVE')) return metadata;
        let offset = 12;
        while (offset + 8 <= bytes.length) {
            const length = readUint32LE(bytes, offset + 4);
            if (length < 0 || offset + 8 + length > bytes.length) break;
            if (bytesMatch(bytes, offset, 'id3 ') || bytesMatch(bytes, offset, 'ID3 ')) {
                mergeMetadata(metadata, parseId3Metadata(bytes.subarray(offset + 8, offset + 8 + length)));
            } else if (bytesMatch(bytes, offset, 'LIST') && length >= 4 && bytesMatch(bytes, offset + 8, 'INFO')) {
                let infoOffset = offset + 12;
                const infoEnd = offset + 8 + length;
                while (infoOffset + 8 <= infoEnd) {
                    const infoLength = readUint32LE(bytes, infoOffset + 4);
                    if (infoLength < 0 || infoOffset + 8 + infoLength > infoEnd) break;
                    const value = decodeMetadataText(bytes.subarray(infoOffset + 8, infoOffset + 8 + infoLength), 0);
                    if (bytesMatch(bytes, infoOffset, 'INAM')) metadata.title = value;
                    if (bytesMatch(bytes, infoOffset, 'IART')) metadata.artist = value;
                    infoOffset += 8 + infoLength + (infoLength & 1);
                }
            }
            offset += 8 + length + (length & 1);
        }
        return metadata;
    }

    function parseAudioMetadataBytes(bytes) {
        if (bytesMatch(bytes, 0, 'ID3')) return parseId3Metadata(bytes);
        if (bytesMatch(bytes, 0, 'fLaC')) return parseFlacMetadata(bytes);
        if (bytesMatch(bytes, 0, 'OggS')) return parseOggMetadata(bytes);
        if (bytesMatch(bytes, 0, 'RIFF')) return parseWaveMetadata(bytes);
        return parseMp4Metadata(bytes);
    }

    async function readAudioMetadata(file) {
        const metadata = { title: '', artist: '', artwork: null };
        if (!file || typeof file.slice !== 'function' || !Number.isFinite(Number(file.size))) return metadata;
        const headLength = Math.min(Number(file.size), MAX_METADATA_BYTES);
        try {
            const head = new Uint8Array(await file.slice(0, headLength).arrayBuffer());
            mergeMetadata(metadata, parseAudioMetadataBytes(head));
            const mayHaveTrailingMp4Tags = /\.(?:m4a|mp4|aac)$/i.test(String(file.name || '')) ||
                /(?:mp4|m4a|aac)/i.test(String(file.type || ''));
            if (mayHaveTrailingMp4Tags && Number(file.size) > headLength &&
                (!metadata.title || !metadata.artist || !metadata.artwork)) {
                const tailStart = Math.max(0, Number(file.size) - MAX_METADATA_BYTES);
                const tail = new Uint8Array(await file.slice(tailStart, Number(file.size)).arrayBuffer());
                mergeMetadata(metadata, parseMp4Metadata(tail));
            }
        } catch (_error) { }
        return metadata;
    }

    async function artworkToNativePixels(browserWindow, artwork) {
        if (!artwork || !artwork.bytes || !artwork.mime || !browserWindow) return null;
        const BlobType = browserWindow.Blob || (typeof Blob !== 'undefined' ? Blob : null);
        if (!BlobType) return null;
        const blob = new BlobType([artwork.bytes], { type: artwork.mime });
        let source = null;
        let temporaryUrl = '';
        try {
            if (typeof browserWindow.createImageBitmap === 'function') {
                try {
                    source = await browserWindow.createImageBitmap(blob, {
                        resizeWidth: NATIVE_ARTWORK_SIZE,
                        resizeHeight: NATIVE_ARTWORK_SIZE,
                        resizeQuality: 'medium'
                    });
                } catch (_resizeError) {
                    source = await browserWindow.createImageBitmap(blob);
                }
            } else if (browserWindow.Image && browserWindow.URL && typeof browserWindow.URL.createObjectURL === 'function') {
                temporaryUrl = browserWindow.URL.createObjectURL(blob);
                source = await new Promise((resolve, reject) => {
                    const image = new browserWindow.Image();
                    image.onload = () => resolve(image);
                    image.onerror = () => reject(new Error('Cover art could not be decoded.'));
                    image.src = temporaryUrl;
                });
            }
            if (!source) return null;
            const canvas = typeof browserWindow.OffscreenCanvas === 'function'
                ? new browserWindow.OffscreenCanvas(NATIVE_ARTWORK_SIZE, NATIVE_ARTWORK_SIZE)
                : (browserWindow.document && typeof browserWindow.document.createElement === 'function'
                    ? browserWindow.document.createElement('canvas') : null);
            if (!canvas) return null;
            canvas.width = NATIVE_ARTWORK_SIZE;
            canvas.height = NATIVE_ARTWORK_SIZE;
            const context = canvas.getContext('2d', { willReadFrequently: true });
            if (!context) return null;
            const sourceWidth = source.width || source.naturalWidth;
            const sourceHeight = source.height || source.naturalHeight;
            if (!sourceWidth || !sourceHeight) return null;
            const cropSize = Math.min(sourceWidth, sourceHeight);
            context.clearRect(0, 0, NATIVE_ARTWORK_SIZE, NATIVE_ARTWORK_SIZE);
            context.drawImage(source, (sourceWidth - cropSize) / 2, (sourceHeight - cropSize) / 2,
                cropSize, cropSize, 0, 0, NATIVE_ARTWORK_SIZE, NATIVE_ARTWORK_SIZE);
            const rgba = context.getImageData(0, 0, NATIVE_ARTWORK_SIZE, NATIVE_ARTWORK_SIZE).data;
            return {
                pixels: new Uint8Array(rgba),
                width: NATIVE_ARTWORK_SIZE,
                height: NATIVE_ARTWORK_SIZE
            };
        } catch (_error) {
            return null;
        } finally {
            if (source && typeof source.close === 'function') source.close();
            if (temporaryUrl) browserWindow.URL.revokeObjectURL(temporaryUrl);
        }
    }

    function isLikelyAudioFile(file) {
        if (!file || typeof file.name !== 'string') return false;
        return (typeof file.type === 'string' && file.type.toLowerCase().indexOf('audio/') === 0) ||
            AUDIO_FILE_PATTERN.test(file.name);
    }

    function formatDuration(milliseconds) {
        const seconds = Math.max(0, Math.ceil(Number(milliseconds || 0) / 1000));
        if (seconds < 60) return seconds + ' sec';
        const minutes = Math.ceil(seconds / 60);
        return minutes + (minutes === 1 ? ' min' : ' mins');
    }

    function openLibraryDatabase(indexedDB) {
        if (!indexedDB || typeof indexedDB.open !== 'function') return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
            request.onupgradeneeded = () => {
                const database = request.result;
                if (!database.objectStoreNames.contains(DATABASE_STORE)) {
                    database.createObjectStore(DATABASE_STORE, { keyPath: 'id' });
                }
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error || new Error('Music library database could not be opened.'));
        });
    }

    function readDatabaseRecord(database) {
        if (!database) return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const request = database.transaction(DATABASE_STORE, 'readonly')
                .objectStore(DATABASE_STORE)
                .get(DATABASE_RECORD_KEY);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error || new Error('Music library references could not be read.'));
        });
    }

    function writeDatabaseRecord(database, handles) {
        if (!database) return Promise.resolve(false);
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(DATABASE_STORE, 'readwrite');
            transaction.objectStore(DATABASE_STORE).put({
                id: DATABASE_RECORD_KEY,
                handles: Array.from(handles || [])
            });
            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error || new Error('Music library references could not be saved.'));
            transaction.onabort = () => reject(transaction.error || new Error('Music library reference save was aborted.'));
        });
    }

    function deleteDatabaseRecord(database) {
        if (!database) return Promise.resolve(false);
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(DATABASE_STORE, 'readwrite');
            transaction.objectStore(DATABASE_STORE).delete(DATABASE_RECORD_KEY);
            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error || new Error('Music library references could not be removed.'));
        });
    }

    class BrowserMusicLibrary {
        constructor(browserWindow) {
            this.window = browserWindow;
            this.document = browserWindow.document;
            this.random = Math.random;
            this.database = null;
            this.handles = [];
            this.tracks = [];
            this.shuffleOrder = [];
            this.sequentialIndex = 0;
            this.failedTrackKeys = new Set();
            this.lastPlayedKey = '';
            this.currentTrack = null;
            this.currentObjectUrl = '';
            this.playAttempt = 0;
            this.playLoopId = 0;
            this.playInFlight = false;
            this.timer = null;
            this.nextPlayAt = 0;
            this.remainingDelayMs = null;
            this.gameReady = !!browserWindow.__mcpeFirstFrameReady;
            this.enabled = this._readEnabledSetting();
            this.shuffle = this._readBooleanSetting(SHUFFLE_STORAGE_KEY, true);
            this.frequencyIndex = this._readFrequencySetting();
            this.sessionOnly = false;
            this.awaitingGesture = false;
            this.waitingForVolume = false;
            this.pausedForVisibility = false;
            this.pausedForMutedVolume = false;
            this.pausedByUser = false;
            this.jukeboxActive = !!browserWindow.__mcpeJukeboxActive;
            this.jukeboxFadeInProgress = false;
            this.jukeboxFadeToken = 0;
            this.jukeboxPriorityPromise = Promise.resolve();
            this.playHistory = [];
            this.gameMusicVolume = 1;
            this.gameSoundVolume = 1;
            this.masterMuted = false;
            this.nativeMasterMuteKnown = false;
            this.notice = '';
            this.permissionNeeded = 0;
            this.nativeStateSnapshot = '';
            this.pendingNativeState = null;
            this.nativeStateFlushPending = false;
            this.artworkRevision = 0;
            this.pendingPicker = '';
            this.suppressPickerGestureUntil = 0;
            this.audio = new browserWindow.Audio();
            this.audio.preload = 'none';
            this.fileInput = null;
            this.folderInput = null;
        }

        async init() {
            this._createFileInput();
            this._bindEvents();
            this._render();

            try {
                this.database = await openLibraryDatabase(this.window.indexedDB);
                const record = await readDatabaseRecord(this.database);
                if (record && Array.isArray(record.handles)) {
                    this.handles = record.handles.filter((handle) => handle &&
                        (handle.kind === 'file' || handle.kind === 'directory')).slice(0, MAX_TRACKS);
                    await this._refreshPersistentHandles(false);
                }
            } catch (error) {
                this.notice = 'Saved file references are unavailable in this browser.';
                console.warn('[MusicLibrary] Persistent handle restore failed:', error && error.message ? error.message : error);
            }

            if (this.gameReady) this._startSchedulerIfReady();
            this._render();
        }

        markGameReady() {
            if (this.gameReady) return;
            this.gameReady = true;
            this._startSchedulerIfReady();
            this._render();
        }

        async chooseFolder() {
            if (!this._hasActiveUserGesture()) {
                this._armPicker('folder');
                return;
            }
            await this._openFolderPicker(true);
        }

        async _openFolderPicker(allowRearm) {
            if (typeof this.window.showDirectoryPicker !== 'function') {
                this.folderInput.click();
                return;
            }
            try {
                const handle = await this.window.showDirectoryPicker({ mode: 'read' });
                await this._installPersistentHandles([handle]);
            } catch (error) {
                if (error && error.name === 'AbortError') return;
                if (allowRearm && error && (error.name === 'NotAllowedError' || error.name === 'SecurityError')) {
                    this._armPicker('folder');
                    return;
                }
                this.notice = 'That folder could not be opened.';
                this._render();
            }
        }

        async chooseFiles() {
            if (!this._hasActiveUserGesture()) {
                this._armPicker('files');
                return;
            }
            await this._openFilePicker(true);
        }

        openTrustedPicker(action) {
            if (action === 1) {
                this._openFolderPicker(false);
                return true;
            }
            if (action === 2) {
                this._openFilePicker(false);
                return true;
            }
            return false;
        }

        async _openFilePicker(allowRearm) {
            if (typeof this.window.showOpenFilePicker !== 'function') {
                this.fileInput.click();
                return;
            }
            try {
                const handles = await this.window.showOpenFilePicker({
                    multiple: true,
                    excludeAcceptAllOption: false,
                    types: [{
                        description: 'Music files',
                        accept: {
                            'audio/mpeg': ['.mp3'],
                            'audio/ogg': ['.oga', '.ogg'],
                            'audio/wav': ['.wav'],
                            'audio/mp4': ['.m4a'],
                            'audio/aac': ['.aac'],
                            'audio/flac': ['.flac'],
                            'audio/webm': ['.webm']
                        }
                    }]
                });
                await this._installPersistentHandles(handles);
            } catch (error) {
                if (error && error.name === 'AbortError') return;
                if (allowRearm && error && (error.name === 'NotAllowedError' || error.name === 'SecurityError')) {
                    this._armPicker('files');
                    return;
                }
                this.notice = 'Those files could not be opened.';
                this._render();
            }
        }

        _hasActiveUserGesture() {
            const activation = this.window.navigator && this.window.navigator.userActivation;
            return !activation || activation.isActive === true;
        }

        _armPicker(kind) {
            this.pendingPicker = kind;
            this.notice = kind === 'folder'
                ? 'Press once more to open the music folder picker.'
                : 'Press once more to open the music file picker.';
            this._render();
        }

        _handlePickerGesture(event) {
            const canvas = this.document.getElementById('canvas');
            if (!canvas || event.target !== canvas) return;
            const now = Date.now();
            if (!this.pendingPicker && now >= this.suppressPickerGestureUntil) return;

            if (typeof event.preventDefault === 'function') event.preventDefault();
            if (typeof event.stopPropagation === 'function') event.stopPropagation();
            if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();

            if (!this.pendingPicker) return;
            const picker = this.pendingPicker;
            this.pendingPicker = '';
            this.suppressPickerGestureUntil = now + 700;
            this.notice = '';
            this._render();
            if (picker === 'folder') {
                this._openFolderPicker(false);
            } else {
                this._openFilePicker(false);
            }
        }

        async useSessionFiles(fileList) {
            const files = Array.from(fileList || []).filter(isLikelyAudioFile).slice(0, MAX_TRACKS);
            this._stopPlayback();
            this._clearSchedule();
            this.handles = [];
            this.tracks = files.map((file, index) => ({
                key: 'session:' + index + ':' + file.name + ':' + file.size + ':' + file.lastModified,
                name: file.name,
                size: file.size,
                type: file.type,
                file
            }));
            this.tracks.sort((left, right) => left.name.localeCompare(
                right.name, undefined, { sensitivity: 'base', numeric: true }));
            this.playHistory = [];
            this.sessionOnly = true;
            this.permissionNeeded = 0;
            this.shuffleOrder = [];
            this.sequentialIndex = 0;
            this.failedTrackKeys.clear();
            this.notice = files.length > 0
                ? 'This browser will keep these tracks only until this tab closes.'
                : 'No supported audio files were selected.';
            await this._deleteSavedHandles();
            this._scheduleInitialDelay();
            this._render();
        }

        async refreshFiles() {
            if (this.handles.length === 0) return;
            this._stopPlayback();
            this._clearSchedule();
            await this._refreshPersistentHandles(true);
            this._scheduleInitialDelay();
            this._render();
        }

        async clearLibrary() {
            this._stopPlayback();
            this._clearSchedule();
            this.handles = [];
            this.tracks = [];
            this.shuffleOrder = [];
            this.sequentialIndex = 0;
            this.failedTrackKeys.clear();
            this.playHistory = [];
            this.permissionNeeded = 0;
            this.sessionOnly = false;
            this.notice = 'Library references removed. Your music files were not changed.';
            await this._deleteSavedHandles();
            this._render();
        }

        toggleEnabled() {
            this.setEnabled(!this.enabled);
        }

        setShuffle(shuffle) {
            this.shuffle = !!shuffle;
            this.shuffleOrder = [];
            this.sequentialIndex = 0;
            try {
                this.window.localStorage.setItem(SHUFFLE_STORAGE_KEY, this.shuffle ? '1' : '0');
            } catch (_error) { }
            this._render();
        }

        toggleShuffle() {
            this.setShuffle(!this.shuffle);
        }

        setFrequency(frequencyIndex) {
            const normalized = Number(frequencyIndex);
            if (!Number.isInteger(normalized) || normalized < 0 || normalized >= FREQUENCY_PROFILES.length) return;
            this.frequencyIndex = normalized;
            try {
                this.window.localStorage.setItem(FREQUENCY_STORAGE_KEY, String(normalized));
            } catch (_error) { }
            if (!this.currentTrack && this.enabled && this.tracks.length > 0) {
                this.awaitingGesture = false;
                this.waitingForVolume = false;
                this._scheduleInitialDelay();
            }
            this._render();
        }

        cycleFrequency() {
            this.setFrequency((this.frequencyIndex + 1) % FREQUENCY_PROFILES.length);
        }

        syncNativeState() {
            this.nativeStateSnapshot = '';
            this._render();
        }

        setMasterMuted(muted) {
            this.masterMuted = !!muted;
            this.nativeMasterMuteKnown = true;
            this._pollVolume();
            this._render();
        }

        setJukeboxActive(active) {
            const nextActive = !!active;
            if (nextActive) {
                if (this.jukeboxActive) return this.jukeboxPriorityPromise;
                this.jukeboxActive = true;
                this._clearSchedule();
                this.jukeboxPriorityPromise = this._fadeOutForJukebox();
                this._render();
                return this.jukeboxPriorityPromise;
            }

            this.jukeboxActive = false;
            this._resumeAfterJukeboxIfReady();
            this._render();
            return this.jukeboxPriorityPromise;
        }

        _fadeOutForJukebox() {
            this.playAttempt++;
            this.playLoopId++;
            this.playInFlight = false;
            this.awaitingGesture = false;
            this.waitingForVolume = false;

            const track = this.currentTrack;
            if (!track || this.audio.paused) {
                this._stopPlayback();
                return Promise.resolve();
            }

            const fadeToken = ++this.jukeboxFadeToken;
            const startVolume = Math.max(0, Math.min(1, Number(this.audio.volume) || 0));
            this.jukeboxFadeInProgress = true;

            return new Promise((resolve) => {
                let step = 0;
                const finish = () => {
                    if (fadeToken !== this.jukeboxFadeToken) {
                        resolve();
                        return;
                    }
                    this.jukeboxFadeInProgress = false;
                    this._stopPlayback();
                    this._resumeAfterJukeboxIfReady();
                    this._render();
                    resolve();
                };
                const fadeStep = () => {
                    if (fadeToken !== this.jukeboxFadeToken || this.currentTrack !== track) {
                        this.jukeboxFadeInProgress = false;
                        this._resumeAfterJukeboxIfReady();
                        this._render();
                        resolve();
                        return;
                    }
                    step++;
                    this.audio.volume = startVolume *
                        Math.max(0, 1 - step / JUKEBOX_FADE_STEPS);
                    if (step >= JUKEBOX_FADE_STEPS) {
                        finish();
                    } else {
                        this.window.setTimeout(
                            fadeStep, JUKEBOX_FADE_MS / JUKEBOX_FADE_STEPS);
                    }
                };
                this.window.setTimeout(
                    fadeStep, JUKEBOX_FADE_MS / JUKEBOX_FADE_STEPS);
            });
        }

        _resumeAfterJukeboxIfReady() {
            if (this.jukeboxActive || this.jukeboxFadeInProgress ||
                this.currentTrack || !this.enabled || !this.gameReady ||
                this.tracks.length === 0 || this.timer) {
                return;
            }
            this._scheduleDelay(repeatDelayMs(this.random, this.frequencyIndex));
        }

        setEnabled(enabled) {
            this.enabled = !!enabled;
            try {
                this.window.localStorage.setItem(ENABLED_STORAGE_KEY, this.enabled ? '1' : '0');
            } catch (_error) { }

            this.awaitingGesture = false;
            this.waitingForVolume = false;
            if (!this.enabled) {
                this._stopPlayback();
                this._clearSchedule();
            } else {
                this._scheduleInitialDelay();
            }
            this._render();
        }

        playNow() {
            if (this.tracks.length === 0) return;
            if (this.jukeboxActive || this.jukeboxFadeInProgress) return;
            if (!this.enabled) {
                this.enabled = true;
                try {
                    this.window.localStorage.setItem(ENABLED_STORAGE_KEY, '1');
                } catch (_error) { }
            }
            this.awaitingGesture = false;
            this.waitingForVolume = false;
            this.failedTrackKeys.clear();
            this._clearSchedule();
            this._stopPlayback();
            this._playNextTrack(true);
            this._render();
        }

        nextTrack() {
            this.playNow();
        }

        previousTrack() {
            if (this.tracks.length === 0) return;
            const currentKey = this.currentTrack ? this.currentTrack.key : this.lastPlayedKey;
            let target = null;
            if (this.playHistory.length > 1) {
                if (this.playHistory[this.playHistory.length - 1] === currentKey) this.playHistory.pop();
                const previousKey = this.playHistory.pop();
                target = this.tracks.find((track) => track.key === previousKey) || null;
            }
            if (!target) {
                const currentIndex = this.tracks.findIndex((track) => track.key === currentKey);
                const previousIndex = currentIndex > 0 ? currentIndex - 1 : this.tracks.length - 1;
                target = this.tracks[previousIndex];
            }
            this._playSpecificTrackNow(target);
        }

        togglePaused() {
            if (this.jukeboxActive || this.jukeboxFadeInProgress) return;
            if (!this.currentTrack) {
                this.playNow();
                return;
            }
            if (!this.pausedByUser) {
                this.pausedByUser = true;
                try { this.audio.pause(); } catch (_error) { }
                this._render();
                return;
            }
            if (this._readGameMusicVolume() <= 0 || this.document.hidden) return;
            this.audio.play().then(() => {
                this.pausedByUser = false;
                this.awaitingGesture = false;
                this._render();
            }).catch(() => {
                this.awaitingGesture = true;
                this.notice = 'Use the play button once to let the browser resume music.';
                this._render();
            });
        }

        stopNow() {
            this.awaitingGesture = false;
            this.waitingForVolume = false;
            this._stopPlayback();
            if (this.enabled && this.tracks.length > 0) {
                this._scheduleDelay(repeatDelayMs(this.random, this.frequencyIndex));
            }
            this._render();
        }

        async _installPersistentHandles(handles) {
            const normalized = Array.from(handles || []).filter((handle) => handle &&
                (handle.kind === 'file' || handle.kind === 'directory')).slice(0, MAX_TRACKS);
            if (normalized.length === 0) return;

            this._stopPlayback();
            this._clearSchedule();
            this.handles = normalized;
            this.sessionOnly = false;
            await this._refreshPersistentHandles(false);
            try {
                const referencesSaved = await writeDatabaseRecord(this.database, this.handles);
                if (!referencesSaved) {
                    this.sessionOnly = true;
                    this.notice = 'Tracks are ready, but this browser can keep them only until the tab closes.';
                } else {
                    this.notice = this.tracks.length > 0
                        ? 'Only file references were saved; the audio stays in its original location.'
                        : this.notice;
                }
            } catch (error) {
                this.sessionOnly = true;
                this.notice = 'Tracks are ready, but this browser can keep them only until the tab closes.';
                console.warn('[MusicLibrary] File handles could not be persisted:', error && error.message ? error.message : error);
            }
            this._scheduleInitialDelay();
            this._render();
        }

        async _refreshPersistentHandles(requestPermission) {
            const tracks = [];
            let permissionNeeded = 0;
            let trackIndex = 0;
            let scannedEntries = 0;

            for (let sourceIndex = 0; sourceIndex < this.handles.length && tracks.length < MAX_TRACKS; sourceIndex++) {
                const handle = this.handles[sourceIndex];
                let permission = 'granted';
                try {
                    if (typeof handle.queryPermission === 'function') {
                        permission = await handle.queryPermission({ mode: 'read' });
                    }
                    if (permission !== 'granted' && requestPermission && typeof handle.requestPermission === 'function') {
                        permission = await handle.requestPermission({ mode: 'read' });
                    }
                } catch (_error) {
                    permission = 'denied';
                }
                if (permission !== 'granted') {
                    permissionNeeded++;
                    continue;
                }

                try {
                    if (handle.kind === 'file') {
                        const file = await handle.getFile();
                        if (isLikelyAudioFile(file)) {
                            tracks.push(this._trackFromHandle(handle, file, sourceIndex + ':' + trackIndex++));
                        }
                        continue;
                    }

                    const directoryQueue = [handle];
                    while (directoryQueue.length > 0 && tracks.length < MAX_TRACKS &&
                        scannedEntries < MAX_SCANNED_ENTRIES) {
                        const directory = directoryQueue.shift();
                        for await (const childHandle of directory.values()) {
                            scannedEntries++;
                            if (!childHandle) continue;
                            if (childHandle.kind === 'directory') {
                                directoryQueue.push(childHandle);
                            } else if (childHandle.kind === 'file') {
                                const file = await childHandle.getFile();
                                if (isLikelyAudioFile(file)) {
                                    tracks.push(this._trackFromHandle(
                                        childHandle, file, sourceIndex + ':' + trackIndex++));
                                }
                            }
                            if (tracks.length >= MAX_TRACKS || scannedEntries >= MAX_SCANNED_ENTRIES) break;
                        }
                    }
                } catch (error) {
                    permissionNeeded++;
                    console.warn('[MusicLibrary] A saved source could not be read:', error && error.message ? error.message : error);
                }
            }

            this.tracks = tracks;
            this.tracks.sort((left, right) => left.name.localeCompare(
                right.name, undefined, { sensitivity: 'base', numeric: true }));
            this.permissionNeeded = permissionNeeded;
            this.shuffleOrder = [];
            this.sequentialIndex = 0;
            this.failedTrackKeys.clear();
            this.playHistory = [];
            if (permissionNeeded > 0 && tracks.length === 0) {
                this.notice = 'Saved music needs permission again. Use Refresh files to reconnect it.';
            } else if (tracks.length === 0 && this.handles.length > 0) {
                this.notice = 'No supported audio files were found in the selected source.';
            }
        }

        _trackFromHandle(handle, file, keyPrefix) {
            return {
                key: 'handle:' + keyPrefix + ':' + file.name + ':' + file.size + ':' + file.lastModified,
                name: file.name,
                size: file.size,
                type: file.type,
                handle
            };
        }

        _fallbackMetadata(track) {
            return {
                title: fallbackTrackTitle(track && track.name),
                artist: 'Unknown artist',
                artwork: null
            };
        }

        async _loadTrackMetadata(track, file, attempt) {
            if (!track) return;
            if (!track.metadataPromise) {
                track.metadataPromise = (async () => {
                    const parsed = await readAudioMetadata(file);
                    const artwork = await artworkToNativePixels(this.window, parsed.artwork);
                    return {
                        title: cleanMetadataText(parsed.title) || fallbackTrackTitle(track.name),
                        artist: cleanMetadataText(parsed.artist) || 'Unknown artist',
                        artwork
                    };
                })().catch(() => this._fallbackMetadata(track));
            }
            const metadata = await track.metadataPromise;
            track.metadata = metadata || this._fallbackMetadata(track);
            if (attempt !== this.playAttempt || this.currentTrack !== track) return;
            this.artworkRevision++;
            this._render();
        }

        async _deleteSavedHandles() {
            try {
                await deleteDatabaseRecord(this.database);
            } catch (error) {
                console.warn('[MusicLibrary] Saved references could not be cleared:', error && error.message ? error.message : error);
            }
        }

        _readEnabledSetting() {
            try {
                return this.window.localStorage.getItem(ENABLED_STORAGE_KEY) !== '0';
            } catch (_error) {
                return true;
            }
        }

        _readBooleanSetting(key, fallback) {
            try {
                const value = this.window.localStorage.getItem(key);
                if (value === '0') return false;
                if (value === '1') return true;
            } catch (_error) { }
            return fallback;
        }

        _readFrequencySetting() {
            try {
                const stored = this.window.localStorage.getItem(FREQUENCY_STORAGE_KEY);
                if (stored === null || stored === '') return DEFAULT_FREQUENCY_INDEX;
                const value = Number(stored);
                if (Number.isInteger(value) && value >= 0 && value < FREQUENCY_PROFILES.length) return value;
                // The retired four-profile layout stored Rare as index 3.
                if (value === 3) return 2;
            } catch (_error) { }
            return DEFAULT_FREQUENCY_INDEX;
        }

        _readGameMusicVolume() {
            let text = '';
            try {
                const filesystem = this.window.FS || (this.window.Module && this.window.Module.FS);
                if (filesystem && typeof filesystem.readFile === 'function') {
                    text = filesystem.readFile('/home/webuser/game/options.txt', { encoding: 'utf8' });
                }
            } catch (_error) { }
            this.gameMusicVolume = parseMusicVolume(text, this.gameMusicVolume);
            this.gameSoundVolume = parseSoundVolume(text, this.gameSoundVolume);
            if (!this.nativeMasterMuteKnown) {
                this.masterMuted = this.gameSoundVolume <= 0;
            }
            return this.masterMuted ? 0 : this.gameMusicVolume;
        }

        _startSchedulerIfReady() {
            if (!this.enabled || !this.gameReady || this.tracks.length === 0 ||
                this.currentTrack || this.timer || this.awaitingGesture ||
                this.jukeboxActive || this.jukeboxFadeInProgress) return;
            this._scheduleInitialDelay();
        }

        _scheduleInitialDelay() {
            if (!this.enabled || !this.gameReady || this.tracks.length === 0) return;
            this._scheduleDelay(initialDelayMs(this.random, this.frequencyIndex));
        }

        _scheduleDelay(delay) {
            this._clearSchedule();
            if (!this.enabled || !this.gameReady || this.tracks.length === 0 ||
                this.jukeboxActive || this.jukeboxFadeInProgress) return;
            const safeDelay = Math.max(0, Number(delay || 0));
            this.nextPlayAt = Date.now() + safeDelay;
            if (this.document.hidden) {
                this.remainingDelayMs = safeDelay;
            } else {
                this.timer = this.window.setTimeout(() => this._onScheduleDue(), safeDelay);
            }
            this._render();
        }

        _clearSchedule() {
            if (this.timer) this.window.clearTimeout(this.timer);
            this.timer = null;
            this.nextPlayAt = 0;
            this.remainingDelayMs = null;
        }

        _onScheduleDue() {
            this.timer = null;
            this.nextPlayAt = 0;
            this.remainingDelayMs = null;
            if (!this.enabled || !this.gameReady || this.tracks.length === 0) return;
            if (this._readGameMusicVolume() <= 0) {
                this.waitingForVolume = true;
                this.timer = this.window.setTimeout(() => this._onScheduleDue(), 2000);
                this._render();
                return;
            }
            this.waitingForVolume = false;
            this._playNextTrack(false);
        }

        _takeNextTrack() {
            const eligible = this.tracks.filter((track) => !this.failedTrackKeys.has(track.key));
            if (eligible.length === 0) return null;

            if (!this.shuffle) {
                const track = eligible[this.sequentialIndex % eligible.length];
                this.sequentialIndex = (this.sequentialIndex + 1) % eligible.length;
                return track;
            }

            const eligibleKeys = new Set(eligible.map((track) => track.key));
            this.shuffleOrder = this.shuffleOrder.filter((key) => eligibleKeys.has(key));
            if (this.shuffleOrder.length === 0) {
                this.shuffleOrder = buildShuffleOrder(Array.from(eligibleKeys), this.lastPlayedKey, this.random);
            }
            const key = this.shuffleOrder.shift();
            return eligible.find((track) => track.key === key) || null;
        }

        _putTrackBack(track) {
            if (!track) return;
            if (this.shuffle) {
                this.shuffleOrder.unshift(track.key);
                return;
            }
            const eligible = this.tracks.filter((candidate) => !this.failedTrackKeys.has(candidate.key));
            const index = eligible.findIndex((candidate) => candidate.key === track.key);
            if (index >= 0) this.sequentialIndex = index;
        }

        async _playNextTrack(userInitiated) {
            if (this.playInFlight || !this.enabled || this.tracks.length === 0 ||
                this.document.hidden || this.jukeboxActive ||
                this.jukeboxFadeInProgress) return;
            this.playInFlight = true;
            const loopId = ++this.playLoopId;
            try {
                while (this.enabled && loopId === this.playLoopId) {
                    const track = this._takeNextTrack();
                    if (!track) {
                        this.failedTrackKeys.clear();
                        this.notice = 'No selected track could be played. The library will try again later.';
                        this._scheduleDelay(repeatDelayMs(this.random, this.frequencyIndex));
                        return;
                    }
                    const result = await this._beginTrack(track, userInitiated);
                    if (result === 'playing' || result === 'blocked') return;
                }
            } finally {
                if (loopId === this.playLoopId) this.playInFlight = false;
                this._render();
            }
        }

        _playSpecificTrackNow(track) {
            if (!track || this.jukeboxActive || this.jukeboxFadeInProgress) return;
            if (!this.enabled) {
                this.enabled = true;
                try { this.window.localStorage.setItem(ENABLED_STORAGE_KEY, '1'); } catch (_error) { }
            }
            this.awaitingGesture = false;
            this.waitingForVolume = false;
            this.failedTrackKeys.delete(track.key);
            this._clearSchedule();
            this._stopPlayback();
            this.playInFlight = true;
            const loopId = ++this.playLoopId;
            this._beginTrack(track, true).then((result) => {
                if (loopId !== this.playLoopId || result === 'playing' || result === 'blocked') return;
                this.window.setTimeout(() => this._playNextTrack(true), 0);
            }).finally(() => {
                if (loopId === this.playLoopId) this.playInFlight = false;
                this._render();
            });
        }

        async _beginTrack(track, userInitiated) {
            if (this.jukeboxActive || this.jukeboxFadeInProgress) return 'blocked';
            const attempt = ++this.playAttempt;
            let file;
            try {
                file = track.file || await track.handle.getFile();
                if (!isLikelyAudioFile(file)) throw new Error('Unsupported audio file');
            } catch (error) {
                this.failedTrackKeys.add(track.key);
                this.notice = track.name + ' is no longer available and was skipped.';
                return 'failed';
            }
            if (attempt !== this.playAttempt) return 'failed';

            this._clearCurrentAudio(false);
            this.currentTrack = track;
            this.artworkRevision++;
            this.pausedByUser = false;
            this.currentObjectUrl = this.window.URL.createObjectURL(file);
            this.audio.src = this.currentObjectUrl;
            this.audio.volume = this._readGameMusicVolume();
            this.audio.preload = 'none';

            if (this.audio.volume <= 0) {
                this.waitingForVolume = true;
                this._clearCurrentAudio(false);
                this._putTrackBack(track);
                this.timer = this.window.setTimeout(() => this._onScheduleDue(), 2000);
                return 'blocked';
            }

            // Metadata is intentionally loaded only for the active track. Audio
            // can begin immediately while the bounded tag/cover read completes.
            this._loadTrackMetadata(track, file, attempt);
            this._render();

            try {
                await this.audio.play();
                if (attempt !== this.playAttempt || this.currentTrack !== track) return 'failed';
                this.lastPlayedKey = track.key;
                if (this.playHistory[this.playHistory.length - 1] !== track.key) {
                    this.playHistory.push(track.key);
                    if (this.playHistory.length > 50) this.playHistory.shift();
                }
                this.awaitingGesture = false;
                this.notice = '';
                return 'playing';
            } catch (error) {
                if (attempt !== this.playAttempt || this.currentTrack !== track) return 'failed';
                const blocked = error && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
                this._clearCurrentAudio(false);
                if (blocked) {
                    this._putTrackBack(track);
                    this.awaitingGesture = true;
                    this.notice = userInitiated
                        ? 'Playback was blocked by the browser. Try Play now again.'
                        : 'The browser needs a tap before music can start. Use Play now once.';
                    return 'blocked';
                }
                this.failedTrackKeys.add(track.key);
                this.notice = track.name + ' could not be decoded and was skipped.';
                return 'failed';
            }
        }

        _stopPlayback() {
            this.playAttempt++;
            this.playLoopId++;
            this.playInFlight = false;
            this.pausedForVisibility = false;
            this.pausedForMutedVolume = false;
            this.pausedByUser = false;
            this._clearCurrentAudio(true);
        }

        _clearCurrentAudio(pause) {
            const objectUrl = this.currentObjectUrl;
            this.currentTrack = null;
            this.currentObjectUrl = '';
            if (pause !== false) {
                try { this.audio.pause(); } catch (_error) { }
            }
            try {
                this.audio.removeAttribute('src');
                this.audio.load();
            } catch (_error) { }
            if (objectUrl) {
                try { this.window.URL.revokeObjectURL(objectUrl); } catch (_error) { }
            }
        }

        _onTrackEnded() {
            if (!this.currentTrack) return;
            this._clearCurrentAudio(false);
            this.failedTrackKeys.clear();
            if (this.enabled) this._scheduleDelay(repeatDelayMs(this.random, this.frequencyIndex));
            this._render();
        }

        _onTrackError() {
            const track = this.currentTrack;
            if (!track) return;
            this.failedTrackKeys.add(track.key);
            this.notice = track.name + ' could not be played and was skipped.';
            this._clearCurrentAudio(false);
            if (!this.playInFlight) {
                this.window.setTimeout(() => this._playNextTrack(false), 1000);
            }
            this._render();
        }

        _pollVolume() {
            if (this.jukeboxActive || this.jukeboxFadeInProgress) return;
            if (!this.currentTrack && !this.waitingForVolume) return;
            const volume = this._readGameMusicVolume();
            this.audio.volume = volume;
            if (this.currentTrack && volume <= 0 && !this.audio.paused) {
                this.pausedForMutedVolume = true;
                this.audio.pause();
            } else if (this.currentTrack && volume > 0 && this.pausedForMutedVolume &&
                !this.pausedByUser && !this.document.hidden) {
                this.pausedForMutedVolume = false;
                this.audio.play().catch(() => {
                    this.awaitingGesture = true;
                    this.notice = 'Use Play now once to let the browser resume music.';
                    this._render();
                });
            }
            if (this.waitingForVolume && volume > 0 && !this.currentTrack) {
                this.waitingForVolume = false;
                if (this.timer) this.window.clearTimeout(this.timer);
                this.timer = null;
                this._onScheduleDue();
            }
        }

        _onVisibilityChange() {
            if (this.document.hidden) {
                if (this.timer && this.nextPlayAt) {
                    this.remainingDelayMs = Math.max(0, this.nextPlayAt - Date.now());
                    this.window.clearTimeout(this.timer);
                    this.timer = null;
                }
                if (this.currentTrack && !this.audio.paused) {
                    this.pausedForVisibility = true;
                    this.audio.pause();
                }
                return;
            }

            if (this.currentTrack && this.pausedForVisibility &&
                this.gameMusicVolume > 0 && !this.jukeboxActive &&
                !this.jukeboxFadeInProgress) {
                this.pausedForVisibility = false;
                this.audio.play().catch(() => {
                    this.awaitingGesture = true;
                    this.notice = 'Use Play now once to let the browser resume music.';
                    this._render();
                });
            } else if (!this.currentTrack && this.remainingDelayMs !== null) {
                const remaining = this.remainingDelayMs;
                this._scheduleDelay(remaining);
            }
        }

        _bindEvents() {
            const pickerGestureHandler = (event) => this._handlePickerGesture(event);
            ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']
                .forEach((eventName) => {
                    this.document.addEventListener(eventName, pickerGestureHandler, { capture: true, passive: false });
                });
            this.fileInput.addEventListener('change', () => {
                const files = this.fileInput.files;
                this.useSessionFiles(files);
                this.fileInput.value = '';
            });
            this.folderInput.addEventListener('change', () => {
                const files = this.folderInput.files;
                this.useSessionFiles(files);
                this.folderInput.value = '';
            });

            this.audio.addEventListener('ended', () => this._onTrackEnded());
            this.audio.addEventListener('error', () => this._onTrackError());
            this.document.addEventListener('visibilitychange', () => this._onVisibilityChange());
            this.window.addEventListener('mcpe-first-frame', () => this.markGameReady());

            this.window.setInterval(() => {
                this._pollVolume();
                this._render();
            }, 1000);
        }

        _createFileInput() {
            const fileInput = this.document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'audio/*,.aac,.flac,.m4a,.mp3,.oga,.ogg,.wav,.webm';
            fileInput.multiple = true;
            fileInput.hidden = true;
            this.document.body.appendChild(fileInput);
            this.fileInput = fileInput;

            const folderInput = this.document.createElement('input');
            folderInput.type = 'file';
            folderInput.accept = fileInput.accept;
            folderInput.multiple = true;
            folderInput.hidden = true;
            folderInput.setAttribute('webkitdirectory', '');
            folderInput.webkitdirectory = true;
            this.document.body.appendChild(folderInput);
            this.folderInput = folderInput;
        }

        _statusText() {
            if (!this.enabled) return 'Custom music is off.';
            if (this.jukeboxActive || this.jukeboxFadeInProgress) {
                return 'Jukebox record playing. Custom music will resume afterward.';
            }
            if (this.currentTrack) {
                const metadata = this.currentTrack.metadata || this._fallbackMetadata(this.currentTrack);
                return 'Playing: ' + metadata.title + ' - ' + metadata.artist;
            }
            if (this.awaitingGesture) return 'Ready for browser permission. Use Play now.';
            if (this.waitingForVolume) return this.masterMuted
                ? 'Music paused while game audio is muted.'
                : 'Waiting for the in-game Music volume to be raised.';
            if (this.permissionNeeded > 0 && this.tracks.length === 0) return 'Saved music needs file access again.';
            if (this.tracks.length === 0) return 'Choose a folder or music files to begin.';
            if (this.document.hidden && this.remainingDelayMs !== null) return 'Music timer paused while this tab is hidden.';
            if (this.nextPlayAt) return 'Next track in about ' + formatDuration(this.nextPlayAt - Date.now()) + '.';
            if (!this.gameReady) return 'Music will start after the game is ready.';
            return this.tracks.length + (this.tracks.length === 1 ? ' track ready.' : ' tracks ready.');
        }

        _render() {
            const hasLibrary = this.handles.length > 0 || this.tracks.length > 0;
            const message = this._statusText() + (this.notice ? '\n' + this.notice : '');
            const metadata = this.currentTrack
                ? (this.currentTrack.metadata || this._fallbackMetadata(this.currentTrack))
                : { title: '', artist: '', artwork: null };
            const artwork = metadata.artwork || { pixels: EMPTY_ARTWORK, width: 0, height: 0 };
            const state = {
                trackCount: this.tracks.length,
                hasLibrary,
                enabled: this.enabled,
                shuffle: this.shuffle,
                frequencyIndex: this.frequencyIndex,
                playing: !!this.currentTrack,
                paused: this.pausedByUser,
                canRefresh: this.handles.length > 0,
                folderPickerSupported: !!this.folderInput,
                message,
                trackTitle: metadata.title,
                trackArtist: metadata.artist,
                artworkRevision: this.artworkRevision,
                artworkPixels: artwork.pixels,
                artworkWidth: artwork.width,
                artworkHeight: artwork.height
            };
            const snapshot = JSON.stringify({
                trackCount: state.trackCount,
                hasLibrary: state.hasLibrary,
                enabled: state.enabled,
                shuffle: state.shuffle,
                frequencyIndex: state.frequencyIndex,
                playing: state.playing,
                paused: state.paused,
                canRefresh: state.canRefresh,
                folderPickerSupported: state.folderPickerSupported,
                message: state.message,
                trackTitle: state.trackTitle,
                trackArtist: state.trackArtist,
                artworkRevision: state.artworkRevision,
                artworkWidth: state.artworkWidth,
                artworkHeight: state.artworkHeight
            });
            if (snapshot === this.nativeStateSnapshot) return;
            this.pendingNativeState = { state, snapshot };
            if (this.nativeStateFlushPending) return;
            this.nativeStateFlushPending = true;
            this.window.setTimeout(() => {
                this.nativeStateFlushPending = false;
                const pending = this.pendingNativeState;
                this.pendingNativeState = null;
                if (!pending) return;
                const module = this.window.Module;
                if (!module || typeof module.ccall !== 'function') return;
                try {
                    const next = pending.state;
                    module.ccall('mcpe_setMusicLibraryState', 'v',
                        ['number', 'number', 'number', 'number', 'number', 'number', 'number', 'number',
                            'string', 'string', 'string', 'number', 'array', 'number', 'number', 'number'],
                        [next.trackCount, next.hasLibrary ? 1 : 0, next.enabled ? 1 : 0,
                            next.shuffle ? 1 : 0, next.frequencyIndex, next.playing ? 1 : 0,
                            next.canRefresh ? 1 : 0, next.folderPickerSupported ? 1 : 0, next.message,
                            next.trackTitle, next.trackArtist, next.artworkRevision, next.artworkPixels,
                            next.artworkWidth, next.artworkHeight, next.paused ? 1 : 0]);
                    this.nativeStateSnapshot = pending.snapshot;
                } catch (_error) {
                    // The current WASM build may predate the native Music options pane.
                }
            }, 0);
        }
    }

    return {
        AUDIO_FILE_PATTERN,
        BrowserMusicLibrary,
        CONSOLE_NORMAL_DELAY_MAX_TICKS,
        DEFAULT_FREQUENCY_INDEX,
        FREQUENCY_PROFILES,
        INITIAL_DELAY_MAX_MS,
        JUKEBOX_FADE_MS,
        JUKEBOX_FADE_STEPS,
        MAX_SCANNED_ENTRIES,
        MAX_TRACKS,
        MAX_METADATA_BYTES,
        REPEAT_DELAY_MAX_MS,
        REPEAT_DELAY_MIN_MS,
        MUSIC_TICK_MS,
        MUSIC_TICKS_PER_SECOND,
        buildShuffleOrder,
        consoleMusicDelayMs,
        getFrequencyProfile,
        fallbackTrackTitle,
        initialDelayMs,
        isLikelyAudioFile,
        parseAudioMetadataBytes,
        parseId3Metadata,
        parseMusicVolume,
        parseSoundVolume,
        readAudioMetadata,
        repeatDelayMs
    };
});
