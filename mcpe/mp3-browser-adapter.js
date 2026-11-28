(function (global) {
    'use strict';

    const MAGIC = 0x4d33;
    const VERSION = 3;
    const HEADER_BYTES = 24;
    const MAX_PAYLOAD = 1492;
    const MAX_CONTROL_BYTES = 16 * 1024;
    const QUEUE_HIGH_WATER = 256 * 1024;
    const SOCKET_HIGH_WATER = 256 * 1024;
    const SOCKET_HARD_WATER = 1024 * 1024;
    const MAX_QUEUE_AGE_MS = 100;

    // The directory carries a host name only if minecraft.wasm was rebuilt with
    // the nine-argument export. Probed once, then cached for the session.
    let upsertAcceptsHostName = true;

    function randomId(byteCount) {
        const bytes = new Uint8Array(byteCount);
        crypto.getRandomValues(bytes);
        let value = '';
        for (let i = 0; i < bytes.length; ++i) value += bytes[i].toString(16).padStart(2, '0');
        return value;
    }

    function encodeControl(type, fields) {
        const json = JSON.stringify(Object.assign({ v: VERSION, t: type }, fields || {}));
        if (new TextEncoder().encode(json).byteLength > MAX_CONTROL_BYTES) throw new Error('MP/3 control record is too large');
        return json;
    }

    function parseControl(text) {
        if (typeof text !== 'string' || new TextEncoder().encode(text).byteLength > MAX_CONTROL_BYTES) throw new Error('Invalid MP/3 control record');
        const value = JSON.parse(text);
        if (!value || Array.isArray(value) || value.v !== VERSION || typeof value.t !== 'string') throw new Error('Invalid MP/3 control envelope');
        return value;
    }

    function encodeDatagram(connectionId, gatewayEpoch, pathEpoch, sequence, payload) {
        const body = payload instanceof Uint8Array ? payload : new Uint8Array(payload);
        if (!body.byteLength || body.byteLength > MAX_PAYLOAD) throw new Error('Invalid MP/3 gameplay payload');
        const frame = new Uint8Array(HEADER_BYTES + body.byteLength);
        const view = new DataView(frame.buffer);
        const id = BigInt(connectionId);
        view.setUint16(0, MAGIC, false);
        view.setUint8(2, VERSION);
        view.setUint8(3, 1);
        view.setUint32(4, Number((id >> 32n) & 0xffffffffn), false);
        view.setUint32(8, Number(id & 0xffffffffn), false);
        view.setUint32(12, gatewayEpoch >>> 0, false);
        view.setUint32(16, pathEpoch >>> 0, false);
        view.setUint32(20, sequence >>> 0, false);
        frame.set(body, HEADER_BYTES);
        return frame;
    }

    function decodeDatagram(buffer) {
        const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
        if (bytes.byteLength <= HEADER_BYTES || bytes.byteLength > HEADER_BYTES + MAX_PAYLOAD) throw new Error('Invalid MP/3 datagram size');
        const view = new DataView(bytes.buffer, bytes.byteOffset, HEADER_BYTES);
        if (view.getUint16(0, false) !== MAGIC || view.getUint8(2) !== VERSION || view.getUint8(3) !== 1) throw new Error('Invalid MP/3 datagram header');
        return {
            connectionId: ((BigInt(view.getUint32(4, false)) << 32n) | BigInt(view.getUint32(8, false))).toString(),
            gatewayEpoch: view.getUint32(12, false),
            pathEpoch: view.getUint32(16, false),
            sequence: view.getUint32(20, false),
            payload: bytes.subarray(HEADER_BYTES)
        };
    }

    function isSyntheticIp(value) {
        const parts = String(value || '').split('.');
        if (parts.length !== 4 || parts[0] !== '198' || (parts[1] !== '18' && parts[1] !== '19')) return false;
        return parts.every(part => /^[0-9]{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
    }

    function isNewerSequence(sequence, previous) {
        const delta = (sequence - previous) >>> 0;
        return delta !== 0 && delta < 0x80000000;
    }

    class MP3BrowserAdapter {
        constructor(network) {
            this.network = network;
            this.ws = null;
            this.phase = 'DISCONNECTED';
            this.gatewayEpoch = 0;
            this.innerMtu = 0;
            this.connectionId = '';
            this.pathEpoch = 0;
            this.resumeCredential = '';
            this.resumeAttemptId = '';
            this.bindingSyntheticAddress = '';
            this.sessionId = '';
            this.activeSessionIp = '';
            this.clientLocalPort = 0;
            this.hosting = false;
            this.hostResuming = false;
            this.policyEpoch = 1;
            this.pendingPolicyEpoch = 0;
            this.manualClose = false;
            this.reconnectDelay = 100;
            this.reconnectTimer = null;
            this.sequenceByConnection = Object.create(null);
            this.pathByConnection = Object.create(null);
            this.ipByConnection = Object.create(null);
            this.connectionByIp = Object.create(null);
            this.sessionByIp = Object.create(null);
            this.ipBySession = Object.create(null);
            this.nextDirectoryAddress = 1;
            this.directorySequence = -1;
            this.pendingDirectory = null;
            this.queue = [];
            this.queueBytes = 0;
            this.highWaterSince = 0;
            this.lastInboundSequence = Object.create(null);
            this.guestKey = this.loadGuestKey();
        }

        loadGuestKey() {
            try {
                if (window.MCPEBridge && typeof window.MCPEBridge.getGuestIdentityKey === 'function') {
                    return window.MCPEBridge.getGuestIdentityKey();
                }
                let value = localStorage.getItem('orynx-mp3-guest-key');
                if (!value) {
                    value = sessionStorage.getItem('orynx-mp3-guest-key');
                }
                if (!value || !/^[a-f0-9]{64}$/.test(value)) {
                    value = randomId(32);
                }
                localStorage.setItem('orynx-mp3-guest-key', value);
                sessionStorage.removeItem('orynx-mp3-guest-key');
                return value;
            } catch (_) {
                return randomId(32);
            }
        }

        shouldRun() {
            return this.network && this.network.shouldLobbyBeActive();
        }

        ensureConnected() {
            if (!this.shouldRun()) return;
            if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
            const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
            const ws = new WebSocket(`${scheme}//${location.host}/mp3`);
            ws.binaryType = 'arraybuffer';
            this.ws = ws;
            this.manualClose = false;
            this.phase = 'CONNECTING';
            ws.onopen = async () => {
                this.reconnectDelay = 100;
                this.phase = 'HELLO';
                if (window.MCPEBridge && typeof window.MCPEBridge.ensureGuestIdentity === 'function') {
                    await window.MCPEBridge.ensureGuestIdentity();
                }
                this.guestKey = this.loadGuestKey();
                if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
                this.sendControl('hello', { role: 'player', guestKey: this.guestKey });
            };
            ws.onmessage = event => {
                try {
                    if (event.data instanceof ArrayBuffer) this.handleDatagram(event.data);
                    else this.handleControl(parseControl(String(event.data)));
                } catch (error) {
                    console.warn('[MP/3] Rejected relay record:', error && error.message ? error.message : error);
                    this.forceReconnect(1002, 'Invalid MP/3 record');
                }
            };
            ws.onerror = function () {};
            ws.onclose = () => {
                // shutdown() clears this.ws before opening a replacement. A
                // delayed close event from that old socket must not reset the
                // phase or reconnect state of the new socket.
                if (this.ws !== ws) return;
                this.ws = null;
                if (this.phase !== 'DISCONNECTED') this.phase = this.resumeCredential ? 'RESUMING' : 'DISCONNECTED';
                if (!this.manualClose && this.shouldRun()) this.scheduleReconnect();
            };
        }

        scheduleReconnect() {
            if (this.reconnectTimer || !this.shouldRun()) return;
            const delay = this.reconnectDelay;
            this.reconnectDelay = Math.min(this.reconnectDelay * 2, 3000);
            this.reconnectTimer = setTimeout(() => {
                this.reconnectTimer = null;
                this.ensureConnected();
            }, delay);
        }

        shutdown() {
            this.manualClose = true;
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                try { this.sendControl(this.hosting ? 'host_unbind' : 'client_unbind', {}); } catch (_) {}
            }
            const ws = this.ws;
            this.ws = null;
            if (ws) try { ws.close(1000, 'MP/3 shutdown'); } catch (_) {}
            this.phase = 'DISCONNECTED';
            this.clearActiveConnection();
            this.clearHostBindings(true);
        }

        refreshIdentity() {
            this.shutdown();
            this.manualClose = false;
            this.guestKey = this.loadGuestKey();
            this.notifyServerState();
        }

        notifyServerState() {
            if (!this.shouldRun()) return;
            this.ensureConnected();
            if (this.phase === 'READY' && this.network.shouldAdvertiseHost()) this.publishHost();
            if (this.hosting && !this.network.shouldAdvertiseHost()) {
                this.sendControl('host_unbind', {});
                this.clearActiveConnection();
                this.clearHostBindings(true);
                this.hosting = false;
            }
        }

        updateGuestPolicy(allowGuests) {
            if (!this.hosting || this.phase !== 'ACTIVE' || this.pendingPolicyEpoch) return;
            this.pendingPolicyEpoch = this.policyEpoch + 1;
            this.sendControl('policy_update', {
                policyEpoch: this.pendingPolicyEpoch,
                publicVisible: true,
                guestsAllowed: allowGuests !== false
            });
        }

        handleControl(message) {
            if (message.t === 'hello_ack') {
                if (!Number.isInteger(message.gatewayEpoch) || message.gatewayEpoch <= 0 ||
                    !Number.isInteger(message.innerMtu) || message.innerMtu < 576 || message.innerMtu > MAX_PAYLOAD) {
                    throw new Error('Invalid hello acknowledgement');
                }
                this.gatewayEpoch = message.gatewayEpoch;
                this.innerMtu = message.innerMtu;
                if (this.resumeCredential && this.connectionId) {
                    this.phase = 'RESUMING';
                    if (!this.resumeAttemptId) this.resumeAttemptId = randomId(16);
                    this.sendControl('resume', { credential: this.resumeCredential, attemptId: this.resumeAttemptId });
                } else {
                    this.phase = 'READY';
                    if (this.network.shouldAdvertiseHost()) this.publishHost();
                }
                return;
            }
            if (message.t === 'directory_snapshot') {
                this.acceptDirectoryPage(message);
                return;
            }
            if (message.t === 'publish_ack') {
                this.acceptEndpoint(message, true);
                return;
            }
            if (message.t === 'join_ack') {
                this.acceptEndpoint(message, false);
                return;
            }
            if (message.t === 'resume_ok') {
                const gatewayEpoch = Number(message.gatewayEpoch);
                const pathEpoch = Number(message.pathEpoch);
                const connectionId = String(message.connectionId || '');
                const sessionId = String(message.sessionId || '');
                const syntheticAddress = String(message.syntheticAddress || '');
                const nextCredential = String(message.nextCredential || '');
                if (!Number.isInteger(gatewayEpoch) || gatewayEpoch <= 0 || gatewayEpoch > 0xffffffff ||
                    !Number.isInteger(pathEpoch) || pathEpoch <= 0 || pathEpoch > 0xffffffff ||
                    connectionId !== this.connectionId || sessionId !== this.sessionId ||
                    syntheticAddress !== this.bindingSyntheticAddress || !nextCredential) {
                    throw new Error('Invalid resume acknowledgement binding');
                }
                this.gatewayEpoch = gatewayEpoch;
                this.pathEpoch = pathEpoch;
                this.resumeCredential = nextCredential;
                this.resumeAttemptId = '';
                this.sequenceByConnection[this.connectionId] = 0;
                this.lastInboundSequence = Object.create(null);
                this.hostResuming = false;
                const policyEpoch = Number(message.policyEpoch);
                if (!Number.isInteger(policyEpoch) || policyEpoch <= 0 || policyEpoch > 0xffffffff) {
                    throw new Error('Invalid resumed policy epoch');
                }
                this.policyEpoch = policyEpoch;
                this.pendingPolicyEpoch = 0;
                this.phase = 'ACTIVE';
                this.flushQueue();
                return;
            }
            if (message.t === 'resume_credential') {
                if (typeof message.credential !== 'string' || typeof message.requestId !== 'string') throw new Error('Invalid resume credential');
                this.resumeCredential = message.credential;
                this.resumeAttemptId = '';
                this.sendControl('resume_credential_ack', { requestId: message.requestId });
                return;
            }
            if (message.t === 'client_bind') {
                this.bindHostedClient(message);
                return;
            }
            if (message.t === 'client_unbind') {
                this.unbindHostedClient(String(message.connectionId || ''), true);
                return;
            }
            if (message.t === 'host_status') {
                const hostState = String(message.state || '');
                if (hostState !== 'active' && hostState !== 'resuming') throw new Error('Invalid host status');
                this.hostResuming = hostState === 'resuming';
                if (!this.hostResuming) this.flushQueue();
                return;
            }
            if (message.t === 'policy_ack') {
                const policyEpoch = Number(message.policyEpoch);
                if (!this.pendingPolicyEpoch || !Number.isInteger(policyEpoch) || policyEpoch <= this.policyEpoch ||
                    policyEpoch > 0xffffffff || policyEpoch !== this.pendingPolicyEpoch) {
                    throw new Error('Invalid policy acknowledgement');
                }
                this.policyEpoch = policyEpoch;
                this.pendingPolicyEpoch = 0;
                return;
            }
            if (message.t === 'drain') {
                const retryAfterMs = Number(message.retryAfterMs);
                if (!Number.isInteger(retryAfterMs) || retryAfterMs < 100 || retryAfterMs > 30000) {
                    throw new Error('Invalid drain record');
                }
                this.reconnectDelay = Math.max(this.reconnectDelay, retryAfterMs);
                this.forceReconnect(1012, 'MP/3 gateway restarting');
                return;
            }
            if (message.t === 'pong') return;
            if (message.t === 'resume_reject') {
                const reason = String(message.reason || 'invalid_credential');
                if (reason !== 'host_not_resumed') this.clearActiveConnection();
                this.forceReconnect(1008, 'MP/3 resume rejected');
                return;
            }
            if (message.t === 'error') {
                const code = String(message.code || message.reason || 'rejected');
                console.warn('[MP/3] Relay rejected request:', code);
                this.forceReconnect(1008, 'MP/3 request rejected');
                return;
            }
            throw new Error('Unknown MP/3 control record');
        }

        acceptEndpoint(message, hosting) {
            const connectionId = String(message.connectionId || '');
            const pathEpoch = Number(message.pathEpoch);
            if (!/^[1-9][0-9]{0,19}$/.test(connectionId) || !Number.isInteger(pathEpoch) || pathEpoch <= 0 ||
                typeof message.resumeCredential !== 'string') throw new Error('Invalid endpoint acknowledgement');
            this.connectionId = connectionId;
            this.pathEpoch = pathEpoch;
            this.resumeCredential = message.resumeCredential;
            this.resumeAttemptId = '';
            this.bindingSyntheticAddress = String(message.syntheticAddress || '');
            if (!this.bindingSyntheticAddress) throw new Error('Endpoint acknowledgement omitted its synthetic binding');
            this.sessionId = String(message.sessionId || (message.session && message.session.sessionId) || '');
            this.hosting = hosting;
            this.hostResuming = false;
            if (hosting) {
                const policyEpoch = Number(message.policyEpoch || 1);
                if (!Number.isInteger(policyEpoch) || policyEpoch <= 0 || policyEpoch > 0xffffffff) {
                    throw new Error('Invalid endpoint policy epoch');
                }
                this.policyEpoch = policyEpoch;
                this.pendingPolicyEpoch = 0;
            }
            this.phase = 'ACTIVE';
            this.flushQueue();
        }

        publishHost() {
            if (this.phase !== 'READY' || !this.network.shouldAdvertiseHost()) return;
            this.phase = 'PUBLISHING';
            this.sendControl('publish', {
                name: (global.MCPEBridge && global.MCPEBridge.getUsername && global.MCPEBridge.getUsername()) || 'Player World',
                motd: '',
                publicVisible: true,
                guestsAllowed: this.network._allowUnauthenticatedPlayers !== false,
                maxPlayers: 16
            });
        }

        joinSession(ip) {
            const session = this.sessionByIp[ip];
            if (!session || this.phase !== 'READY') return false;
            this.activeSessionIp = ip;
            this.sessionId = session.sessionId;
            this.phase = 'JOINING';
            this.sendControl('join', { sessionId: session.sessionId });
            return true;
        }

        sendPacket(address, targetPort, sourcePort, data) {
            const raw = data instanceof Uint8Array ? data : new Uint8Array(data);
            let connectionId = '';
            let pathEpoch = 0;
            if (this.hosting && this.connectionByIp[address]) {
                connectionId = this.connectionByIp[address];
                pathEpoch = this.pathByConnection[connectionId] || 0;
            } else if (this.sessionByIp[address]) {
                const localPort = Number(sourcePort);
                if (Number.isInteger(localPort) && localPort > 0 && localPort <= 65535) {
                    this.clientLocalPort = localPort;
                }
                if (!this.connectionId && this.phase === 'READY') this.joinSession(address);
                if (this.activeSessionIp !== address) return true;
                connectionId = this.connectionId;
                pathEpoch = this.pathEpoch;
            } else {
                return false;
            }
            if (raw.byteLength > (this.innerMtu || MAX_PAYLOAD)) return true;
            if (!connectionId || this.phase !== 'ACTIVE' || (!this.hosting && this.hostResuming)) {
                this.enqueue(address, targetPort, sourcePort, raw);
                return true;
            }
            this.sendGameplay(connectionId, pathEpoch, raw);
            return true;
        }

        sendGameplay(connectionId, pathEpoch, payload) {
            const sequence = ((this.sequenceByConnection[connectionId] || 0) + 1) >>> 0;
            this.sequenceByConnection[connectionId] = sequence;
            const frame = encodeDatagram(connectionId, this.gatewayEpoch, pathEpoch, sequence, payload);
            this.sendRaw(frame, false);
        }

        handleDatagram(buffer) {
            const frame = decodeDatagram(buffer);
            if (frame.gatewayEpoch !== this.gatewayEpoch) throw new Error('Stale gateway epoch');
            const expectedPath = this.hosting ? this.pathByConnection[frame.connectionId] : this.pathEpoch;
            if (!expectedPath || frame.pathEpoch !== expectedPath) throw new Error('Stale path epoch');
            const last = this.lastInboundSequence[frame.connectionId];
            if (last != null && !isNewerSequence(frame.sequence, last)) throw new Error('Replayed gameplay frame');
            this.lastInboundSequence[frame.connectionId] = frame.sequence;
            const ip = this.hosting ? this.ipByConnection[frame.connectionId] : this.activeSessionIp;
            if (!ip) throw new Error('Unknown MP/3 connection');
            const localPort = this.hosting ? 19132 : this.clientLocalPort;
            if (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535) {
                throw new Error('MP/3 client has no bound RakNet receive port');
            }
            this.network.receivePacket(ip, localPort, 19132, frame.payload);
        }

        bindHostedClient(message) {
            const connectionId = String(message.connectionId || '');
            const ipPort = String(message.syntheticAddress || '');
            const ip = ipPort.split('|')[0];
            const pathEpoch = Number(message.pathEpoch);
            const requestId = String(message.requestId || '');
            const kind = String(message.identityKind || '');
            const accepted = /^[1-9][0-9]{0,19}$/.test(connectionId) && isSyntheticIp(ip) &&
                Number.isInteger(pathEpoch) && pathEpoch > 0 && requestId && (kind === 'account' || kind === 'guest') &&
                (kind !== 'guest' || (this.network._allowUnauthenticatedPlayers !== false && String(message.guestId || '').length > 0)) &&
                (kind !== 'account' || String(message.mcpeUuid || '').length > 0);
            if (accepted) {
                this.ipByConnection[connectionId] = ip;
                this.connectionByIp[ip] = connectionId;
                this.pathByConnection[connectionId] = pathEpoch;
                this.sequenceByConnection[connectionId] = 0;
                this.lastInboundSequence[connectionId] = -1;
                this.network._setAuthoritativeInfo(
                    ip,
                    String(message.username || 'Steve'),
                    kind === 'account' ? String(message.mcpeUuid || '') : '',
                    String(message.guestId || ''),
                    kind === 'guest',
                    true,
                    this.network._allowUnauthenticatedPlayers !== false,
                    '');
            }
            this.sendControl('client_bind_ack', { requestId: requestId, accepted: accepted });
        }

        unbindHostedClient(connectionId, notifyNative) {
            const ip = this.ipByConnection[connectionId];
            if (!ip) return;
            if (notifyNative) this.network.notifyConnectionClosed(ip, 19132);
            this.network._clearAuthoritativeInfo(ip);
            delete this.ipByConnection[connectionId];
            delete this.connectionByIp[ip];
            delete this.pathByConnection[connectionId];
            delete this.sequenceByConnection[connectionId];
            delete this.lastInboundSequence[connectionId];
        }

        clearHostBindings(notifyNative) {
            Object.keys(this.ipByConnection).forEach(id => this.unbindHostedClient(id, notifyNative));
        }

        acceptDirectoryPage(message) {
            const sequence = Number(message.sequence);
            const page = message.page == null ? 0 : Number(message.page);
            const pageCount = message.pageCount == null ? 1 : Number(message.pageCount);
            const sessions = Array.isArray(message.sessions) ? message.sessions : [];
            if (!Number.isSafeInteger(sequence) || sequence < 0 || !Number.isInteger(page) ||
                !Number.isInteger(pageCount) || page < 0 || pageCount < 1 || page >= pageCount ||
                pageCount > 256 || sessions.length > 1000) {
                throw new Error('Invalid directory snapshot page');
            }
            if (sequence < this.directorySequence) return;
            if (!this.pendingDirectory || this.pendingDirectory.sequence !== sequence) {
                this.pendingDirectory = {
                    sequence: sequence,
                    pageCount: pageCount,
                    pages: new Array(pageCount),
                    received: Object.create(null),
                    receivedCount: 0
                };
            }
            if (this.pendingDirectory.pageCount !== pageCount) throw new Error('Directory page count changed');
            if (!this.pendingDirectory.received[page]) {
                this.pendingDirectory.received[page] = true;
                this.pendingDirectory.receivedCount += 1;
            }
            this.pendingDirectory.pages[page] = sessions;
            if (this.pendingDirectory.receivedCount !== pageCount) return;
            const combined = [];
            this.pendingDirectory.pages.forEach(entries => entries.forEach(entry => combined.push(entry)));
            if (combined.length > 1000) throw new Error('Directory snapshot is too large');
            this.directorySequence = sequence;
            this.pendingDirectory = null;
            this.applyDirectory(combined);
        }

        applyDirectory(sessions) {
            const activeIds = Object.create(null);
            sessions.forEach(session => {
                if (!session || typeof session.sessionId !== 'string' || typeof session.name !== 'string') return;
                activeIds[session.sessionId] = true;
                let ip = this.ipBySession[session.sessionId];
                if (!ip) {
                    const index = this.nextDirectoryAddress++;
                    ip = `198.19.${Math.floor((index - 1) / 254)}.${1 + ((index - 1) % 254)}`;
                    this.ipBySession[session.sessionId] = ip;
                }
                this.sessionByIp[ip] = session;
            });
            Object.keys(this.ipBySession).forEach(id => {
                if (activeIds[id]) return;
                const ip = this.ipBySession[id];
                if (ip !== this.activeSessionIp) delete this.sessionByIp[ip];
            });
            if (!global.Module || typeof global.Module.ccall !== 'function') return;
            try { global.Module.ccall('mcpe_clearDedicatedDiscoveredServers', 'void', [], []); } catch (_) {}
            sessions.forEach(session => {
                const ip = this.ipBySession[session.sessionId];
                if (!ip) return;
                const args = [session.sessionId, session.name, session.motd || '', ip, 19132,
                    Number(session.currentPlayers) || 0, Number(session.maxPlayers) || 16,
                    session.type === 'dedicated' ? 1 : 0];
                const types = ['string','string','string','string','number','number','number','number'];
                try {
                    if (upsertAcceptsHostName) {
                        global.Module.ccall('mcpe_upsertDiscoveredServer', 'void',
                            types.concat('string'),
                            args.concat(typeof session.hostName === 'string' ? session.hostName : ''));
                        return;
                    }
                } catch (_) {
                    // An older minecraft.wasm exports the eight-argument form. Losing
                    // the host name is cosmetic; losing the whole server list is not.
                    upsertAcceptsHostName = false;
                }
                try {
                    global.Module.ccall('mcpe_upsertDiscoveredServer', 'void', types, args);
                } catch (_) {}
            });
        }

        enqueue(address, targetPort, sourcePort, payload) {
            const copy = new Uint8Array(payload);
            if (this.queueBytes + copy.byteLength > QUEUE_HIGH_WATER) return;
            this.queue.push({ address: address, targetPort: targetPort, sourcePort: sourcePort, payload: copy, at: Date.now() });
            this.queueBytes += copy.byteLength;
        }

        flushQueue() {
            const now = Date.now();
            const queued = this.queue;
            this.queue = [];
            this.queueBytes = 0;
            queued.forEach(item => {
                if (now - item.at <= MAX_QUEUE_AGE_MS) this.sendPacket(item.address, item.targetPort, item.sourcePort, item.payload);
            });
        }

        clearActiveConnection() {
            this.connectionId = '';
            this.pathEpoch = 0;
            this.resumeCredential = '';
            this.resumeAttemptId = '';
            this.bindingSyntheticAddress = '';
            this.sessionId = '';
            this.activeSessionIp = '';
            this.clientLocalPort = 0;
            this.hostResuming = false;
            this.pendingPolicyEpoch = 0;
            this.sequenceByConnection = Object.create(null);
            this.lastInboundSequence = Object.create(null);
            this.queue = [];
            this.queueBytes = 0;
        }

        sendControl(type, fields) {
            this.sendRaw(encodeControl(type, fields), true);
        }

        sendRaw(payload, critical) {
            const ws = this.ws;
            if (!ws || ws.readyState !== WebSocket.OPEN) return false;
            const buffered = Number(ws.bufferedAmount || 0);
            if (buffered >= SOCKET_HARD_WATER) {
                this.forceReconnect(1013, 'MP/3 backpressure exceeded');
                return false;
            }
            if (!critical && buffered >= SOCKET_HIGH_WATER) {
                if (!this.highWaterSince) this.highWaterSince = Date.now();
                if (Date.now() - this.highWaterSince >= 2000) this.forceReconnect(1013, 'MP/3 backpressure persisted');
                return false;
            }
            this.highWaterSince = 0;
            ws.send(payload);
            return true;
        }

        forceReconnect(code, reason) {
            const ws = this.ws;
            if (ws) try { ws.close(code, reason); } catch (_) {}
        }
    }

    global.MP3BrowserAdapter = MP3BrowserAdapter;
})(window);
