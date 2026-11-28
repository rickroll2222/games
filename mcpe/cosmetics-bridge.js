(function () {
    const DEFAULT_SKIN = 'mob/char.png';
    const LOCAL_PROFILE_KEY = 'mcpe_cosmetics_local_profile';
    const REMOTE_PROFILE_KEY = 'mcpe_cosmetics_remote_profiles';
    const RUNTIME_ROOT = '/data/images';
    const PERSISTENT_ROOT = '/home/webuser/game/cache/cosmetics';
    const SKIN_MAX_BYTES = 1024 * 1024;
    const CAPE_MAX_BYTES = 512 * 1024;
    const REQUEST_TIMEOUT_MS = 8000;
    const MAX_REMOTE_PROFILES = 64;

    function safeJsonParse(raw, fallbackValue) {
        if (!raw) {
            return fallbackValue;
        }
        try {
            return JSON.parse(raw);
        } catch (err) {
            return fallbackValue;
        }
    }

    function readStoredJson(key, fallbackValue) {
        try {
            return safeJsonParse(window.localStorage.getItem(key), fallbackValue);
        } catch (err) {
            return fallbackValue;
        }
    }

    function writeStoredJson(key, value) {
        try {
            if (value === null || value === undefined) {
                window.localStorage.removeItem(key);
                return;
            }
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
        }
    }

    function fileExists(path) {
        try {
            if (!window.FS) {
                return false;
            }
            window.FS.stat(path);
            return true;
        } catch (err) {
            return false;
        }
    }

    function ensureDir(path) {
        if (!window.FS || !path) {
            return;
        }
        try {
            window.FS.mkdirTree(path);
        } catch (err) {
        }
    }

    function sanitizeFileToken(value, fallbackValue) {
        const normalized = String(value || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48);
        return normalized || fallbackValue;
    }

    function normalizeProfile(profile, username, uuid) {
        const source = profile || {};
        const normalizedUsername = String(source.username || username || '').trim();
        const normalizedUuid = String(source.mcpeUuid || source.uuid || uuid || '').trim();
        const skinValue = String(source.skinValue || '');
        const capeValue = String(source.capeValue || '');
        const skinHash = String(source.skinHash || '');
        const capeHash = String(source.capeHash || '');
        return {
            username: normalizedUsername,
            uuid: normalizedUuid,
            remoteId: String(source.remoteId || source.identityKey || '').trim(),
            skinValue: skinValue,
            capeValue: capeValue,
            skinHash: skinHash,
            capeHash: capeHash,
            cachedAt: Number.isFinite(Number(source.cachedAt)) ? Number(source.cachedAt) : 0,
            hasSkin: source.hasSkin === true || !!skinValue || !!skinHash,
            hasCape: source.hasCape === true || !!capeValue || !!capeHash
        };
    }

    function sameProfileValue(a, b) {
        return !!a && !!b &&
            !!a.hasSkin === !!b.hasSkin &&
            !!a.hasCape === !!b.hasCape &&
            String(a.skinHash || '') === String(b.skinHash || '') &&
            String(a.capeHash || '') === String(b.capeHash || '');
    }

    function resolveRemoteProfileKey(remoteId, username) {
        const normalizedRemoteId = String(remoteId || '').trim();
        if (normalizedRemoteId) {
            return 'id:' + normalizedRemoteId;
        }
        const normalizedUsername = String(username || '').trim().toLowerCase();
        return normalizedUsername ? 'name:' + normalizedUsername : '';
    }

    function buildTexturePaths(kind, scopeToken, valueHash) {
        const folder = kind === 'cape' ? 'capes' : 'skins';
        const hashToken = sanitizeFileToken(valueHash, 'default');
        const fileName = sanitizeFileToken(scopeToken, 'player') + '-' + hashToken + '.png';
        return {
            relative: folder + '/' + fileName,
            runtime: RUNTIME_ROOT + '/' + folder + '/' + fileName,
            persistent: PERSISTENT_ROOT + '/' + folder + '/' + fileName
        };
    }

    async function fetchResponse(url, handleResponse) {
        const controller = new AbortController();
        const timeout = setTimeout(function () {
            controller.abort();
        }, REQUEST_TIMEOUT_MS);
        try {
            const response = await fetch(url, {
                method: 'GET',
                cache: 'no-store',
                credentials: 'same-origin',
                signal: controller.signal
            });
            return handleResponse ? await handleResponse(response) : response;
        } finally {
            clearTimeout(timeout);
        }
    }

    async function fetchJson(url) {
        return fetchResponse(url, async function (response) {
            if (!response.ok) {
                throw new Error('Request failed: ' + response.status);
            }
            return response.json();
        });
    }

    async function fetchBinary(url) {
        return fetchResponse(url, async function (response) {
            if (!response.ok) {
                // A 204 means "this player has no texture" and is already handled by
                // the empty-buffer path below. Anything else is a real failure that
                // would otherwise drop the player to the default skin with no trace,
                // since callers treat a null return as "nothing to apply".
                console.warn('[Cosmetics] Texture request failed: ' + response.status + ' ' + url);
                return null;
            }
            const buffer = await response.arrayBuffer();
            const bytes = new Uint8Array(buffer);
            return bytes.length ? bytes : null;
        });
    }

    function getPngDimensions(bytes) {
        if (!bytes || bytes.length < 24) {
            return null;
        }
        const signature = [137, 80, 78, 71, 13, 10, 26, 10];
        for (let i = 0; i < signature.length; i += 1) {
            if (bytes[i] !== signature[i]) {
                return null;
            }
        }
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        return {
            width: view.getUint32(16, false),
            height: view.getUint32(20, false)
        };
    }

    function validateTextureBytes(kind, bytes) {
        const maxBytes = kind === 'cape' ? CAPE_MAX_BYTES : SKIN_MAX_BYTES;
        if (!bytes || !bytes.length || bytes.length > maxBytes) {
            return false;
        }
        const dimensions = getPngDimensions(bytes);
        if (!dimensions) {
            return false;
        }
        if (kind === 'cape') {
            return dimensions.width === 64 && dimensions.height === 32;
        }
        return dimensions.width === 64 && (dimensions.height === 32 || dimensions.height === 64);
    }

    const cosmeticsBridge = {
        _initialized: false,
        _syncTimer: null,
        _localProfile: null,
        _remoteProfiles: {},
        _localRequestPromise: null,
        _remoteRequestPromises: {},

        init: function () {
            if (this._initialized) {
                return;
            }
            ensureDir(RUNTIME_ROOT + '/skins');
            ensureDir(RUNTIME_ROOT + '/capes');
            ensureDir(PERSISTENT_ROOT + '/skins');
            ensureDir(PERSISTENT_ROOT + '/capes');

            const storedLocalProfile = readStoredJson(LOCAL_PROFILE_KEY, null);
            this._localProfile = storedLocalProfile ? normalizeProfile(storedLocalProfile, '', '') : null;
            const storedRemoteProfiles = readStoredJson(REMOTE_PROFILE_KEY, {});
            this._remoteProfiles = {};
            if (storedRemoteProfiles && typeof storedRemoteProfiles === 'object') {
                Object.keys(storedRemoteProfiles).forEach((key) => {
                    this._remoteProfiles[key] = normalizeProfile(storedRemoteProfiles[key], '', '');
                });
            }
            if (this._pruneRemoteProfiles()) {
                writeStoredJson(REMOTE_PROFILE_KEY, this._remoteProfiles);
            }
            this._initialized = true;

            if (this._localProfile && (this._localProfile.skinHash || this._localProfile.capeHash || this._localProfile.username || this._localProfile.uuid)) {
                this._applyLocalCachedProfile(this._localProfile);
            }
        },

        _schedulePersistentSync: function () {
            if (this._syncTimer) {
                clearTimeout(this._syncTimer);
            }
            this._syncTimer = setTimeout(() => {
                this._syncTimer = null;
                if (window.MCPEBridge && typeof window.MCPEBridge.syncFS === 'function') {
                    window.MCPEBridge.syncFS(false).catch(function (err) {
                        console.warn('[Cosmetics] Failed to sync cached files:', err && err.message ? err.message : err);
                    });
                }
            }, 250);
        },

        _copyPersistentToRuntime: function (paths) {
            if (!paths || !fileExists(paths.persistent) || !window.FS) {
                return false;
            }
            try {
                const bytes = window.FS.readFile(paths.persistent);
                window.FS.writeFile(paths.runtime, bytes);
                return true;
            } catch (err) {
                console.warn('[Cosmetics] Failed to restore runtime texture:', err && err.message ? err.message : err);
                return false;
            }
        },

        _storePersistentTexture: function (paths, bytes) {
            if (!paths || !bytes || !bytes.length || !window.FS) {
                return false;
            }
            try {
                window.FS.writeFile(paths.persistent, bytes);
                window.FS.writeFile(paths.runtime, bytes);
                this._schedulePersistentSync();
                return true;
            } catch (err) {
                console.warn('[Cosmetics] Failed to cache texture:', err && err.message ? err.message : err);
                return false;
            }
        },

        _resolveCachedTexture: function (kind, scopeToken, valueHash) {
            if (!valueHash) {
                return '';
            }
            const paths = buildTexturePaths(kind, scopeToken, valueHash);
            if (fileExists(paths.runtime)) {
                return paths.relative;
            }
            if (!this._copyPersistentToRuntime(paths)) {
                return '';
            }
            return paths.relative;
        },

        _loadTextureIntoCache: async function (kind, scopeToken, valueHash, url) {
            if (!valueHash || !url) {
                return '';
            }
            const paths = buildTexturePaths(kind, scopeToken, valueHash);
            if (fileExists(paths.runtime) || this._copyPersistentToRuntime(paths)) {
                return paths.relative;
            }
            let bytes = null;
            try {
                bytes = await fetchBinary(url);
            } catch (err) {
                console.warn('[Cosmetics] Failed to fetch ' + kind + ' texture:', err && err.message ? err.message : err);
                return '';
            }
            if (!bytes) {
                return '';
            }
            if (!validateTextureBytes(kind, bytes)) {
                console.warn('[Cosmetics] Rejected invalid ' + kind + ' texture from ' + url);
                return '';
            }
            if (!this._storePersistentTexture(paths, bytes)) {
                return '';
            }
            return paths.relative;
        },

        _applyNativeLocal: function (skinTexture, capeTexture) {
            if (!window.Module || !Module.ccall) {
                return;
            }
            Module.ccall(
                'mcpe_applyLocalPlayerCosmetics',
                'v',
                ['string', 'string'],
                [skinTexture || DEFAULT_SKIN, capeTexture || '']);
        },

        _applyNativeRemote: function (remoteId, username, skinTexture, capeTexture) {
            if ((!remoteId && !username) || !window.Module || !Module.ccall) {
                return;
            }
            Module.ccall(
                'mcpe_applyRemotePlayerCosmetics',
                'v',
                ['string', 'string', 'string', 'string'],
                [remoteId || '', username || '', skinTexture || DEFAULT_SKIN, capeTexture || '']);
        },

        _persistLocalProfile: function (profile) {
            const nextProfile = normalizeProfile(profile, '', '');
            this._cleanupReplacedProfileTextures('self', this._localProfile, nextProfile);
            this._localProfile = nextProfile;
            writeStoredJson(LOCAL_PROFILE_KEY, this._localProfile);
        },

        _persistRemoteProfile: function (remoteId, username, profile) {
            const key = resolveRemoteProfileKey(remoteId, username);
            if (!key) {
                return;
            }
            const scopeToken = 'remote-' + sanitizeFileToken(remoteId || username, 'player');
            const nextProfile = normalizeProfile({
                ...profile,
                remoteId: String(remoteId || '').trim(),
                cachedAt: Date.now()
            }, username, '');
            this._cleanupReplacedProfileTextures(scopeToken, this._remoteProfiles[key], nextProfile);
            this._remoteProfiles[key] = nextProfile;
            this._pruneRemoteProfiles();
            writeStoredJson(REMOTE_PROFILE_KEY, this._remoteProfiles);
        },

        _pruneRemoteProfiles: function () {
            const keys = Object.keys(this._remoteProfiles);
            if (keys.length <= MAX_REMOTE_PROFILES) {
                return false;
            }
            keys.sort((left, right) => {
                return Number(this._remoteProfiles[left].cachedAt || 0) - Number(this._remoteProfiles[right].cachedAt || 0);
            });
            const removeCount = keys.length - MAX_REMOTE_PROFILES;
            for (let i = 0; i < removeCount; i += 1) {
                const key = keys[i];
                const profile = this._remoteProfiles[key];
                const scopeToken = 'remote-' + sanitizeFileToken(profile.remoteId || profile.username, 'player');
                this._clearProfileTextures(scopeToken, profile);
                delete this._remoteProfiles[key];
            }
            this._schedulePersistentSync();
            return true;
        },

        _clearLocalProfile: function () {
            this._localProfile = null;
            writeStoredJson(LOCAL_PROFILE_KEY, null);
        },

        _removeTextureFiles: function (paths) {
            if (!paths || !window.FS) {
                return;
            }
            try {
                if (fileExists(paths.runtime)) {
                    window.FS.unlink(paths.runtime);
                }
            } catch (err) {
            }
            try {
                if (fileExists(paths.persistent)) {
                    window.FS.unlink(paths.persistent);
                }
            } catch (err) {
            }
        },

        _clearProfileTextures: function (scopeToken, profile) {
            if (!profile) {
                return;
            }
            if (profile.skinHash) {
                this._removeTextureFiles(buildTexturePaths('skin', scopeToken, profile.skinHash));
            }
            if (profile.capeHash) {
                this._removeTextureFiles(buildTexturePaths('cape', scopeToken, profile.capeHash));
            }
        },

        _cleanupReplacedProfileTextures: function (scopeToken, previousProfile, nextProfile) {
            if (!previousProfile || !nextProfile) {
                return;
            }
            if (previousProfile.skinHash && previousProfile.skinHash !== nextProfile.skinHash &&
                (!nextProfile.hasSkin || this._resolveCachedTexture('skin', scopeToken, nextProfile.skinHash))) {
                this._removeTextureFiles(buildTexturePaths('skin', scopeToken, previousProfile.skinHash));
            }
            if (previousProfile.capeHash && previousProfile.capeHash !== nextProfile.capeHash &&
                (!nextProfile.hasCape || this._resolveCachedTexture('cape', scopeToken, nextProfile.capeHash))) {
                this._removeTextureFiles(buildTexturePaths('cape', scopeToken, previousProfile.capeHash));
            }
        },

        _applyLocalCachedProfile: function (profile) {
            const scopeToken = 'self';
            const skinTexture = profile.skinHash
                ? (this._resolveCachedTexture('skin', scopeToken, profile.skinHash) || DEFAULT_SKIN)
                : DEFAULT_SKIN;
            const capeTexture = profile.capeHash
                ? this._resolveCachedTexture('cape', scopeToken, profile.capeHash)
                : '';
            this._applyNativeLocal(skinTexture, capeTexture);
        },

        _applyRemoteCachedProfile: function (remoteId, username, profile) {
            const scopeToken = 'remote-' + sanitizeFileToken(remoteId || username, 'player');
            const skinTexture = profile.skinHash
                ? (this._resolveCachedTexture('skin', scopeToken, profile.skinHash) || DEFAULT_SKIN)
                : DEFAULT_SKIN;
            const capeTexture = profile.capeHash
                ? this._resolveCachedTexture('cape', scopeToken, profile.capeHash)
                : '';
            this._applyNativeRemote(remoteId, username, skinTexture, capeTexture);
        },

        _hasCachedProfileAssets: function (profile, scopeToken) {
            if (!profile) {
                return false;
            }
            const hasSkin = !profile.hasSkin || !!this._resolveCachedTexture('skin', scopeToken, profile.skinHash);
            const hasCape = !profile.hasCape || !!this._resolveCachedTexture('cape', scopeToken, profile.capeHash);
            return hasSkin && hasCape;
        },

        _applyResolvedLocalProfile: async function (profile) {
            const scopeToken = 'self';
            const skinPath = profile.hasSkin
                ? await this._loadTextureIntoCache('skin', scopeToken, profile.skinHash, '/auth/my-skin-texture')
                : '';
            const capePath = profile.hasCape
                ? await this._loadTextureIntoCache('cape', scopeToken, profile.capeHash, '/auth/my-cape-texture')
                : '';
            if ((!profile.hasSkin || skinPath) && (!profile.hasCape || capePath)) {
                this._persistLocalProfile(profile);
            }
            this._applyNativeLocal(skinPath || DEFAULT_SKIN, capePath);
        },

        _applyResolvedRemoteProfile: async function (remoteId, username, profile) {
            const scopeToken = 'remote-' + sanitizeFileToken(remoteId || username, 'player');
            const encodedUsername = encodeURIComponent(username);
            const skinPath = profile.hasSkin
                ? await this._loadTextureIntoCache('skin', scopeToken, profile.skinHash, '/auth/public-skin-texture?username=' + encodedUsername)
                : '';
            const capePath = profile.hasCape
                ? await this._loadTextureIntoCache('cape', scopeToken, profile.capeHash, '/auth/public-cape-texture?username=' + encodedUsername)
                : '';
            if ((!profile.hasSkin || skinPath) && (!profile.hasCape || capePath)) {
                this._persistRemoteProfile(remoteId, username, profile);
            }
            this._applyNativeRemote(remoteId, username, skinPath || DEFAULT_SKIN, capePath);
        },

        onAuthenticatedSession: function (username, uuid, sessionData) {
            this.init();
            const profile = normalizeProfile(sessionData, username, uuid);
            let promise;
            if (profile.username || profile.uuid || profile.skinHash || profile.capeHash) {
                if (this._hasCachedProfileAssets(profile, 'self')) {
                    this._persistLocalProfile(profile);
                    this._applyLocalCachedProfile(profile);
                    promise = Promise.resolve(profile);
                } else {
                    promise = this._applyResolvedLocalProfile(profile).then(() => profile);
                }
            } else {
                promise = this.requestLocalProfile(false);
            }
            const trackedPromise = Promise.resolve(promise).finally(() => {
                if (this._localRequestPromise === trackedPromise) {
                    this._localRequestPromise = null;
                }
            });
            this._localRequestPromise = trackedPromise;
            return trackedPromise;
        },

        clearAuthenticatedSession: function () {
            this.init();
            if (this._localProfile) {
                const localRemoteNameKey = resolveRemoteProfileKey('', this._localProfile.username || '');
                if (localRemoteNameKey && this._remoteProfiles[localRemoteNameKey]) {
                    delete this._remoteProfiles[localRemoteNameKey];
                    writeStoredJson(REMOTE_PROFILE_KEY, this._remoteProfiles);
                }
                this._clearProfileTextures('self', this._localProfile);
            }
            this._clearLocalProfile();
            this._applyNativeLocal(DEFAULT_SKIN, '');
            this._schedulePersistentSync();
        },

        requestLocalProfile: function (forceRefresh) {
            this.init();
            if (this._localRequestPromise && !forceRefresh) {
                return this._localRequestPromise;
            }

            const currentProfile = this._localProfile;
            if (!forceRefresh && currentProfile &&
                this._hasCachedProfileAssets(currentProfile, 'self') &&
                (currentProfile.skinHash || currentProfile.capeHash || currentProfile.username || currentProfile.uuid)) {
                this._applyLocalCachedProfile(currentProfile);
                this._localRequestPromise = Promise.resolve(currentProfile);
                return this._localRequestPromise;
            }

            this._localRequestPromise = fetchJson('/auth/validate').then((data) => {
                if (!data || data.authenticated !== true) {
                    this._clearLocalProfile();
                    this._applyNativeLocal(DEFAULT_SKIN, '');
                    return null;
                }

                const profile = normalizeProfile(data, data.username || '', data.mcpeUuid || '');
                if (!forceRefresh && currentProfile &&
                    sameProfileValue(currentProfile, profile) &&
                    this._hasCachedProfileAssets(currentProfile, 'self')) {
                    this._persistLocalProfile(profile);
                    this._applyLocalCachedProfile(profile);
                    return profile;
                }

                return this._applyResolvedLocalProfile(profile).then(() => profile);
            }).catch((err) => {
                if (currentProfile) {
                    this._applyLocalCachedProfile(currentProfile);
                    return currentProfile;
                }
                this._applyNativeLocal(DEFAULT_SKIN, '');
                return null;
            }).finally(() => {
                this._localRequestPromise = null;
            });

            return this._localRequestPromise;
        },

        requestRemoteProfile: function (remoteId, username) {
            this.init();
            const normalizedRemoteId = String(remoteId || '').trim();
            const normalizedUsername = String(username || '').trim();
            const profileKey = resolveRemoteProfileKey(normalizedRemoteId, normalizedUsername);
            if (!profileKey || !normalizedUsername) {
                return Promise.resolve(null);
            }
            if (this._remoteRequestPromises[profileKey]) {
                return this._remoteRequestPromises[profileKey];
            }

            const cachedProfile = this._remoteProfiles[profileKey]
                ? normalizeProfile(this._remoteProfiles[profileKey], normalizedUsername, '')
                : null;

            this._remoteRequestPromises[profileKey] = fetchJson('/auth/public-cosmetics?username=' + encodeURIComponent(normalizedUsername)).then((data) => {
                const profile = normalizeProfile({
                    ...(data || {}),
                    username: normalizedUsername,
                    remoteId: normalizedRemoteId
                }, normalizedUsername, '');
                if (!profile.hasSkin && !profile.hasCape) {
                    // The server resolved the request but reports no cosmetics for
                    // this name. That is normal for guests, but it is also what an
                    // unregistered or misspelled in-game name looks like, and both
                    // render as a default skin with no cape. Say which name lost.
                    console.warn('[Cosmetics] No skin or cape registered for remote player "' +
                        normalizedUsername + '" - rendering defaults');
                    this._persistRemoteProfile(normalizedRemoteId, normalizedUsername, {
                        username: normalizedUsername,
                        remoteId: normalizedRemoteId,
                        skinValue: '',
                        capeValue: '',
                        skinHash: '',
                        capeHash: '',
                        hasSkin: false,
                        hasCape: false
                    });
                    this._applyNativeRemote(normalizedRemoteId, normalizedUsername, DEFAULT_SKIN, '');
                    return null;
                }

                if (cachedProfile &&
                    sameProfileValue(cachedProfile, profile) &&
                    this._hasCachedProfileAssets(cachedProfile, 'remote-' + sanitizeFileToken(normalizedRemoteId || normalizedUsername, 'player'))) {
                    this._persistRemoteProfile(normalizedRemoteId, normalizedUsername, profile);
                    this._applyRemoteCachedProfile(normalizedRemoteId, normalizedUsername, profile);
                    return profile;
                }

                return this._applyResolvedRemoteProfile(normalizedRemoteId, normalizedUsername, profile).then(() => profile);
            }).catch((err) => {
                console.warn('[Cosmetics] Remote profile lookup failed for "' + normalizedUsername +
                    '": ' + (err && err.message ? err.message : err));
                if (cachedProfile) {
                    this._applyRemoteCachedProfile(normalizedRemoteId, normalizedUsername, cachedProfile);
                    return cachedProfile;
                }
                this._applyNativeRemote(normalizedRemoteId, normalizedUsername, DEFAULT_SKIN, '');
                return null;
            }).finally(() => {
                delete this._remoteRequestPromises[profileKey];
            });

            return this._remoteRequestPromises[profileKey];
        }
    };

    window.MCPEBridge = window.MCPEBridge || {};
    window.MCPEBridge.cosmetics = cosmeticsBridge;
})();
