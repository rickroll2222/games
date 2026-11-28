var Module = typeof Module != "undefined" ? Module : {};
var ENVIRONMENT_IS_WEB = !!globalThis.window;
var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;
var ENVIRONMENT_IS_NODE = globalThis.process?.versions?.node && globalThis.process?.type != "renderer";
if (!Module["expectedDataFileDownloads"]) Module["expectedDataFileDownloads"] = 0;
Module["expectedDataFileDownloads"]++;
(() => {
    var isPthread = typeof ENVIRONMENT_IS_PTHREAD != "undefined" && ENVIRONMENT_IS_PTHREAD;
    var isWasmWorker = typeof ENVIRONMENT_IS_WASM_WORKER != "undefined" && ENVIRONMENT_IS_WASM_WORKER;
    if (isPthread || isWasmWorker) return;
    var isNode =
        globalThis.process &&
        globalThis.process.versions &&
        globalThis.process.versions.node &&
        globalThis.process.type != "renderer";
    async function loadPackage(metadata) {
        var PACKAGE_PATH = "";
        if (typeof window === "object") {
            PACKAGE_PATH = window["encodeURIComponent"](
                window.location.pathname.substring(0, window.location.pathname.lastIndexOf("/")) + "/"
            );
        } else if (typeof process === "undefined" && typeof location !== "undefined") {
            PACKAGE_PATH = encodeURIComponent(location.pathname.substring(0, location.pathname.lastIndexOf("/")) + "/");
        }
        var PACKAGE_NAME = "C:/Users/chill/Documents/mc/mcpe/minecraftcpp-master/handheld/project/web/minecraft.data";
        var REMOTE_PACKAGE_BASE = "minecraft.data";
        var REMOTE_PACKAGE_NAME = Module["locateFile"]
            ? Module["locateFile"](REMOTE_PACKAGE_BASE, "")
            : REMOTE_PACKAGE_BASE;
        var REMOTE_PACKAGE_SIZE = metadata["remote_package_size"];
        async function fetchRemotePackage(packageName, packageSize) {
            if (isNode) {
                var contents = require("fs").readFileSync(packageName);
                return new Uint8Array(contents).buffer;
            }
            if (!Module["dataFileDownloads"]) Module["dataFileDownloads"] = {};
            try {
                var response = await fetch(packageName);
            } catch (e) {
                throw new Error(`Network Error: ${packageName}`, { e });
            }
            if (!response.ok) {
                throw new Error(`${response.status}: ${response.url}`);
            }
            const headers = response.headers;
            const total = Number(headers.get("Content-Length") || packageSize);
            const packageData = new Uint8Array(total);
            let loaded = 0;
            Module["setStatus"] && Module["setStatus"]("Downloading data...");
            const reader = response.body.getReader();
            while (1) {
                var { done, value } = await reader.read();
                if (done) break;
                if (loaded + value.length > total) throw new Error("Package size changed while downloading");
                packageData.set(value, loaded);
                loaded += value.length;
                Module["dataFileDownloads"][packageName] = { loaded, total };
                let totalLoaded = 0;
                let totalSize = 0;
                for (const download of Object.values(Module["dataFileDownloads"])) {
                    totalLoaded += download.loaded;
                    totalSize += download.total;
                }
                Module["setStatus"] && Module["setStatus"](`Downloading data... (${totalLoaded}/${totalSize})`);
            }
            if (loaded !== total) throw new Error("Package size changed while downloading");
            return packageData.buffer;
        }
        var fetchPromise;
        var fetched =
            Module["getPreloadedPackage"] && Module["getPreloadedPackage"](REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE);
        if (!fetched) {
            fetchPromise = fetchRemotePackage(REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE);
        }
        
        async function runWithFS(Module) {
            function assert(check, msg) {
                if (!check) throw new Error(msg);
            }
            Module["FS_createPath"]("/", "data", true, true);
            Module["FS_createPath"]("/data", "alpha-data", true, true);
            Module["FS_createPath"]("/data/alpha-data", "lang", true, true);
            Module["FS_createPath"]("/data/alpha-data", "models", true, true);
            Module["FS_createPath"]("/data/alpha-data/models", "block", true, true);
            Module["FS_createPath"]("/data/alpha-data", "optifine", true, true);
            Module["FS_createPath"]("/data/alpha-data/optifine", "cem", true, true);
            Module["FS_createPath"]("/data/alpha-data/optifine", "random", true, true);
            Module["FS_createPath"]("/data/alpha-data/optifine/random", "entity", true, true);
            Module["FS_createPath"]("/data/alpha-data/optifine/random/entity", "piglin", true, true);
            Module["FS_createPath"]("/data/alpha-data", "sounds", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "block", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "beacon", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "brewing_stand", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "chest", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "enchantment_table", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "end_portal", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "fence_gate", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "iron_door", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "iron_trapdoor", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "nether_bricks", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "nether_ore", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "netherrack", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "waterlily", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "wooden_door", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/block", "wooden_trapdoor", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "damage", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "dig", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "entity", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/entity", "player", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/entity/player", "hurt", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "fire", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "item", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/item", "hoe", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "liquid", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "minecart", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "mob", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "cow", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "creeper", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "enderdragon", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "endermen", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "magmacube", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "painting", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "pig", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "sheep", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "skeleton", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "slime", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "spider", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "squid", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/mob", "witch", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "music", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/music", "game", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/music/game", "end", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/music/game", "nether", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds/music", "menu", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "portal", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "random", true, true);
            Module["FS_createPath"]("/data/alpha-data/sounds", "step", true, true);
            Module["FS_createPath"]("/data/alpha-data", "textures", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "block", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "colormap", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "entity", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/entity", "bed", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/entity", "boat", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/entity", "piglin", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/entity", "shulker", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/entity", "signs", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "gui", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/gui", "title", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/gui/title", "background", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "item", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "misc", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures", "models", true, true);
            Module["FS_createPath"]("/data/alpha-data/textures/models", "armor", true, true);
            Module["FS_createPath"]("/data", "app", true, true);
            Module["FS_createPath"]("/data/app", "ios", true, true);
            Module["FS_createPath"]("/data/app/ios", "dialog", true, true);
            Module["FS_createPath"]("/data/app/ios/dialog", "ipad", true, true);
            Module["FS_createPath"]("/data/app/ios", "dialog2", true, true);
            Module["FS_createPath"]("/data/app/ios", "icons", true, true);
            Module["FS_createPath"]("/data/app", "launch", true, true);
            Module["FS_createPath"]("/data", "fonts", true, true);
            Module["FS_createPath"]("/data", "images", true, true);
            Module["FS_createPath"]("/data/images", "armor", true, true);
            Module["FS_createPath"]("/data/images", "art", true, true);
            Module["FS_createPath"]("/data/images", "console_entity_ports", true, true);
            Module["FS_createPath"]("/data/images", "environment", true, true);
            Module["FS_createPath"]("/data/images", "font", true, true);
            Module["FS_createPath"]("/data/images", "gui", true, true);
            Module["FS_createPath"]("/data/images/gui", "badge", true, true);
            Module["FS_createPath"]("/data/images/gui", "logo", true, true);
            Module["FS_createPath"]("/data/images", "item", true, true);
            Module["FS_createPath"]("/data/images", "mob", true, true);
            Module["FS_createPath"]("/data/images", "terrain", true, true);
            Module["FS_createPath"]("/data", "lang", true, true);
            Module["FS_createPath"]("/data", "redstone-console-assets", true, true);
            Module["FS_createPath"]("/data/redstone-console-assets", "items", true, true);
            Module["FS_createPath"]("/data/redstone-console-assets", "source", true, true);
            Module["FS_createPath"]("/data/redstone-console-assets", "tiles", true, true);
            Module["FS_createPath"]("/data", "sound", true, true);
            Module["FS_createPath"]("/data/sound", "aac", true, true);
            Module["FS_createPath"]("/data/sound/aac", "damage", true, true);
            Module["FS_createPath"]("/data/sound/aac", "mob", true, true);
            Module["FS_createPath"]("/data/sound/aac", "random", true, true);
            Module["FS_createPath"]("/data/sound/aac", "step", true, true);
            Module["FS_createPath"]("/data", "sounds", true, true);
            Module["FS_createPath"]("/data/sounds", "pcm", true, true);
            Module["FS_createPath"]("/data/sounds", "records", true, true);
            for (var file of metadata["files"]) {
                var name = file["filename"];
                Module["addRunDependency"](`fp ${name}`);
            }
            async function processPackageData(arrayBuffer) {
                assert(arrayBuffer, "Loading data file failed.");
                assert(
                    arrayBuffer.constructor.name === ArrayBuffer.name,
                    "bad input to processPackageData " + arrayBuffer.constructor.name
                );
                var byteArray = new Uint8Array(arrayBuffer);
                for (var file of metadata["files"]) {
                    var name = file["filename"];
                    var data = byteArray.subarray(file["start"], file["end"]);
                    Module["FS_createDataFile"](name, null, data, true, true, true);
                    Module["removeRunDependency"](`fp ${name}`);
                }
                Module["removeRunDependency"](
                    "datafile_C:/Users/chill/Documents/mc/mcpe/minecraftcpp-master/handheld/project/web/minecraft.data"
                );
            }
            Module["addRunDependency"](
                "datafile_C:/Users/chill/Documents/mc/mcpe/minecraftcpp-master/handheld/project/web/minecraft.data"
            );
            if (!Module["preloadResults"]) Module["preloadResults"] = {};
            Module["preloadResults"][PACKAGE_NAME] = { fromCache: false };
if (fetched) {
    Promise.resolve(fetched)
        .then(function (data) {
            processPackageData(data);
        })
        .catch(function (error) {
            console.error('[Data Loader] Package processing failed:', error);
            throw error;
        });
}
        }
        if (Module["calledRun"]) {
            runWithFS(Module);
        } else {
            if (!Module["preRun"]) Module["preRun"] = [];
            Module["preRun"].push(runWithFS);
        }
    }
    loadPackage({
        files: [
            { filename: "/data/alpha-data/lang/en_au.json", start: 0, end: 1618 },
            { filename: "/data/alpha-data/lang/en_ca.json", start: 1618, end: 3236 },
            { filename: "/data/alpha-data/lang/en_gb.json", start: 3236, end: 4854 },
            { filename: "/data/alpha-data/lang/en_nz.json", start: 4854, end: 6472 },
            { filename: "/data/alpha-data/lang/en_ud.json", start: 6472, end: 8090 },
            { filename: "/data/alpha-data/lang/en_us.json", start: 8090, end: 9708 },
            { filename: "/data/alpha-data/models/block/cube.json", start: 9708, end: 10751 },
            { filename: "/data/alpha-data/models/block/diamond_block.json", start: 10751, end: 11118 },
            { filename: "/data/alpha-data/models/block/gold_block.json", start: 11118, end: 11464 },
            { filename: "/data/alpha-data/models/block/iron_block.json", start: 11464, end: 11810 },
            { filename: "/data/alpha-data/models/block/leaves.json", start: 11810, end: 13859 },
            { filename: "/data/alpha-data/optifine/cem/zombified_piglin.jem", start: 13859, end: 16280 },
            { filename: "/data/alpha-data/optifine/cem/zombified_piglin.png", start: 16280, end: 18394 },
            {
                filename: "/data/alpha-data/optifine/random/entity/piglin/zombified_piglin.properties",
                start: 18394,
                end: 18472,
            },
            {
                filename: "/data/alpha-data/optifine/random/entity/piglin/zombified_piglin2.png",
                start: 18472,
                end: 20586,
            },
            {
                filename: "/data/alpha-data/optifine/random/entity/piglin/zombified_piglin3.png",
                start: 20586,
                end: 22527,
            },
            { filename: "/data/alpha-data/sounds/block/beacon/activate.ogg", start: 22527, end: 26829 },
            { filename: "/data/alpha-data/sounds/block/beacon/ambient.ogg", start: 26829, end: 31131 },
            { filename: "/data/alpha-data/sounds/block/beacon/deactivate.ogg", start: 31131, end: 35433 },
            { filename: "/data/alpha-data/sounds/block/beacon/power1.ogg", start: 35433, end: 39735 },
            { filename: "/data/alpha-data/sounds/block/beacon/power2.ogg", start: 39735, end: 44037 },
            { filename: "/data/alpha-data/sounds/block/beacon/power3.ogg", start: 44037, end: 48339 },
            { filename: "/data/alpha-data/sounds/block/brewing_stand/brew1.ogg", start: 48339, end: 52641 },
            { filename: "/data/alpha-data/sounds/block/brewing_stand/brew2.ogg", start: 52641, end: 56943 },
            { filename: "/data/alpha-data/sounds/block/chest/close.ogg", start: 56943, end: 66739 },
            { filename: "/data/alpha-data/sounds/block/chest/close2.ogg", start: 66739, end: 76535 },
            { filename: "/data/alpha-data/sounds/block/chest/close3.ogg", start: 76535, end: 86331 },
            { filename: "/data/alpha-data/sounds/block/chest/open.ogg", start: 86331, end: 96318 },
            { filename: "/data/alpha-data/sounds/block/enchantment_table/enchant1.ogg", start: 96318, end: 100620 },
            { filename: "/data/alpha-data/sounds/block/enchantment_table/enchant2.ogg", start: 100620, end: 104922 },
            { filename: "/data/alpha-data/sounds/block/enchantment_table/enchant3.ogg", start: 104922, end: 109224 },
            { filename: "/data/alpha-data/sounds/block/end_portal/endportal.ogg", start: 109224, end: 113526 },
            { filename: "/data/alpha-data/sounds/block/end_portal/eyeplace1.ogg", start: 113526, end: 117828 },
            { filename: "/data/alpha-data/sounds/block/end_portal/eyeplace2.ogg", start: 117828, end: 122130 },
            { filename: "/data/alpha-data/sounds/block/end_portal/eyeplace3.ogg", start: 122130, end: 126432 },
            { filename: "/data/alpha-data/sounds/block/fence_gate/close1.ogg", start: 126432, end: 136228 },
            { filename: "/data/alpha-data/sounds/block/fence_gate/close2.ogg", start: 136228, end: 146024 },
            { filename: "/data/alpha-data/sounds/block/fence_gate/open1.ogg", start: 146024, end: 156011 },
            { filename: "/data/alpha-data/sounds/block/fence_gate/open2.ogg", start: 156011, end: 165998 },
            { filename: "/data/alpha-data/sounds/block/iron_door/close1.ogg", start: 165998, end: 175794 },
            { filename: "/data/alpha-data/sounds/block/iron_door/close2.ogg", start: 175794, end: 185590 },
            { filename: "/data/alpha-data/sounds/block/iron_door/close3.ogg", start: 185590, end: 195386 },
            { filename: "/data/alpha-data/sounds/block/iron_door/close4.ogg", start: 195386, end: 205182 },
            { filename: "/data/alpha-data/sounds/block/iron_door/open1.ogg", start: 205182, end: 215169 },
            { filename: "/data/alpha-data/sounds/block/iron_door/open2.ogg", start: 215169, end: 225156 },
            { filename: "/data/alpha-data/sounds/block/iron_door/open3.ogg", start: 225156, end: 235143 },
            { filename: "/data/alpha-data/sounds/block/iron_door/open4.ogg", start: 235143, end: 245130 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/close1.ogg", start: 245130, end: 254926 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/close2.ogg", start: 254926, end: 264722 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/close3.ogg", start: 264722, end: 274518 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/close4.ogg", start: 274518, end: 284314 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/open1.ogg", start: 284314, end: 294301 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/open2.ogg", start: 294301, end: 304288 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/open3.ogg", start: 304288, end: 314275 },
            { filename: "/data/alpha-data/sounds/block/iron_trapdoor/open4.ogg", start: 314275, end: 324262 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break1.ogg", start: 324262, end: 330957 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break2.ogg", start: 330957, end: 337685 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break3.ogg", start: 337685, end: 344312 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break4.ogg", start: 344312, end: 350828 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break5.ogg", start: 350828, end: 357455 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/break6.ogg", start: 357455, end: 363971 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step1.ogg", start: 363971, end: 370666 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step2.ogg", start: 370666, end: 377394 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step3.ogg", start: 377394, end: 384021 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step4.ogg", start: 384021, end: 390537 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step5.ogg", start: 390537, end: 397232 },
            { filename: "/data/alpha-data/sounds/block/nether_bricks/step6.ogg", start: 397232, end: 403859 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/break1.ogg", start: 403859, end: 410554 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/break2.ogg", start: 410554, end: 417282 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/break3.ogg", start: 417282, end: 423909 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/break4.ogg", start: 423909, end: 430425 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/step1.ogg", start: 430425, end: 437120 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/step2.ogg", start: 437120, end: 443848 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/step3.ogg", start: 443848, end: 450475 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/step4.ogg", start: 450475, end: 456991 },
            { filename: "/data/alpha-data/sounds/block/nether_ore/step5.ogg", start: 456991, end: 463686 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break1.ogg", start: 463686, end: 470381 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break2.ogg", start: 470381, end: 477109 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break3.ogg", start: 477109, end: 483736 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break4.ogg", start: 483736, end: 490252 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break5.ogg", start: 490252, end: 496879 },
            { filename: "/data/alpha-data/sounds/block/netherrack/break6.ogg", start: 496879, end: 503395 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step1.ogg", start: 503395, end: 510090 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step2.ogg", start: 510090, end: 516818 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step3.ogg", start: 516818, end: 523445 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step4.ogg", start: 523445, end: 529961 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step5.ogg", start: 529961, end: 536656 },
            { filename: "/data/alpha-data/sounds/block/netherrack/step6.ogg", start: 536656, end: 543283 },
            { filename: "/data/alpha-data/sounds/block/waterlily/place1.ogg", start: 543283, end: 547585 },
            { filename: "/data/alpha-data/sounds/block/waterlily/place2.ogg", start: 547585, end: 551887 },
            { filename: "/data/alpha-data/sounds/block/waterlily/place3.ogg", start: 551887, end: 556189 },
            { filename: "/data/alpha-data/sounds/block/waterlily/place4.ogg", start: 556189, end: 560491 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close.ogg", start: 560491, end: 570287 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close2.ogg", start: 570287, end: 580083 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close3.ogg", start: 580083, end: 589879 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close4.ogg", start: 589879, end: 599675 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close5.ogg", start: 599675, end: 609471 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/close6.ogg", start: 609471, end: 619267 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/open.ogg", start: 619267, end: 629254 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/open2.ogg", start: 629254, end: 639241 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/open3.ogg", start: 639241, end: 649228 },
            { filename: "/data/alpha-data/sounds/block/wooden_door/open4.ogg", start: 649228, end: 659215 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/close1.ogg", start: 659215, end: 669011 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/close2.ogg", start: 669011, end: 678807 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/close3.ogg", start: 678807, end: 688603 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/close4.ogg", start: 688603, end: 698399 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/open1.ogg", start: 698399, end: 708386 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/open2.ogg", start: 708386, end: 718373 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/open3.ogg", start: 718373, end: 728360 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/open4.ogg", start: 728360, end: 738347 },
            { filename: "/data/alpha-data/sounds/block/wooden_trapdoor/open5.ogg", start: 738347, end: 748334 },
            { filename: "/data/alpha-data/sounds/damage/fallbig.ogg", start: 748334, end: 752864 },
            { filename: "/data/alpha-data/sounds/damage/fallsmall.ogg", start: 752864, end: 757394 },
            { filename: "/data/alpha-data/sounds/damage/hit1.ogg", start: 757394, end: 768893 },
            { filename: "/data/alpha-data/sounds/damage/hit2.ogg", start: 768893, end: 780392 },
            { filename: "/data/alpha-data/sounds/damage/hit3.ogg", start: 780392, end: 791891 },
            { filename: "/data/alpha-data/sounds/dig/cloth1.ogg", start: 791891, end: 796723 },
            { filename: "/data/alpha-data/sounds/dig/cloth2.ogg", start: 796723, end: 801585 },
            { filename: "/data/alpha-data/sounds/dig/cloth3.ogg", start: 801585, end: 806482 },
            { filename: "/data/alpha-data/sounds/dig/cloth4.ogg", start: 806482, end: 811326 },
            { filename: "/data/alpha-data/sounds/dig/grass1.ogg", start: 811326, end: 818794 },
            { filename: "/data/alpha-data/sounds/dig/grass2.ogg", start: 818794, end: 826485 },
            { filename: "/data/alpha-data/sounds/dig/grass3.ogg", start: 826485, end: 833679 },
            { filename: "/data/alpha-data/sounds/dig/grass4.ogg", start: 833679, end: 840842 },
            { filename: "/data/alpha-data/sounds/dig/gravel1.ogg", start: 840842, end: 847693 },
            { filename: "/data/alpha-data/sounds/dig/gravel2.ogg", start: 847693, end: 855194 },
            { filename: "/data/alpha-data/sounds/dig/gravel3.ogg", start: 855194, end: 862099 },
            { filename: "/data/alpha-data/sounds/dig/gravel4.ogg", start: 862099, end: 868827 },
            { filename: "/data/alpha-data/sounds/dig/sand1.ogg", start: 868827, end: 874370 },
            { filename: "/data/alpha-data/sounds/dig/sand2.ogg", start: 874370, end: 879923 },
            { filename: "/data/alpha-data/sounds/dig/sand3.ogg", start: 879923, end: 885475 },
            { filename: "/data/alpha-data/sounds/dig/sand4.ogg", start: 885475, end: 890966 },
            { filename: "/data/alpha-data/sounds/dig/snow1.ogg", start: 890966, end: 897498 },
            { filename: "/data/alpha-data/sounds/dig/snow2.ogg", start: 897498, end: 904065 },
            { filename: "/data/alpha-data/sounds/dig/snow3.ogg", start: 904065, end: 910605 },
            { filename: "/data/alpha-data/sounds/dig/snow4.ogg", start: 910605, end: 917106 },
            { filename: "/data/alpha-data/sounds/dig/stone1.ogg", start: 917106, end: 923801 },
            { filename: "/data/alpha-data/sounds/dig/stone2.ogg", start: 923801, end: 930529 },
            { filename: "/data/alpha-data/sounds/dig/stone3.ogg", start: 930529, end: 937156 },
            { filename: "/data/alpha-data/sounds/dig/stone4.ogg", start: 937156, end: 943672 },
            { filename: "/data/alpha-data/sounds/dig/wood1.ogg", start: 943672, end: 950213 },
            { filename: "/data/alpha-data/sounds/dig/wood2.ogg", start: 950213, end: 956507 },
            { filename: "/data/alpha-data/sounds/dig/wood3.ogg", start: 956507, end: 963111 },
            { filename: "/data/alpha-data/sounds/dig/wood4.ogg", start: 963111, end: 969928 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/berrybush_hurt1.ogg", start: 969928, end: 981427 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/berrybush_hurt2.ogg", start: 981427, end: 992926 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/drown1.ogg", start: 992926, end: 1004425 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/drown2.ogg", start: 1004425, end: 1015924 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/drown3.ogg", start: 1015924, end: 1027423 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/drown4.ogg", start: 1027423, end: 1038922 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/fire_hurt1.ogg", start: 1038922, end: 1050421 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/fire_hurt2.ogg", start: 1050421, end: 1061920 },
            { filename: "/data/alpha-data/sounds/entity/player/hurt/fire_hurt3.ogg", start: 1061920, end: 1073419 },
            { filename: "/data/alpha-data/sounds/fire/fire.ogg", start: 1073419, end: 1134565 },
            { filename: "/data/alpha-data/sounds/fire/ignite.ogg", start: 1134565, end: 1141565 },
            { filename: "/data/alpha-data/sounds/item/hoe/till1.ogg", start: 1141565, end: 1146095 },
            { filename: "/data/alpha-data/sounds/item/hoe/till2.ogg", start: 1146095, end: 1150625 },
            { filename: "/data/alpha-data/sounds/item/hoe/till3.ogg", start: 1150625, end: 1155155 },
            { filename: "/data/alpha-data/sounds/item/hoe/till4.ogg", start: 1155155, end: 1159685 },
            { filename: "/data/alpha-data/sounds/liquid/lava.ogg", start: 1159685, end: 1205034 },
            { filename: "/data/alpha-data/sounds/liquid/lavapop.ogg", start: 1205034, end: 1210643 },
            { filename: "/data/alpha-data/sounds/liquid/splash.ogg", start: 1210643, end: 1221976 },
            { filename: "/data/alpha-data/sounds/liquid/splash2.ogg", start: 1221976, end: 1233309 },
            { filename: "/data/alpha-data/sounds/liquid/swim1.ogg", start: 1233309, end: 1237611 },
            { filename: "/data/alpha-data/sounds/liquid/swim2.ogg", start: 1237611, end: 1241913 },
            { filename: "/data/alpha-data/sounds/liquid/swim3.ogg", start: 1241913, end: 1246215 },
            { filename: "/data/alpha-data/sounds/liquid/swim4.ogg", start: 1246215, end: 1250517 },
            { filename: "/data/alpha-data/sounds/minecart/base.ogg", start: 1250517, end: 1255047 },
            { filename: "/data/alpha-data/sounds/minecart/inside.ogg", start: 1255047, end: 1259577 },
            { filename: "/data/alpha-data/sounds/mob/cow/hurt1.ogg", start: 1259577, end: 1266193 },
            { filename: "/data/alpha-data/sounds/mob/cow/hurt2.ogg", start: 1266193, end: 1272735 },
            { filename: "/data/alpha-data/sounds/mob/cow/hurt3.ogg", start: 1272735, end: 1279474 },
            { filename: "/data/alpha-data/sounds/mob/cow/say1.ogg", start: 1279474, end: 1292688 },
            { filename: "/data/alpha-data/sounds/mob/cow/say2.ogg", start: 1292688, end: 1306060 },
            { filename: "/data/alpha-data/sounds/mob/cow/say3.ogg", start: 1306060, end: 1322676 },
            { filename: "/data/alpha-data/sounds/mob/cow/say4.ogg", start: 1322676, end: 1334909 },
            { filename: "/data/alpha-data/sounds/mob/cow/step1.ogg", start: 1334909, end: 1339211 },
            { filename: "/data/alpha-data/sounds/mob/cow/step2.ogg", start: 1339211, end: 1343513 },
            { filename: "/data/alpha-data/sounds/mob/cow/step3.ogg", start: 1343513, end: 1347815 },
            { filename: "/data/alpha-data/sounds/mob/cow/step4.ogg", start: 1347815, end: 1352117 },
            { filename: "/data/alpha-data/sounds/mob/creeper/say1.ogg", start: 1352117, end: 1356684 },
            { filename: "/data/alpha-data/sounds/mob/creeper/say2.ogg", start: 1356684, end: 1361267 },
            { filename: "/data/alpha-data/sounds/mob/creeper/say3.ogg", start: 1361267, end: 1365920 },
            { filename: "/data/alpha-data/sounds/mob/creeper/say4.ogg", start: 1365920, end: 1370551 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/end.ogg", start: 1370551, end: 1374853 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/growl1.ogg", start: 1374853, end: 1379155 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/growl2.ogg", start: 1379155, end: 1383457 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/growl3.ogg", start: 1383457, end: 1387759 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/growl4.ogg", start: 1387759, end: 1392061 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/hit1.ogg", start: 1392061, end: 1403560 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/hit2.ogg", start: 1403560, end: 1415059 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/hit3.ogg", start: 1415059, end: 1426558 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/hit4.ogg", start: 1426558, end: 1438057 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings1.ogg", start: 1438057, end: 1442359 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings2.ogg", start: 1442359, end: 1446661 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings3.ogg", start: 1446661, end: 1450963 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings4.ogg", start: 1450963, end: 1455265 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings5.ogg", start: 1455265, end: 1459567 },
            { filename: "/data/alpha-data/sounds/mob/enderdragon/wings6.ogg", start: 1459567, end: 1463869 },
            { filename: "/data/alpha-data/sounds/mob/endermen/death.ogg", start: 1463869, end: 1480101 },
            { filename: "/data/alpha-data/sounds/mob/endermen/hit1.ogg", start: 1480101, end: 1486984 },
            { filename: "/data/alpha-data/sounds/mob/endermen/hit2.ogg", start: 1486984, end: 1493475 },
            { filename: "/data/alpha-data/sounds/mob/endermen/hit3.ogg", start: 1493475, end: 1500039 },
            { filename: "/data/alpha-data/sounds/mob/endermen/hit4.ogg", start: 1500039, end: 1505612 },
            { filename: "/data/alpha-data/sounds/mob/endermen/idle1.ogg", start: 1505612, end: 1512405 },
            { filename: "/data/alpha-data/sounds/mob/endermen/idle2.ogg", start: 1512405, end: 1520641 },
            { filename: "/data/alpha-data/sounds/mob/endermen/idle3.ogg", start: 1520641, end: 1530714 },
            { filename: "/data/alpha-data/sounds/mob/endermen/idle4.ogg", start: 1530714, end: 1541922 },
            { filename: "/data/alpha-data/sounds/mob/endermen/idle5.ogg", start: 1541922, end: 1551030 },
            { filename: "/data/alpha-data/sounds/mob/endermen/portal.ogg", start: 1551030, end: 1561040 },
            { filename: "/data/alpha-data/sounds/mob/endermen/portal2.ogg", start: 1561040, end: 1568482 },
            { filename: "/data/alpha-data/sounds/mob/endermen/scream1.ogg", start: 1568482, end: 1572784 },
            { filename: "/data/alpha-data/sounds/mob/endermen/scream2.ogg", start: 1572784, end: 1577086 },
            { filename: "/data/alpha-data/sounds/mob/endermen/scream3.ogg", start: 1577086, end: 1581388 },
            { filename: "/data/alpha-data/sounds/mob/endermen/scream4.ogg", start: 1581388, end: 1585690 },
            { filename: "/data/alpha-data/sounds/mob/endermen/stare.ogg", start: 1585690, end: 1589992 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/big1.ogg", start: 1589992, end: 1596261 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/big2.ogg", start: 1596261, end: 1601779 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/big3.ogg", start: 1601779, end: 1607093 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/big4.ogg", start: 1607093, end: 1612480 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/small1.ogg", start: 1612480, end: 1618749 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/small2.ogg", start: 1618749, end: 1624267 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/small3.ogg", start: 1624267, end: 1629581 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/small4.ogg", start: 1629581, end: 1634968 },
            { filename: "/data/alpha-data/sounds/mob/magmacube/small5.ogg", start: 1634968, end: 1639794 },
            { filename: "/data/alpha-data/sounds/mob/painting/break1.ogg", start: 1639794, end: 1644096 },
            { filename: "/data/alpha-data/sounds/mob/painting/break2.ogg", start: 1644096, end: 1648398 },
            { filename: "/data/alpha-data/sounds/mob/painting/break3.ogg", start: 1648398, end: 1652700 },
            { filename: "/data/alpha-data/sounds/mob/painting/place1.ogg", start: 1652700, end: 1657002 },
            { filename: "/data/alpha-data/sounds/mob/painting/place2.ogg", start: 1657002, end: 1661304 },
            { filename: "/data/alpha-data/sounds/mob/painting/place3.ogg", start: 1661304, end: 1665606 },
            { filename: "/data/alpha-data/sounds/mob/painting/place4.ogg", start: 1665606, end: 1669908 },
            { filename: "/data/alpha-data/sounds/mob/pig/step1.ogg", start: 1669908, end: 1674210 },
            { filename: "/data/alpha-data/sounds/mob/pig/step2.ogg", start: 1674210, end: 1678512 },
            { filename: "/data/alpha-data/sounds/mob/pig/step3.ogg", start: 1678512, end: 1682814 },
            { filename: "/data/alpha-data/sounds/mob/pig/step4.ogg", start: 1682814, end: 1687116 },
            { filename: "/data/alpha-data/sounds/mob/pig/step5.ogg", start: 1687116, end: 1691418 },
            { filename: "/data/alpha-data/sounds/mob/sheep/shear.ogg", start: 1691418, end: 1695720 },
            { filename: "/data/alpha-data/sounds/mob/sheep/step1.ogg", start: 1695720, end: 1700022 },
            { filename: "/data/alpha-data/sounds/mob/sheep/step2.ogg", start: 1700022, end: 1704324 },
            { filename: "/data/alpha-data/sounds/mob/sheep/step3.ogg", start: 1704324, end: 1708626 },
            { filename: "/data/alpha-data/sounds/mob/sheep/step4.ogg", start: 1708626, end: 1712928 },
            { filename: "/data/alpha-data/sounds/mob/sheep/step5.ogg", start: 1712928, end: 1717230 },
            { filename: "/data/alpha-data/sounds/mob/skeleton/death.ogg", start: 1717230, end: 1725494 },
            { filename: "/data/alpha-data/sounds/mob/skeleton/hurt1.ogg", start: 1725494, end: 1732674 },
            { filename: "/data/alpha-data/sounds/mob/skeleton/hurt2.ogg", start: 1732674, end: 1740088 },
            { filename: "/data/alpha-data/sounds/mob/skeleton/hurt3.ogg", start: 1740088, end: 1748134 },
            { filename: "/data/alpha-data/sounds/mob/skeleton/hurt4.ogg", start: 1748134, end: 1755892 },
            { filename: "/data/alpha-data/sounds/mob/slime/big1.ogg", start: 1755892, end: 1762161 },
            { filename: "/data/alpha-data/sounds/mob/slime/big2.ogg", start: 1762161, end: 1767679 },
            { filename: "/data/alpha-data/sounds/mob/slime/big3.ogg", start: 1767679, end: 1772993 },
            { filename: "/data/alpha-data/sounds/mob/slime/big4.ogg", start: 1772993, end: 1778380 },
            { filename: "/data/alpha-data/sounds/mob/spider/step1.ogg", start: 1778380, end: 1782910 },
            { filename: "/data/alpha-data/sounds/mob/spider/step2.ogg", start: 1782910, end: 1787440 },
            { filename: "/data/alpha-data/sounds/mob/spider/step3.ogg", start: 1787440, end: 1791970 },
            { filename: "/data/alpha-data/sounds/mob/spider/step4.ogg", start: 1791970, end: 1796500 },
            { filename: "/data/alpha-data/sounds/mob/squid/ambient1.ogg", start: 1796500, end: 1800802 },
            { filename: "/data/alpha-data/sounds/mob/squid/ambient2.ogg", start: 1800802, end: 1805104 },
            { filename: "/data/alpha-data/sounds/mob/squid/ambient3.ogg", start: 1805104, end: 1809406 },
            { filename: "/data/alpha-data/sounds/mob/squid/ambient4.ogg", start: 1809406, end: 1813708 },
            { filename: "/data/alpha-data/sounds/mob/squid/ambient5.ogg", start: 1813708, end: 1818010 },
            { filename: "/data/alpha-data/sounds/mob/squid/death1.ogg", start: 1818010, end: 1822312 },
            { filename: "/data/alpha-data/sounds/mob/squid/death2.ogg", start: 1822312, end: 1826614 },
            { filename: "/data/alpha-data/sounds/mob/squid/death3.ogg", start: 1826614, end: 1830916 },
            { filename: "/data/alpha-data/sounds/mob/squid/hurt1.ogg", start: 1830916, end: 1835218 },
            { filename: "/data/alpha-data/sounds/mob/squid/hurt2.ogg", start: 1835218, end: 1839520 },
            { filename: "/data/alpha-data/sounds/mob/squid/hurt3.ogg", start: 1839520, end: 1843822 },
            { filename: "/data/alpha-data/sounds/mob/squid/hurt4.ogg", start: 1843822, end: 1848124 },
            { filename: "/data/alpha-data/sounds/mob/witch/ambient1.ogg", start: 1848124, end: 1852426 },
            { filename: "/data/alpha-data/sounds/mob/witch/ambient2.ogg", start: 1852426, end: 1856728 },
            { filename: "/data/alpha-data/sounds/mob/witch/ambient3.ogg", start: 1856728, end: 1861030 },
            { filename: "/data/alpha-data/sounds/mob/witch/ambient4.ogg", start: 1861030, end: 1865332 },
            { filename: "/data/alpha-data/sounds/mob/witch/ambient5.ogg", start: 1865332, end: 1869634 },
            { filename: "/data/alpha-data/sounds/mob/witch/death1.ogg", start: 1869634, end: 1873936 },
            { filename: "/data/alpha-data/sounds/mob/witch/death2.ogg", start: 1873936, end: 1878238 },
            { filename: "/data/alpha-data/sounds/mob/witch/death3.ogg", start: 1878238, end: 1882540 },
            { filename: "/data/alpha-data/sounds/mob/witch/drink1.ogg", start: 1882540, end: 1886842 },
            { filename: "/data/alpha-data/sounds/mob/witch/drink2.ogg", start: 1886842, end: 1891144 },
            { filename: "/data/alpha-data/sounds/mob/witch/drink3.ogg", start: 1891144, end: 1895446 },
            { filename: "/data/alpha-data/sounds/mob/witch/drink4.ogg", start: 1895446, end: 1899748 },
            { filename: "/data/alpha-data/sounds/mob/witch/hurt1.ogg", start: 1899748, end: 1904050 },
            { filename: "/data/alpha-data/sounds/mob/witch/hurt2.ogg", start: 1904050, end: 1908352 },
            { filename: "/data/alpha-data/sounds/mob/witch/hurt3.ogg", start: 1908352, end: 1912654 },
            { filename: "/data/alpha-data/sounds/mob/witch/throw1.ogg", start: 1912654, end: 1916956 },
            { filename: "/data/alpha-data/sounds/mob/witch/throw2.ogg", start: 1916956, end: 1921258 },
            { filename: "/data/alpha-data/sounds/mob/witch/throw3.ogg", start: 1921258, end: 1925560 },
            { filename: "/data/alpha-data/sounds/music/game/end/boss.ogg", start: 1925560, end: 1930090 },
            { filename: "/data/alpha-data/sounds/music/game/end/credits.ogg", start: 1930090, end: 1934620 },
            { filename: "/data/alpha-data/sounds/music/game/end/end.ogg", start: 1934620, end: 1939150 },
            { filename: "/data/alpha-data/sounds/music/game/nether/nether1.ogg", start: 1939150, end: 1943680 },
            { filename: "/data/alpha-data/sounds/music/game/nether/nether2.ogg", start: 1943680, end: 1948210 },
            { filename: "/data/alpha-data/sounds/music/game/nether/nether3.ogg", start: 1948210, end: 1952740 },
            { filename: "/data/alpha-data/sounds/music/game/nether/nether4.ogg", start: 1952740, end: 1957270 },
            { filename: "/data/alpha-data/sounds/music/menu/menu1.ogg", start: 1957270, end: 1961800 },
            { filename: "/data/alpha-data/sounds/music/menu/menu2.ogg", start: 1961800, end: 1966330 },
            { filename: "/data/alpha-data/sounds/music/menu/menu3.ogg", start: 1966330, end: 1970860 },
            { filename: "/data/alpha-data/sounds/music/menu/menu4.ogg", start: 1970860, end: 1975390 },
            { filename: "/data/alpha-data/sounds/portal/portal.ogg", start: 1975390, end: 2000543 },
            { filename: "/data/alpha-data/sounds/portal/travel.ogg", start: 2000543, end: 2054826 },
            { filename: "/data/alpha-data/sounds/portal/travel.ogg.sfk", start: 2054826, end: 2067986 },
            { filename: "/data/alpha-data/sounds/portal/trigger.ogg", start: 2067986, end: 2092978 },
            { filename: "/data/alpha-data/sounds/random/bow.ogg", start: 2092978, end: 2101567 },
            { filename: "/data/alpha-data/sounds/random/bowhit1.ogg", start: 2101567, end: 2114533 },
            { filename: "/data/alpha-data/sounds/random/bowhit2.ogg", start: 2114533, end: 2127499 },
            { filename: "/data/alpha-data/sounds/random/bowhit3.ogg", start: 2127499, end: 2140465 },
            { filename: "/data/alpha-data/sounds/random/bowhit4.ogg", start: 2140465, end: 2153431 },
            { filename: "/data/alpha-data/sounds/random/chestclosed.ogg", start: 2153431, end: 2163227 },
            { filename: "/data/alpha-data/sounds/random/chestopen.ogg", start: 2163227, end: 2173214 },
            { filename: "/data/alpha-data/sounds/random/door_close.ogg", start: 2173214, end: 2183010 },
            { filename: "/data/alpha-data/sounds/random/door_open.ogg", start: 2183010, end: 2192997 },
            { filename: "/data/alpha-data/sounds/random/explode1.ogg", start: 2192997, end: 2205805 },
            { filename: "/data/alpha-data/sounds/random/explode2.ogg", start: 2205805, end: 2218613 },
            { filename: "/data/alpha-data/sounds/random/explode3.ogg", start: 2218613, end: 2231421 },
            { filename: "/data/alpha-data/sounds/random/explode4.ogg", start: 2231421, end: 2244229 },
            { filename: "/data/alpha-data/sounds/random/levelup.ogg", start: 2244229, end: 2260028 },
            { filename: "/data/alpha-data/sounds/step/cloth1.ogg", start: 2260028, end: 2264860 },
            { filename: "/data/alpha-data/sounds/step/cloth2.ogg", start: 2264860, end: 2269722 },
            { filename: "/data/alpha-data/sounds/step/cloth3.ogg", start: 2269722, end: 2274619 },
            { filename: "/data/alpha-data/sounds/step/cloth4.ogg", start: 2274619, end: 2279463 },
            { filename: "/data/alpha-data/sounds/step/grass1.ogg", start: 2279463, end: 2286931 },
            { filename: "/data/alpha-data/sounds/step/grass2.ogg", start: 2286931, end: 2294622 },
            { filename: "/data/alpha-data/sounds/step/grass3.ogg", start: 2294622, end: 2301816 },
            { filename: "/data/alpha-data/sounds/step/grass4.ogg", start: 2301816, end: 2308979 },
            { filename: "/data/alpha-data/sounds/step/grass5.ogg", start: 2308979, end: 2316447 },
            { filename: "/data/alpha-data/sounds/step/grass6.ogg", start: 2316447, end: 2323641 },
            { filename: "/data/alpha-data/sounds/step/gravel1.ogg", start: 2323641, end: 2330492 },
            { filename: "/data/alpha-data/sounds/step/gravel2.ogg", start: 2330492, end: 2337993 },
            { filename: "/data/alpha-data/sounds/step/gravel3.ogg", start: 2337993, end: 2344898 },
            { filename: "/data/alpha-data/sounds/step/gravel4.ogg", start: 2344898, end: 2351626 },
            { filename: "/data/alpha-data/sounds/step/ladder1.ogg", start: 2351626, end: 2355928 },
            { filename: "/data/alpha-data/sounds/step/ladder2.ogg", start: 2355928, end: 2360230 },
            { filename: "/data/alpha-data/sounds/step/ladder3.ogg", start: 2360230, end: 2364532 },
            { filename: "/data/alpha-data/sounds/step/ladder4.ogg", start: 2364532, end: 2368834 },
            { filename: "/data/alpha-data/sounds/step/ladder5.ogg", start: 2368834, end: 2373136 },
            { filename: "/data/alpha-data/sounds/step/sand1.ogg", start: 2373136, end: 2378679 },
            { filename: "/data/alpha-data/sounds/step/sand2.ogg", start: 2378679, end: 2384232 },
            { filename: "/data/alpha-data/sounds/step/sand3.ogg", start: 2384232, end: 2389784 },
            { filename: "/data/alpha-data/sounds/step/sand4.ogg", start: 2389784, end: 2395275 },
            { filename: "/data/alpha-data/sounds/step/sand5.ogg", start: 2395275, end: 2400827 },
            { filename: "/data/alpha-data/sounds/step/snow1.ogg", start: 2400827, end: 2407359 },
            { filename: "/data/alpha-data/sounds/step/snow2.ogg", start: 2407359, end: 2413926 },
            { filename: "/data/alpha-data/sounds/step/snow3.ogg", start: 2413926, end: 2420466 },
            { filename: "/data/alpha-data/sounds/step/snow4.ogg", start: 2420466, end: 2426967 },
            { filename: "/data/alpha-data/sounds/step/stone1.ogg", start: 2426967, end: 2433662 },
            { filename: "/data/alpha-data/sounds/step/stone2.ogg", start: 2433662, end: 2440390 },
            { filename: "/data/alpha-data/sounds/step/stone3.ogg", start: 2440390, end: 2447017 },
            { filename: "/data/alpha-data/sounds/step/stone4.ogg", start: 2447017, end: 2453533 },
            { filename: "/data/alpha-data/sounds/step/stone5.ogg", start: 2453533, end: 2460228 },
            { filename: "/data/alpha-data/sounds/step/stone6.ogg", start: 2460228, end: 2466855 },
            { filename: "/data/alpha-data/sounds/step/wood1.ogg", start: 2466855, end: 2473396 },
            { filename: "/data/alpha-data/sounds/step/wood2.ogg", start: 2473396, end: 2479690 },
            { filename: "/data/alpha-data/sounds/step/wood3.ogg", start: 2479690, end: 2486294 },
            { filename: "/data/alpha-data/sounds/step/wood4.ogg", start: 2486294, end: 2493111 },
            { filename: "/data/alpha-data/sounds/step/wood5.ogg", start: 2493111, end: 2499652 },
            { filename: "/data/alpha-data/sounds/step/wood6.ogg", start: 2499652, end: 2506256 },
            { filename: "/data/alpha-data/textures/block/acacia_leaves.png", start: 2506256, end: 2506824 },
            { filename: "/data/alpha-data/textures/block/acacia_planks.png", start: 2506824, end: 2507091 },
            { filename: "/data/alpha-data/textures/block/birch_leaves.png", start: 2507091, end: 2507965 },
            { filename: "/data/alpha-data/textures/block/birch_planks.png", start: 2507965, end: 2508230 },
            { filename: "/data/alpha-data/textures/block/black_wool.png", start: 2508230, end: 2508419 },
            { filename: "/data/alpha-data/textures/block/blue_ice.png", start: 2508419, end: 2509008 },
            { filename: "/data/alpha-data/textures/block/blue_wool.png", start: 2509008, end: 2509267 },
            { filename: "/data/alpha-data/textures/block/brown_wool.png", start: 2509267, end: 2509492 },
            { filename: "/data/alpha-data/textures/block/cartography_table_side1.png", start: 2509492, end: 2510019 },
            { filename: "/data/alpha-data/textures/block/cartography_table_side2.png", start: 2510019, end: 2510624 },
            { filename: "/data/alpha-data/textures/block/cartography_table_side3.png", start: 2510624, end: 2510904 },
            { filename: "/data/alpha-data/textures/block/cartography_table_top.png", start: 2510904, end: 2511516 },
            { filename: "/data/alpha-data/textures/block/cobblestone.png", start: 2511516, end: 2512480 },
            { filename: "/data/alpha-data/textures/block/crafting_table_front.png", start: 2512480, end: 2513053 },
            { filename: "/data/alpha-data/textures/block/crafting_table_side.png", start: 2513053, end: 2513635 },
            { filename: "/data/alpha-data/textures/block/crimson_nylium_side.png", start: 2513635, end: 2514467 },
            { filename: "/data/alpha-data/textures/block/crimson_planks.png", start: 2514467, end: 2514737 },
            { filename: "/data/alpha-data/textures/block/crying_obsidian.png", start: 2514737, end: 2515456 },
            { filename: "/data/alpha-data/textures/block/cyan_wool.png", start: 2515456, end: 2515715 },
            { filename: "/data/alpha-data/textures/block/dark_oak_leaves.png", start: 2515715, end: 2516283 },
            { filename: "/data/alpha-data/textures/block/dark_oak_planks.png", start: 2516283, end: 2516523 },
            { filename: "/data/alpha-data/textures/block/diamond_block.png", start: 2516523, end: 2517018 },
            { filename: "/data/alpha-data/textures/block/diamond_block_bottom.png", start: 2517018, end: 2517620 },
            { filename: "/data/alpha-data/textures/block/diamond_block_side.png", start: 2517620, end: 2518315 },
            { filename: "/data/alpha-data/textures/block/enchanting_table_bottom.png", start: 2518315, end: 2518752 },
            { filename: "/data/alpha-data/textures/block/enchanting_table_side.png", start: 2518752, end: 2519369 },
            { filename: "/data/alpha-data/textures/block/fern.png", start: 2519369, end: 2519679 },
            { filename: "/data/alpha-data/textures/block/fire_0.png", start: 2519679, end: 2534782 },
            { filename: "/data/alpha-data/textures/block/fire_0.png.mcmeta", start: 2534782, end: 2535137 },
            { filename: "/data/alpha-data/textures/block/fire_1.png", start: 2535137, end: 2551064 },
            { filename: "/data/alpha-data/textures/block/fire_1.png.mcmeta", start: 2551064, end: 2551419 },
            { filename: "/data/alpha-data/textures/block/fletching_table_front.png", start: 2551419, end: 2552019 },
            { filename: "/data/alpha-data/textures/block/fletching_table_side.png", start: 2552019, end: 2552693 },
            { filename: "/data/alpha-data/textures/block/fletching_table_top.png", start: 2552693, end: 2553002 },
            { filename: "/data/alpha-data/textures/block/frosted_ice_0.png", start: 2553002, end: 2553152 },
            { filename: "/data/alpha-data/textures/block/frosted_ice_1.png", start: 2553152, end: 2553331 },
            { filename: "/data/alpha-data/textures/block/frosted_ice_2.png", start: 2553331, end: 2553524 },
            { filename: "/data/alpha-data/textures/block/frosted_ice_3.png", start: 2553524, end: 2553734 },
            { filename: "/data/alpha-data/textures/block/gold_block.png", start: 2553734, end: 2554499 },
            { filename: "/data/alpha-data/textures/block/gold_block_bottom.png", start: 2554499, end: 2555462 },
            { filename: "/data/alpha-data/textures/block/gold_block_side.png", start: 2555462, end: 2556413 },
            { filename: "/data/alpha-data/textures/block/grass.png", start: 2556413, end: 2556920 },
            { filename: "/data/alpha-data/textures/block/grass_block_side.png", start: 2556920, end: 2557325 },
            { filename: "/data/alpha-data/textures/block/grass_block_side_overlay.png", start: 2557325, end: 2557569 },
            { filename: "/data/alpha-data/textures/block/grass_block_top.png", start: 2557569, end: 2558234 },
            { filename: "/data/alpha-data/textures/block/gravel.png", start: 2558234, end: 2559030 },
            { filename: "/data/alpha-data/textures/block/gray_wool.png", start: 2559030, end: 2559231 },
            { filename: "/data/alpha-data/textures/block/green_wool.png", start: 2559231, end: 2559450 },
            { filename: "/data/alpha-data/textures/block/ice.png", start: 2559450, end: 2559600 },
            { filename: "/data/alpha-data/textures/block/iron_block.png", start: 2559600, end: 2560014 },
            { filename: "/data/alpha-data/textures/block/iron_block_bottom.png", start: 2560014, end: 2560591 },
            { filename: "/data/alpha-data/textures/block/iron_block_side.png", start: 2560591, end: 2561195 },
            { filename: "/data/alpha-data/textures/block/jungle_leaves.png", start: 2561195, end: 2561533 },
            { filename: "/data/alpha-data/textures/block/jungle_planks.png", start: 2561533, end: 2561795 },
            { filename: "/data/alpha-data/textures/block/lapis_block.png", start: 2561795, end: 2562487 },
            { filename: "/data/alpha-data/textures/block/large_fern_bottom.png", start: 2562487, end: 2563006 },
            { filename: "/data/alpha-data/textures/block/large_fern_top.png", start: 2563006, end: 2563484 },
            { filename: "/data/alpha-data/textures/block/lava_flow.png", start: 2563484, end: 3606806 },
            { filename: "/data/alpha-data/textures/block/lava_flow.png.mcmeta", start: 3606806, end: 3606827 },
            { filename: "/data/alpha-data/textures/block/lava_still.png", start: 3606827, end: 4519221 },
            { filename: "/data/alpha-data/textures/block/lava_still.png.mcmeta", start: 4519221, end: 4519242 },
            { filename: "/data/alpha-data/textures/block/leaves_acacia_opaque.png", start: 4519242, end: 4519820 },
            { filename: "/data/alpha-data/textures/block/leaves_big_oak_opaque.png", start: 4519820, end: 4520398 },
            { filename: "/data/alpha-data/textures/block/leaves_birch_opaque.png", start: 4520398, end: 4520976 },
            { filename: "/data/alpha-data/textures/block/leaves_jungle_opaque.png", start: 4520976, end: 4521319 },
            { filename: "/data/alpha-data/textures/block/leaves_oak_opaque.png", start: 4521319, end: 4521897 },
            { filename: "/data/alpha-data/textures/block/leaves_spruce_opaque.png", start: 4521897, end: 4522140 },
            { filename: "/data/alpha-data/textures/block/lectern_base.png", start: 4522140, end: 4522431 },
            { filename: "/data/alpha-data/textures/block/light_blue_wool.png", start: 4522431, end: 4522720 },
            { filename: "/data/alpha-data/textures/block/light_gray_wool.png", start: 4522720, end: 4523009 },
            { filename: "/data/alpha-data/textures/block/lily_pad.png", start: 4523009, end: 4523199 },
            { filename: "/data/alpha-data/textures/block/lime_wool.png", start: 4523199, end: 4523474 },
            { filename: "/data/alpha-data/textures/block/magenta_wool.png", start: 4523474, end: 4523757 },
            { filename: "/data/alpha-data/textures/block/mossy_cobblestone.png", start: 4523757, end: 4524624 },
            { filename: "/data/alpha-data/textures/block/nether_gold_ore.png", start: 4524624, end: 4525526 },
            { filename: "/data/alpha-data/textures/block/nether_quartz_ore.png", start: 4525526, end: 4526544 },
            { filename: "/data/alpha-data/textures/block/netherrack.png", start: 4526544, end: 4527271 },
            { filename: "/data/alpha-data/textures/block/oak_leaves.png", start: 4527271, end: 4527839 },
            { filename: "/data/alpha-data/textures/block/oak_planks.png", start: 4527839, end: 4528086 },
            { filename: "/data/alpha-data/textures/block/oak_sapling.png", start: 4528086, end: 4528295 },
            { filename: "/data/alpha-data/textures/block/obsidian.png", start: 4528295, end: 4528784 },
            { filename: "/data/alpha-data/textures/block/orange_wool.png", start: 4528784, end: 4529040 },
            { filename: "/data/alpha-data/textures/block/packed_ice.png", start: 4529040, end: 4529574 },
            { filename: "/data/alpha-data/textures/block/pink_wool.png", start: 4529574, end: 4529877 },
            { filename: "/data/alpha-data/textures/block/poppy.png", start: 4529877, end: 4530030 },
            { filename: "/data/alpha-data/textures/block/purple_wool.png", start: 4530030, end: 4530299 },
            { filename: "/data/alpha-data/textures/block/red_wool.png", start: 4530299, end: 4530565 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_bottom.png", start: 4530565, end: 4531284 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_side0.png", start: 4531284, end: 4531960 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_side1.png", start: 4531960, end: 4532638 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_side2.png", start: 4532638, end: 4533338 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_side3.png", start: 4533338, end: 4534040 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_side4.png", start: 4534040, end: 4534742 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_top.png", start: 4534742, end: 4550421 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_top.png.mcmeta", start: 4550421, end: 4550442 },
            { filename: "/data/alpha-data/textures/block/respawn_anchor_top_off.png", start: 4550442, end: 4550688 },
            { filename: "/data/alpha-data/textures/block/smithing_table_front.png", start: 4550688, end: 4550997 },
            { filename: "/data/alpha-data/textures/block/smithing_table_side.png", start: 4550997, end: 4551312 },
            { filename: "/data/alpha-data/textures/block/soul_fire_0.png", start: 4551312, end: 4561209 },
            { filename: "/data/alpha-data/textures/block/soul_fire_0.png.mcmeta", start: 4561209, end: 4561565 },
            { filename: "/data/alpha-data/textures/block/soul_fire_1.png", start: 4561565, end: 4570949 },
            { filename: "/data/alpha-data/textures/block/soul_fire_1.png.mcmeta", start: 4570949, end: 4570970 },
            { filename: "/data/alpha-data/textures/block/sponge.png", start: 4570970, end: 4571532 },
            { filename: "/data/alpha-data/textures/block/spruce_leaves.png", start: 4571532, end: 4571804 },
            { filename: "/data/alpha-data/textures/block/spruce_planks.png", start: 4571804, end: 4572058 },
            { filename: "/data/alpha-data/textures/block/sugar_cane.png", start: 4572058, end: 4572244 },
            { filename: "/data/alpha-data/textures/block/tall_grass_bottom.png", start: 4572244, end: 4572673 },
            { filename: "/data/alpha-data/textures/block/tall_grass_top.png", start: 4572673, end: 4573060 },
            { filename: "/data/alpha-data/textures/block/vine.png", start: 4573060, end: 4573307 },
            { filename: "/data/alpha-data/textures/block/warped_nylium_side.png", start: 4573307, end: 4574127 },
            { filename: "/data/alpha-data/textures/block/warped_planks.png", start: 4574127, end: 4574397 },
            { filename: "/data/alpha-data/textures/block/water_flow.png", start: 4574397, end: 5332826 },
            { filename: "/data/alpha-data/textures/block/water_flow.png.mcmeta", start: 5332826, end: 5332847 },
            { filename: "/data/alpha-data/textures/block/water_still.png", start: 5332847, end: 5595503 },
            { filename: "/data/alpha-data/textures/block/water_still.png.mcmeta", start: 5595503, end: 5595524 },
            { filename: "/data/alpha-data/textures/block/wet_sponge.png", start: 5595524, end: 5611335 },
            { filename: "/data/alpha-data/textures/block/white_wool.png", start: 5611335, end: 5611584 },
            { filename: "/data/alpha-data/textures/block/yellow_wool.png", start: 5611584, end: 5611869 },
            { filename: "/data/alpha-data/textures/colormap/foliage.png", start: 5611869, end: 5612645 },
            { filename: "/data/alpha-data/textures/colormap/grass.png", start: 5612645, end: 5613421 },
            { filename: "/data/alpha-data/textures/entity/bed/black.png", start: 5613421, end: 5615344 },
            { filename: "/data/alpha-data/textures/entity/bed/blue.png", start: 5615344, end: 5617274 },
            { filename: "/data/alpha-data/textures/entity/bed/brown.png", start: 5617274, end: 5619199 },
            { filename: "/data/alpha-data/textures/entity/bed/cyan.png", start: 5619199, end: 5621125 },
            { filename: "/data/alpha-data/textures/entity/bed/gray.png", start: 5621125, end: 5623050 },
            { filename: "/data/alpha-data/textures/entity/bed/green.png", start: 5623050, end: 5624974 },
            { filename: "/data/alpha-data/textures/entity/bed/light_blue.png", start: 5624974, end: 5626899 },
            { filename: "/data/alpha-data/textures/entity/bed/light_gray.png", start: 5626899, end: 5628822 },
            { filename: "/data/alpha-data/textures/entity/bed/lime.png", start: 5628822, end: 5630747 },
            { filename: "/data/alpha-data/textures/entity/bed/magenta.png", start: 5630747, end: 5632673 },
            { filename: "/data/alpha-data/textures/entity/bed/orange.png", start: 5632673, end: 5634598 },
            { filename: "/data/alpha-data/textures/entity/bed/pink.png", start: 5634598, end: 5636523 },
            { filename: "/data/alpha-data/textures/entity/bed/purple.png", start: 5636523, end: 5638449 },
            { filename: "/data/alpha-data/textures/entity/bed/red.png", start: 5638449, end: 5640384 },
            { filename: "/data/alpha-data/textures/entity/bed/white.png", start: 5640384, end: 5642293 },
            { filename: "/data/alpha-data/textures/entity/bed/yellow.png", start: 5642293, end: 5644217 },
            { filename: "/data/alpha-data/textures/entity/boat/acacia.png", start: 5644217, end: 5647727 },
            { filename: "/data/alpha-data/textures/entity/boat/birch.png", start: 5647727, end: 5651369 },
            { filename: "/data/alpha-data/textures/entity/boat/dark_oak.png", start: 5651369, end: 5654358 },
            { filename: "/data/alpha-data/textures/entity/boat/jungle.png", start: 5654358, end: 5657825 },
            { filename: "/data/alpha-data/textures/entity/boat/oak.png", start: 5657825, end: 5661313 },
            { filename: "/data/alpha-data/textures/entity/boat/spruce.png", start: 5661313, end: 5664582 },
            { filename: "/data/alpha-data/textures/entity/piglin/zombified_piglin.png", start: 5664582, end: 5666695 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_black.png", start: 5666695, end: 5667258 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_blue.png", start: 5667258, end: 5668027 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_brown.png", start: 5668027, end: 5668770 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_cyan.png", start: 5668770, end: 5669485 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_gray.png", start: 5669485, end: 5670220 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_green.png", start: 5670220, end: 5670915 },
            {
                filename: "/data/alpha-data/textures/entity/shulker/shulker_light_blue.png",
                start: 5670915,
                end: 5671757,
            },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_lime.png", start: 5671757, end: 5672553 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_magenta.png", start: 5672553, end: 5673423 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_orange.png", start: 5673423, end: 5674249 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_pink.png", start: 5674249, end: 5675247 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_red.png", start: 5675247, end: 5676047 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_silver.png", start: 5676047, end: 5676923 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_white.png", start: 5676923, end: 5677895 },
            { filename: "/data/alpha-data/textures/entity/shulker/shulker_yellow.png", start: 5677895, end: 5678662 },
            { filename: "/data/alpha-data/textures/entity/signs/crimson.png", start: 5678662, end: 5679511 },
            { filename: "/data/alpha-data/textures/entity/signs/warped.png", start: 5679511, end: 5680364 },
            { filename: "/data/alpha-data/textures/gui/accessibility.png", start: 5680364, end: 5681598 },
            {
                filename: "/data/alpha-data/textures/gui/title/background/panorama_overlay.png",
                start: 5681598,
                end: 5681963,
            },
            { filename: "/data/alpha-data/textures/gui/title/edition.png", start: 5681963, end: 5682160 },
            { filename: "/data/alpha-data/textures/gui/title/minecraft.png", start: 5682160, end: 5700244 },
            { filename: "/data/alpha-data/textures/gui/widgets.png", start: 5700244, end: 5723477 },
            { filename: "/data/alpha-data/textures/item/apple.png", start: 5723477, end: 5723658 },
            { filename: "/data/alpha-data/textures/item/baked_potato.png", start: 5723658, end: 5724067 },
            { filename: "/data/alpha-data/textures/item/beef.png", start: 5724067, end: 5724323 },
            { filename: "/data/alpha-data/textures/item/beef_cooked.png", start: 5724323, end: 5724677 },
            { filename: "/data/alpha-data/textures/item/beef_raw.png", start: 5724677, end: 5724933 },
            { filename: "/data/alpha-data/textures/item/black_dye.png", start: 5724933, end: 5725111 },
            { filename: "/data/alpha-data/textures/item/blue_dye.png", start: 5725111, end: 5725337 },
            { filename: "/data/alpha-data/textures/item/bow_pulling_0.png", start: 5725337, end: 5725549 },
            { filename: "/data/alpha-data/textures/item/bow_pulling_1.png", start: 5725549, end: 5725766 },
            { filename: "/data/alpha-data/textures/item/bow_pulling_2.png", start: 5725766, end: 5725969 },
            { filename: "/data/alpha-data/textures/item/bow_standby.png", start: 5725969, end: 5726132 },
            { filename: "/data/alpha-data/textures/item/bread.png", start: 5726132, end: 5726365 },
            { filename: "/data/alpha-data/textures/item/brewing_stand.png", start: 5726365, end: 5726656 },
            { filename: "/data/alpha-data/textures/item/brown_dye.png", start: 5726656, end: 5726894 },
            { filename: "/data/alpha-data/textures/item/carrot.png", start: 5726894, end: 5727322 },
            { filename: "/data/alpha-data/textures/item/chainmail_boots.png", start: 5727322, end: 5727485 },
            { filename: "/data/alpha-data/textures/item/chainmail_chestplate.png", start: 5727485, end: 5727678 },
            { filename: "/data/alpha-data/textures/item/chainmail_helmet.png", start: 5727678, end: 5727847 },
            { filename: "/data/alpha-data/textures/item/chainmail_leggings.png", start: 5727847, end: 5728013 },
            { filename: "/data/alpha-data/textures/item/charcoal.png", start: 5728013, end: 5728280 },
            { filename: "/data/alpha-data/textures/item/chicken.png", start: 5728280, end: 5728582 },
            { filename: "/data/alpha-data/textures/item/chicken_cooked.png", start: 5728582, end: 5728861 },
            { filename: "/data/alpha-data/textures/item/chicken_raw.png", start: 5728861, end: 5729163 },
            { filename: "/data/alpha-data/textures/item/coal.png", start: 5729163, end: 5729430 },
            { filename: "/data/alpha-data/textures/item/cocoa_beans.png", start: 5729430, end: 5729630 },
            { filename: "/data/alpha-data/textures/item/cod.png", start: 5729630, end: 5729841 },
            { filename: "/data/alpha-data/textures/item/cod_bucket.png", start: 5729841, end: 5730150 },
            { filename: "/data/alpha-data/textures/item/cooked_beef.png", start: 5730150, end: 5730504 },
            { filename: "/data/alpha-data/textures/item/cooked_chicken.png", start: 5730504, end: 5730783 },
            { filename: "/data/alpha-data/textures/item/cooked_cod.png", start: 5730783, end: 5730993 },
            { filename: "/data/alpha-data/textures/item/cooked_porkchop.png", start: 5730993, end: 5731551 },
            { filename: "/data/alpha-data/textures/item/cooked_salmon.png", start: 5731551, end: 5731852 },
            { filename: "/data/alpha-data/textures/item/cookie.png", start: 5731852, end: 5732077 },
            { filename: "/data/alpha-data/textures/item/diamond.png", start: 5732077, end: 5732287 },
            { filename: "/data/alpha-data/textures/item/diamond_axe.png", start: 5732287, end: 5732458 },
            { filename: "/data/alpha-data/textures/item/diamond_boots.png", start: 5732458, end: 5732612 },
            { filename: "/data/alpha-data/textures/item/diamond_chestplate.png", start: 5732612, end: 5732787 },
            { filename: "/data/alpha-data/textures/item/diamond_helmet.png", start: 5732787, end: 5732927 },
            { filename: "/data/alpha-data/textures/item/diamond_hoe.png", start: 5732927, end: 5733078 },
            { filename: "/data/alpha-data/textures/item/diamond_horse_armor.png", start: 5733078, end: 5733539 },
            { filename: "/data/alpha-data/textures/item/diamond_leggings.png", start: 5733539, end: 5733675 },
            { filename: "/data/alpha-data/textures/item/diamond_pickaxe.png", start: 5733675, end: 5733856 },
            { filename: "/data/alpha-data/textures/item/diamond_shovel.png", start: 5733856, end: 5734010 },
            { filename: "/data/alpha-data/textures/item/diamond_sword.png", start: 5734010, end: 5734192 },
            { filename: "/data/alpha-data/textures/item/dye_powder_brown.png", start: 5734192, end: 5734392 },
            { filename: "/data/alpha-data/textures/item/empty_armor_slot_boots.png", start: 5734392, end: 5734521 },
            {
                filename: "/data/alpha-data/textures/item/empty_armor_slot_chestplate.png",
                start: 5734521,
                end: 5734648,
            },
            { filename: "/data/alpha-data/textures/item/empty_armor_slot_helmet.png", start: 5734648, end: 5734773 },
            { filename: "/data/alpha-data/textures/item/empty_armor_slot_leggings.png", start: 5734773, end: 5734887 },
            { filename: "/data/alpha-data/textures/item/filled_map.png", start: 5734887, end: 5735077 },
            { filename: "/data/alpha-data/textures/item/fire_charge.png", start: 5735077, end: 5735316 },
            { filename: "/data/alpha-data/textures/item/flint.png", start: 5735316, end: 5735482 },
            { filename: "/data/alpha-data/textures/item/glass_bottle.png", start: 5735482, end: 5735648 },
            { filename: "/data/alpha-data/textures/item/glowstone_dust.png", start: 5735648, end: 5735823 },
            { filename: "/data/alpha-data/textures/item/gold_axe.png", start: 5735823, end: 5735994 },
            { filename: "/data/alpha-data/textures/item/gold_boots.png", start: 5735994, end: 5736148 },
            { filename: "/data/alpha-data/textures/item/gold_chestplate.png", start: 5736148, end: 5736323 },
            { filename: "/data/alpha-data/textures/item/gold_helmet.png", start: 5736323, end: 5736464 },
            { filename: "/data/alpha-data/textures/item/gold_hoe.png", start: 5736464, end: 5736615 },
            { filename: "/data/alpha-data/textures/item/gold_ingot.png", start: 5736615, end: 5736813 },
            { filename: "/data/alpha-data/textures/item/gold_leggings.png", start: 5736813, end: 5736949 },
            { filename: "/data/alpha-data/textures/item/gold_nugget.png", start: 5736949, end: 5737092 },
            { filename: "/data/alpha-data/textures/item/gold_pickaxe.png", start: 5737092, end: 5737273 },
            { filename: "/data/alpha-data/textures/item/gold_shovel.png", start: 5737273, end: 5737427 },
            { filename: "/data/alpha-data/textures/item/gold_sword.png", start: 5737427, end: 5737609 },
            { filename: "/data/alpha-data/textures/item/golden_apple.png", start: 5737609, end: 5737779 },
            { filename: "/data/alpha-data/textures/item/golden_carrot.png", start: 5737779, end: 5738154 },
            { filename: "/data/alpha-data/textures/item/golden_chestplate.png", start: 5738154, end: 5738329 },
            { filename: "/data/alpha-data/textures/item/golden_helmet.png", start: 5738329, end: 5738470 },
            { filename: "/data/alpha-data/textures/item/golden_leggings.png", start: 5738470, end: 5738606 },
            { filename: "/data/alpha-data/textures/item/iron_axe.png", start: 5738606, end: 5738774 },
            { filename: "/data/alpha-data/textures/item/iron_boots.png", start: 5738774, end: 5738928 },
            { filename: "/data/alpha-data/textures/item/iron_chestplate.png", start: 5738928, end: 5739100 },
            { filename: "/data/alpha-data/textures/item/iron_door.png", start: 5739100, end: 5739220 },
            { filename: "/data/alpha-data/textures/item/iron_helmet.png", start: 5739220, end: 5739361 },
            { filename: "/data/alpha-data/textures/item/iron_hoe.png", start: 5739361, end: 5739509 },
            { filename: "/data/alpha-data/textures/item/iron_horse_armor.png", start: 5739509, end: 5739913 },
            { filename: "/data/alpha-data/textures/item/iron_ingot.png", start: 5739913, end: 5740104 },
            { filename: "/data/alpha-data/textures/item/iron_leggings.png", start: 5740104, end: 5740240 },
            { filename: "/data/alpha-data/textures/item/iron_pickaxe.png", start: 5740240, end: 5740418 },
            { filename: "/data/alpha-data/textures/item/iron_shovel.png", start: 5740418, end: 5740568 },
            { filename: "/data/alpha-data/textures/item/iron_sword.png", start: 5740568, end: 5740747 },
            { filename: "/data/alpha-data/textures/item/leather_boots.png", start: 5740747, end: 5740886 },
            { filename: "/data/alpha-data/textures/item/leather_boots_overlay.png", start: 5740886, end: 5740961 },
            { filename: "/data/alpha-data/textures/item/leather_chestplate.png", start: 5740961, end: 5741127 },
            { filename: "/data/alpha-data/textures/item/leather_chestplate_overlay.png", start: 5741127, end: 5741202 },
            { filename: "/data/alpha-data/textures/item/leather_helmet.png", start: 5741202, end: 5741343 },
            { filename: "/data/alpha-data/textures/item/leather_helmet_overlay.png", start: 5741343, end: 5741418 },
            { filename: "/data/alpha-data/textures/item/leather_leggings.png", start: 5741418, end: 5741550 },
            { filename: "/data/alpha-data/textures/item/leather_leggings_overlay.png", start: 5741550, end: 5741625 },
            { filename: "/data/alpha-data/textures/item/map.png", start: 5741625, end: 5741851 },
            { filename: "/data/alpha-data/textures/item/melon_slice.png", start: 5741851, end: 5742170 },
            { filename: "/data/alpha-data/textures/item/netherite_boots.png", start: 5742170, end: 5742463 },
            { filename: "/data/alpha-data/textures/item/netherite_chestplate.png", start: 5742463, end: 5742811 },
            { filename: "/data/alpha-data/textures/item/netherite_helmet.png", start: 5742811, end: 5743103 },
            { filename: "/data/alpha-data/textures/item/netherite_leggings.png", start: 5743103, end: 5743279 },
            { filename: "/data/alpha-data/textures/item/oak_boat.png", start: 5743279, end: 5743483 },
            { filename: "/data/alpha-data/textures/item/painting.png", start: 5743483, end: 5743625 },
            { filename: "/data/alpha-data/textures/item/paper.png", start: 5743625, end: 5743781 },
            { filename: "/data/alpha-data/textures/item/poisonous_potato.png", start: 5743781, end: 5744187 },
            { filename: "/data/alpha-data/textures/item/porkchop.png", start: 5744187, end: 5744399 },
            { filename: "/data/alpha-data/textures/item/porkchop_cooked.png", start: 5744399, end: 5744753 },
            { filename: "/data/alpha-data/textures/item/porkchop_raw.png", start: 5744753, end: 5744965 },
            { filename: "/data/alpha-data/textures/item/potato.png", start: 5744965, end: 5745399 },
            { filename: "/data/alpha-data/textures/item/potion.png", start: 5745399, end: 5745565 },
            { filename: "/data/alpha-data/textures/item/potion_overlay.png", start: 5745565, end: 5745698 },
            { filename: "/data/alpha-data/textures/item/pufferfish.png", start: 5745698, end: 5746212 },
            { filename: "/data/alpha-data/textures/item/pufferfish_bucket.png", start: 5746212, end: 5746584 },
            { filename: "/data/alpha-data/textures/item/pumpkin_pie.png", start: 5746584, end: 5747002 },
            { filename: "/data/alpha-data/textures/item/quartz.png", start: 5747002, end: 5747953 },
            { filename: "/data/alpha-data/textures/item/redstone.png", start: 5747953, end: 5748119 },
            { filename: "/data/alpha-data/textures/item/saddle.png", start: 5748119, end: 5748305 },
            { filename: "/data/alpha-data/textures/item/salmon.png", start: 5748305, end: 5748610 },
            { filename: "/data/alpha-data/textures/item/salmon_bucket.png", start: 5748610, end: 5748941 },
            { filename: "/data/alpha-data/textures/item/skull_creeper.png", start: 5748941, end: 5749285 },
            { filename: "/data/alpha-data/textures/item/skull_skeleton.png", start: 5749285, end: 5749543 },
            { filename: "/data/alpha-data/textures/item/skull_steve.png", start: 5749543, end: 5749860 },
            { filename: "/data/alpha-data/textures/item/skull_wither.png", start: 5749860, end: 5750138 },
            { filename: "/data/alpha-data/textures/item/skull_zombie.png", start: 5750138, end: 5750457 },
            { filename: "/data/alpha-data/textures/item/splash_potion.png", start: 5750457, end: 5750774 },
            { filename: "/data/alpha-data/textures/item/totem_of_undying.png", start: 5750774, end: 5751061 },
            { filename: "/data/alpha-data/textures/item/tropical_fish_bucket.png", start: 5751061, end: 5751376 },
            { filename: "/data/alpha-data/textures/item/white_dye.png", start: 5751376, end: 5751613 },
            { filename: "/data/alpha-data/textures/misc/pumpkinblur.png", start: 5751613, end: 5751956 },
            { filename: "/data/alpha-data/textures/models/armor/chainmail_layer_1.png", start: 5751956, end: 5752920 },
            { filename: "/data/alpha-data/textures/models/armor/chainmail_layer_2.png", start: 5752920, end: 5753443 },
            { filename: "/data/alpha-data/textures/models/armor/diamond_layer_1.png", start: 5753443, end: 5754661 },
            { filename: "/data/alpha-data/textures/models/armor/diamond_layer_2.png", start: 5754661, end: 5755385 },
            { filename: "/data/alpha-data/textures/models/armor/gold_layer_1.png", start: 5755385, end: 5756583 },
            { filename: "/data/alpha-data/textures/models/armor/gold_layer_2.png", start: 5756583, end: 5757291 },
            { filename: "/data/alpha-data/textures/models/armor/iron_layer_1.png", start: 5757291, end: 5758424 },
            { filename: "/data/alpha-data/textures/models/armor/iron_layer_2.png", start: 5758424, end: 5759110 },
            { filename: "/data/alpha-data/textures/models/armor/leather_layer_1.png", start: 5759110, end: 5760249 },
            { filename: "/data/alpha-data/textures/models/armor/leather_layer_2.png", start: 5760249, end: 5760959 },
            { filename: "/data/alpha-data/textures/models/armor/netherite_layer_1.png", start: 5760959, end: 5762158 },
            { filename: "/data/alpha-data/textures/models/armor/netherite_layer_2.png", start: 5762158, end: 5762722 },
            {
                filename: "/data/alpha-data/textures/models/armor/netherite_piglin_helmet.png",
                start: 5762722,
                end: 5763255,
            },
            { filename: "/data/app/ios/bg128.png", start: 5763255, end: 5764971 },
            { filename: "/data/app/ios/bg64.png", start: 5764971, end: 5765716 },
            { filename: "/data/app/ios/dialog/cancel_0.png", start: 5765716, end: 5767600 },
            { filename: "/data/app/ios/dialog/cancel_0_1.png", start: 5767600, end: 5768237 },
            { filename: "/data/app/ios/dialog/cancel_0_3.png", start: 5768237, end: 5769161 },
            { filename: "/data/app/ios/dialog/cancel_1.png", start: 5769161, end: 5771104 },
            { filename: "/data/app/ios/dialog/cancel_1_1.png", start: 5771104, end: 5771777 },
            { filename: "/data/app/ios/dialog/cancel_1_3.png", start: 5771777, end: 5772749 },
            { filename: "/data/app/ios/dialog/create_0.png", start: 5772749, end: 5774683 },
            { filename: "/data/app/ios/dialog/create_0_1.png", start: 5774683, end: 5775335 },
            { filename: "/data/app/ios/dialog/create_0_3.png", start: 5775335, end: 5776275 },
            { filename: "/data/app/ios/dialog/create_1.png", start: 5776275, end: 5778271 },
            { filename: "/data/app/ios/dialog/create_1_1.png", start: 5778271, end: 5778972 },
            { filename: "/data/app/ios/dialog/create_1_3.png", start: 5778972, end: 5779984 },
            { filename: "/data/app/ios/dialog/ipad/cancel_0_4.png", start: 5779984, end: 5781007 },
            { filename: "/data/app/ios/dialog/ipad/cancel_1_4.png", start: 5781007, end: 5782062 },
            { filename: "/data/app/ios/dialog/ipad/create_0_4.png", start: 5782062, end: 5783147 },
            { filename: "/data/app/ios/dialog/ipad/create_1_4.png", start: 5783147, end: 5784277 },
            { filename: "/data/app/ios/dialog/ipad/creative_0_4.png", start: 5784277, end: 5785447 },
            { filename: "/data/app/ios/dialog/ipad/creative_1_4.png", start: 5785447, end: 5788124 },
            { filename: "/data/app/ios/dialog/ipad/creative_3_4.png", start: 5788124, end: 5790713 },
            { filename: "/data/app/ios/dialog/ipad/survival_0_4.png", start: 5790713, end: 5791845 },
            { filename: "/data/app/ios/dialog/ipad/survival_1_4.png", start: 5791845, end: 5794434 },
            { filename: "/data/app/ios/dialog/ipad/survival_3_4.png", start: 5794434, end: 5796935 },
            { filename: "/data/app/ios/dialog/ipad/worldname_ipad_4.png", start: 5796935, end: 5797866 },
            { filename: "/data/app/ios/dialog/save_0.png", start: 5797866, end: 5799687 },
            { filename: "/data/app/ios/dialog/save_0_3.png", start: 5799687, end: 5801022 },
            { filename: "/data/app/ios/dialog/save_1.png", start: 5801022, end: 5802903 },
            { filename: "/data/app/ios/dialog/save_1_3.png", start: 5802903, end: 5804292 },
            { filename: "/data/app/ios/dialog/worldname_ipad.png", start: 5804292, end: 5804831 },
            { filename: "/data/app/ios/dialog/worldname_ipad_3.png", start: 5804831, end: 5806477 },
            { filename: "/data/app/ios/dialog/worldname_iphone.png", start: 5806477, end: 5806998 },
            { filename: "/data/app/ios/dialog/worldname_iphone_3.png", start: 5806998, end: 5808534 },
            { filename: "/data/app/ios/dialog2/cancel_0_1.png", start: 5808534, end: 5809146 },
            { filename: "/data/app/ios/dialog2/cancel_0_3.png", start: 5809146, end: 5812425 },
            { filename: "/data/app/ios/dialog2/cancel_1_1.png", start: 5812425, end: 5813057 },
            { filename: "/data/app/ios/dialog2/cancel_1_3.png", start: 5813057, end: 5816393 },
            { filename: "/data/app/ios/dialog2/create_0_1.png", start: 5816393, end: 5817023 },
            { filename: "/data/app/ios/dialog2/create_0_3.png", start: 5817023, end: 5820328 },
            { filename: "/data/app/ios/dialog2/create_1_1.png", start: 5820328, end: 5820977 },
            { filename: "/data/app/ios/dialog2/create_1_3.png", start: 5820977, end: 5824333 },
            { filename: "/data/app/ios/dialog2/creative_0_3.png", start: 5824333, end: 5827715 },
            { filename: "/data/app/ios/dialog2/creative_1_3.png", start: 5827715, end: 5831141 },
            { filename: "/data/app/ios/dialog2/survival_0_3.png", start: 5831141, end: 5834499 },
            { filename: "/data/app/ios/dialog2/survival_1_3.png", start: 5834499, end: 5837908 },
            { filename: "/data/app/ios/dialog2/worldname.png", start: 5837908, end: 5838497 },
            { filename: "/data/app/ios/dialog2/worldname_3.png", start: 5838497, end: 5840340 },
            { filename: "/data/app/ios/dialog2/worldname_ipad.png", start: 5840340, end: 5840879 },
            { filename: "/data/app/ios/dialog2/worldname_ipad_3.png", start: 5840879, end: 5842525 },
            { filename: "/data/app/ios/dialog2/worldname_iphone.png", start: 5842525, end: 5845591 },
            { filename: "/data/app/ios/dialog2/worldname_iphone5_3.png", start: 5845591, end: 5848814 },
            { filename: "/data/app/ios/dialog2/worldname_iphone_3.png", start: 5848814, end: 5852002 },
            { filename: "/data/app/ios/icons/Icon-72.png", start: 5852002, end: 5864457 },
            { filename: "/data/app/ios/icons/Icon-72_lite.png", start: 5864457, end: 5877677 },
            { filename: "/data/app/ios/icons/Icon-Small-50.png", start: 5877677, end: 5886066 },
            { filename: "/data/app/ios/icons/Icon-Small-50_lite.png", start: 5886066, end: 5894772 },
            { filename: "/data/app/ios/icons/Icon-Small.png", start: 5894772, end: 5899774 },
            { filename: "/data/app/ios/icons/Icon-Small@2x.png", start: 5899774, end: 5909526 },
            { filename: "/data/app/ios/icons/Icon-Small@2x_lite.png", start: 5909526, end: 5919756 },
            { filename: "/data/app/ios/icons/Icon-Small_lite.png", start: 5919756, end: 5924833 },
            { filename: "/data/app/ios/icons/Icon.png", start: 5924833, end: 5934414 },
            { filename: "/data/app/ios/icons/Icon@2x.png", start: 5934414, end: 5955120 },
            { filename: "/data/app/ios/icons/Icon@2x_lite.png", start: 5955120, end: 5977771 },
            { filename: "/data/app/ios/icons/Icon_lite.png", start: 5977771, end: 5987809 },
            { filename: "/data/app/ios/icons/mcpe_ios_icon.png", start: 5987809, end: 6065560 },
            { filename: "/data/app/ios/icons/mcpe_lite_ios_icon.png", start: 6065560, end: 6158520 },
            { filename: "/data/app/launch/Default-Landscape~ipad.png", start: 6158520, end: 6226277 },
            { filename: "/data/app/launch/Default.png", start: 6226277, end: 6246549 },
            { filename: "/data/app/launch/Default@2x.png", start: 6246549, end: 6315121 },
            { filename: "/data/fonts/minecraft.ttf", start: 6315121, end: 6332797 },
            { filename: "/data/images/armor/chain_1.png", start: 6332797, end: 6333761 },
            { filename: "/data/images/armor/chain_2.png", start: 6333761, end: 6334284 },
            { filename: "/data/images/armor/cloth_1.png", start: 6334284, end: 6335423 },
            { filename: "/data/images/armor/cloth_2.png", start: 6335423, end: 6336133 },
            { filename: "/data/images/armor/diamond_1.png", start: 6336133, end: 6337351 },
            { filename: "/data/images/armor/diamond_2.png", start: 6337351, end: 6338075 },
            { filename: "/data/images/armor/gold_1.png", start: 6338075, end: 6339273 },
            { filename: "/data/images/armor/gold_2.png", start: 6339273, end: 6339981 },
            { filename: "/data/images/armor/iron_1.png", start: 6339981, end: 6341114 },
            { filename: "/data/images/armor/iron_2.png", start: 6341114, end: 6341800 },
            { filename: "/data/images/art/kz.png", start: 6341800, end: 6427387 },
            { filename: "/data/images/console_entity_ports/clock.png", start: 6427387, end: 6430604 },
            { filename: "/data/images/console_entity_ports/compass.png", start: 6430604, end: 6431809 },
            { filename: "/data/images/console_entity_ports/console_1_2_2_items.png", start: 6431809, end: 6461539 },
            { filename: "/data/images/console_entity_ports/console_1_2_2_terrain.png", start: 6461539, end: 6547808 },
            { filename: "/data/images/console_entity_ports/detector_rail_on.png", start: 6547808, end: 6548585 },
            { filename: "/data/images/environment/beautiful_clouds.png", start: 6548585, end: 6562296 },
            { filename: "/data/images/environment/classic_console_lava.png", start: 6562296, end: 6572716 },
            { filename: "/data/images/environment/classic_console_lava.txt", start: 6572716, end: 6572887 },
            { filename: "/data/images/environment/classic_console_lava_flow.png", start: 6572887, end: 6582818 },
            { filename: "/data/images/environment/classic_console_lava_flow.txt", start: 6582818, end: 6582888 },
            { filename: "/data/images/environment/classic_console_terrain.png", start: 6582888, end: 6669157 },
            { filename: "/data/images/environment/classic_console_water.png", start: 6669157, end: 6683724 },
            { filename: "/data/images/environment/classic_console_water.txt", start: 6683724, end: 6683874 },
            { filename: "/data/images/environment/classic_console_water_flow.png", start: 6683874, end: 6694072 },
            { filename: "/data/images/environment/classic_console_water_flow.txt", start: 6694072, end: 6694073 },
            { filename: "/data/images/environment/clouds.png", start: 6694073, end: 6707785 },
            { filename: "/data/images/environment/early_alpha_clouds.png", start: 6707785, end: 6721496 },
            { filename: "/data/images/environment/early_alpha_rain.png", start: 6721496, end: 6724049 },
            { filename: "/data/images/environment/early_alpha_snow.png", start: 6724049, end: 6724867 },
            { filename: "/data/images/environment/early_alpha_terrain.png", start: 6724867, end: 6754284 },
            { filename: "/data/images/environment/rain.png", start: 6754284, end: 6756824 },
            { filename: "/data/images/environment/snow.png", start: 6756824, end: 6757642 },
            { filename: "/data/images/fire_0.png", start: 6757642, end: 6774218 },
            { filename: "/data/images/fire_1.png", start: 6774218, end: 6790941 },
            { filename: "/data/images/font/default8.png", start: 6790941, end: 6793092 },
            { filename: "/data/images/gui/abyss_world.png", start: 6793092, end: 6814895 },
            { filename: "/data/images/gui/background.png", start: 6814895, end: 6815263 },
            { filename: "/data/images/gui/badge/minecon140.png", start: 6815263, end: 6818367 },
            { filename: "/data/images/gui/bg32.png", start: 6818367, end: 6818875 },
            { filename: "/data/images/gui/cursor.png", start: 6818875, end: 6819156 },
            { filename: "/data/images/gui/default_world.png", start: 6819156, end: 6844394 },
            { filename: "/data/images/gui/early_alpha_items.png", start: 6844394, end: 6853928 },
            { filename: "/data/images/gui/gui-chat.png", start: 6853928, end: 6891821 },
            { filename: "/data/images/gui/gui.png", start: 6891821, end: 6915373 },
            { filename: "/data/images/gui/gui2.png", start: 6915373, end: 6929257 },
            { filename: "/data/images/gui/gui_blocks.png", start: 6929257, end: 7107261 },
            { filename: "/data/images/gui/icons.png", start: 7107261, end: 7109701 },
            { filename: "/data/images/gui/itemframe.png", start: 7109701, end: 7114941 },
            { filename: "/data/images/gui/items.png", start: 7114941, end: 7141395 },
            { filename: "/data/images/gui/logo/raknet_high_72.png", start: 7141395, end: 7162784 },
            { filename: "/data/images/gui/logo/raknet_low_18.png", start: 7162784, end: 7164627 },
            { filename: "/data/images/gui/pi_title.png", start: 7164627, end: 7171398 },
            { filename: "/data/images/gui/spritesheet.png", start: 7171398, end: 7183e3 },
            { filename: "/data/images/gui/tileset_coordinates.html", start: 7183e3, end: 7195550 },
            { filename: "/data/images/gui/title.png", start: 7195550, end: 7201355 },
            { filename: "/data/images/gui/touchgui.png", start: 7201355, end: 7221064 },
            { filename: "/data/images/item/arrows.png", start: 7221064, end: 7221386 },
            { filename: "/data/images/item/boat.png", start: 7221386, end: 7223775 },
            { filename: "/data/images/item/camera.png", start: 7223775, end: 7224457 },
            { filename: "/data/images/item/cape.png", start: 7224457, end: 7228584 },
            { filename: "/data/images/item/cart.png", start: 7228584, end: 7231529 },
            { filename: "/data/images/item/chest.png", start: 7231529, end: 7232868 },
            { filename: "/data/images/item/debug-cape.png", start: 7232868, end: 7233845 },
            { filename: "/data/images/item/sign.png", start: 7233845, end: 7235105 },
            { filename: "/data/images/mob/char.png", start: 7235105, end: 7236465 },
            { filename: "/data/images/mob/chicken.png", start: 7236465, end: 7236957 },
            { filename: "/data/images/mob/cow.png", start: 7236957, end: 7238335 },
            { filename: "/data/images/mob/creeper.png", start: 7238335, end: 7241335 },
            { filename: "/data/images/mob/herobrine.png", start: 7241335, end: 7243527 },
            { filename: "/data/images/mob/pig.png", start: 7243527, end: 7246832 },
            { filename: "/data/images/mob/pigzombie.png", start: 7246832, end: 7249865 },
            { filename: "/data/images/mob/sheep.png", start: 7249865, end: 7252307 },
            { filename: "/data/images/mob/sheep_fur.png", start: 7252307, end: 7253958 },
            { filename: "/data/images/mob/skeleton.png", start: 7253958, end: 7254852 },
            { filename: "/data/images/mob/spider.png", start: 7254852, end: 7257406 },
            { filename: "/data/images/mob/zombie.png", start: 7257406, end: 7258721 },
            { filename: "/data/images/particles.png", start: 7258721, end: 7260634 },
            { filename: "/data/images/terrain.png", start: 7260634, end: 7331724 },
            { filename: "/data/images/terrain.pvr", start: 7331724, end: 7364544 },
            { filename: "/data/images/terrain.pvr4", start: 7364544, end: 7397364 },
            { filename: "/data/images/terrain.pvrtc", start: 7397364, end: 7430184 },
            { filename: "/data/images/terrain/early_alpha_moon.png", start: 7430184, end: 7431094 },
            { filename: "/data/images/terrain/early_alpha_sun.png", start: 7431094, end: 7431893 },
            { filename: "/data/images/terrain/moon_phases.png", start: 7431893, end: 7433462 },
            { filename: "/data/images/terrain/sun.png", start: 7433462, end: 7434175 },
            { filename: "/data/lang/en_US.lang", start: 7434175, end: 7473414 },
            { filename: "/data/redstone-console-assets/README.md", start: 7473414, end: 7476402 },
            { filename: "/data/redstone-console-assets/items/redstone_dust.png", start: 7476402, end: 7477128 },
            { filename: "/data/redstone-console-assets/items/repeater.png", start: 7477128, end: 7477996 },
            { filename: "/data/redstone-console-assets/source/items.png", start: 7477996, end: 7599586 },
            { filename: "/data/redstone-console-assets/source/terrain.png", start: 7599586, end: 7721822 },
            { filename: "/data/redstone-console-assets/tiles/dispenser_front.png", start: 7721822, end: 7722366 },
            { filename: "/data/redstone-console-assets/tiles/dispenser_side.png", start: 7722366, end: 7722980 },
            { filename: "/data/redstone-console-assets/tiles/dispenser_top.png", start: 7722980, end: 7723580 },
            { filename: "/data/redstone-console-assets/tiles/note_block.png", start: 7723580, end: 7724026 },
            { filename: "/data/redstone-console-assets/tiles/ore_redstone.png", start: 7724026, end: 7724348 },
            { filename: "/data/redstone-console-assets/tiles/piston_bottom.png", start: 7724348, end: 7724948 },
            { filename: "/data/redstone-console-assets/tiles/piston_inside.png", start: 7724948, end: 7725506 },
            { filename: "/data/redstone-console-assets/tiles/piston_side.png", start: 7725506, end: 7726160 },
            { filename: "/data/redstone-console-assets/tiles/piston_top.png", start: 7726160, end: 7726833 },
            { filename: "/data/redstone-console-assets/tiles/piston_top_sticky.png", start: 7726833, end: 7727272 },
            { filename: "/data/redstone-console-assets/tiles/redstone_dust_cross.png", start: 7727272, end: 7728051 },
            { filename: "/data/redstone-console-assets/tiles/redstone_dust_line.png", start: 7728051, end: 7728994 },
            { filename: "/data/redstone-console-assets/tiles/redstone_torch_off.png", start: 7728994, end: 7730003 },
            { filename: "/data/redstone-console-assets/tiles/redstone_torch_on.png", start: 7730003, end: 7730949 },
            { filename: "/data/redstone-console-assets/tiles/repeater_off.png", start: 7730949, end: 7731373 },
            { filename: "/data/redstone-console-assets/tiles/repeater_on.png", start: 7731373, end: 7731795 },
            { filename: "/data/sound/aac/damage/fallbig1.m4a", start: 7731795, end: 7738712 },
            { filename: "/data/sound/aac/damage/fallbig2.m4a", start: 7738712, end: 7744528 },
            { filename: "/data/sound/aac/damage/fallsmall.m4a", start: 7744528, end: 7749347 },
            { filename: "/data/sound/aac/mob/chicken1.m4a", start: 7749347, end: 7755362 },
            { filename: "/data/sound/aac/mob/chicken2.m4a", start: 7755362, end: 7762756 },
            { filename: "/data/sound/aac/mob/chicken3.m4a", start: 7762756, end: 7767929 },
            { filename: "/data/sound/aac/mob/chickenhurt1.m4a", start: 7767929, end: 7773748 },
            { filename: "/data/sound/aac/mob/chickenhurt2.m4a", start: 7773748, end: 7778199 },
            { filename: "/data/sound/aac/mob/chickenplop.m4a", start: 7778199, end: 7780954 },
            { filename: "/data/sound/aac/mob/cow1.m4a", start: 7780954, end: 7793228 },
            { filename: "/data/sound/aac/mob/cow2.m4a", start: 7793228, end: 7805439 },
            { filename: "/data/sound/aac/mob/cow3.m4a", start: 7805439, end: 7822483 },
            { filename: "/data/sound/aac/mob/cow4.m4a", start: 7822483, end: 7835767 },
            { filename: "/data/sound/aac/mob/cowhurt1.m4a", start: 7835767, end: 7840955 },
            { filename: "/data/sound/aac/mob/cowhurt2.m4a", start: 7840955, end: 7845934 },
            { filename: "/data/sound/aac/mob/cowhurt3.m4a", start: 7845934, end: 7851552 },
            { filename: "/data/sound/aac/mob/creeper1.m4a", start: 7851552, end: 7855402 },
            { filename: "/data/sound/aac/mob/creeper2.m4a", start: 7855402, end: 7859291 },
            { filename: "/data/sound/aac/mob/creeper3.m4a", start: 7859291, end: 7863182 },
            { filename: "/data/sound/aac/mob/creeper4.m4a", start: 7863182, end: 7867149 },
            { filename: "/data/sound/aac/mob/creeperdeath.m4a", start: 7867149, end: 7874260 },
            { filename: "/data/sound/aac/mob/pig1.m4a", start: 7874260, end: 7878531 },
            { filename: "/data/sound/aac/mob/pig2.m4a", start: 7878531, end: 7883487 },
            { filename: "/data/sound/aac/mob/pig3.m4a", start: 7883487, end: 7887458 },
            { filename: "/data/sound/aac/mob/pigdeath.m4a", start: 7887458, end: 7893577 },
            { filename: "/data/sound/aac/mob/sheep1.m4a", start: 7893577, end: 7902852 },
            { filename: "/data/sound/aac/mob/sheep2.m4a", start: 7902852, end: 7911297 },
            { filename: "/data/sound/aac/mob/sheep3.m4a", start: 7911297, end: 7919477 },
            { filename: "/data/sound/aac/mob/skeleton1.m4a", start: 7919477, end: 7925105 },
            { filename: "/data/sound/aac/mob/skeleton2.m4a", start: 7925105, end: 7929797 },
            { filename: "/data/sound/aac/mob/skeleton3.m4a", start: 7929797, end: 7934934 },
            { filename: "/data/sound/aac/mob/skeletonhurt1.m4a", start: 7934934, end: 7939279 },
            { filename: "/data/sound/aac/mob/skeletonhurt2.m4a", start: 7939279, end: 7943918 },
            { filename: "/data/sound/aac/mob/skeletonhurt3.m4a", start: 7943918, end: 7948494 },
            { filename: "/data/sound/aac/mob/skeletonhurt4.m4a", start: 7948494, end: 7953179 },
            { filename: "/data/sound/aac/mob/spider1.m4a", start: 7953179, end: 7959288 },
            { filename: "/data/sound/aac/mob/spider2.m4a", start: 7959288, end: 7963846 },
            { filename: "/data/sound/aac/mob/spider3.m4a", start: 7963846, end: 7968848 },
            { filename: "/data/sound/aac/mob/spider4.m4a", start: 7968848, end: 7973e3 },
            { filename: "/data/sound/aac/mob/spiderdeath.m4a", start: 7973e3, end: 7980638 },
            { filename: "/data/sound/aac/mob/zombie1.m4a", start: 7980638, end: 7994122 },
            { filename: "/data/sound/aac/mob/zombie2.m4a", start: 7994122, end: 8006588 },
            { filename: "/data/sound/aac/mob/zombie3.m4a", start: 8006588, end: 8024203 },
            { filename: "/data/sound/aac/mob/zombiedeath.m4a", start: 8024203, end: 8031482 },
            { filename: "/data/sound/aac/mob/zombiehurt1.m4a", start: 8031482, end: 8039861 },
            { filename: "/data/sound/aac/mob/zombiehurt2.m4a", start: 8039861, end: 8048176 },
            { filename: "/data/sound/aac/mob/zpig1.m4a", start: 8048176, end: 8055762 },
            { filename: "/data/sound/aac/mob/zpig2.m4a", start: 8055762, end: 8064713 },
            { filename: "/data/sound/aac/mob/zpig3.m4a", start: 8064713, end: 8068686 },
            { filename: "/data/sound/aac/mob/zpig4.m4a", start: 8068686, end: 8073894 },
            { filename: "/data/sound/aac/mob/zpigangry1.m4a", start: 8073894, end: 8081202 },
            { filename: "/data/sound/aac/mob/zpigangry2.m4a", start: 8081202, end: 8085120 },
            { filename: "/data/sound/aac/mob/zpigangry3.m4a", start: 8085120, end: 8093097 },
            { filename: "/data/sound/aac/mob/zpigangry4.m4a", start: 8093097, end: 8102137 },
            { filename: "/data/sound/aac/mob/zpigdeath.m4a", start: 8102137, end: 8111691 },
            { filename: "/data/sound/aac/mob/zpighurt1.m4a", start: 8111691, end: 8116324 },
            { filename: "/data/sound/aac/mob/zpighurt2.m4a", start: 8116324, end: 8120614 },
            { filename: "/data/sound/aac/random/bow.m4a", start: 8120614, end: 8124616 },
            { filename: "/data/sound/aac/random/bowhit1.m4a", start: 8124616, end: 8131969 },
            { filename: "/data/sound/aac/random/bowhit2.m4a", start: 8131969, end: 8138700 },
            { filename: "/data/sound/aac/random/bowhit3.m4a", start: 8138700, end: 8146990 },
            { filename: "/data/sound/aac/random/bowhit4.m4a", start: 8146990, end: 8157057 },
            { filename: "/data/sound/aac/random/click.m4a", start: 8157057, end: 8161259 },
            { filename: "/data/sound/aac/random/door_close.m4a", start: 8161259, end: 8165495 },
            { filename: "/data/sound/aac/random/door_open.m4a", start: 8165495, end: 8170437 },
            { filename: "/data/sound/aac/random/eat1.m4a", start: 8170437, end: 8173329 },
            { filename: "/data/sound/aac/random/eat2.m4a", start: 8173329, end: 8176352 },
            { filename: "/data/sound/aac/random/eat3.m4a", start: 8176352, end: 8179299 },
            { filename: "/data/sound/aac/random/explode.m4a", start: 8179299, end: 8184854 },
            { filename: "/data/sound/aac/random/fuse.m4a", start: 8184854, end: 8199006 },
            { filename: "/data/sound/aac/random/glass1.m4a", start: 8199006, end: 8205740 },
            { filename: "/data/sound/aac/random/glass2.m4a", start: 8205740, end: 8212347 },
            { filename: "/data/sound/aac/random/glass3.m4a", start: 8212347, end: 8218561 },
            { filename: "/data/sound/aac/random/hurt.m4a", start: 8218561, end: 8226997 },
            { filename: "/data/sound/aac/random/pop.m4a", start: 8226997, end: 8229092 },
            { filename: "/data/sound/aac/random/splash.m4a", start: 8229092, end: 8234608 },
            { filename: "/data/sound/aac/random/water.m4a", start: 8234608, end: 8256771 },
            { filename: "/data/sound/aac/step/cloth1.m4a", start: 8256771, end: 8259806 },
            { filename: "/data/sound/aac/step/cloth2.m4a", start: 8259806, end: 8262857 },
            { filename: "/data/sound/aac/step/cloth3.m4a", start: 8262857, end: 8265968 },
            { filename: "/data/sound/aac/step/cloth4.m4a", start: 8265968, end: 8269012 },
            { filename: "/data/sound/aac/step/grass1.m4a", start: 8269012, end: 8273685 },
            { filename: "/data/sound/aac/step/grass2.m4a", start: 8273685, end: 8278994 },
            { filename: "/data/sound/aac/step/grass3.m4a", start: 8278994, end: 8283811 },
            { filename: "/data/sound/aac/step/grass4.m4a", start: 8283811, end: 8288669 },
            { filename: "/data/sound/aac/step/gravel2.m4a", start: 8288669, end: 8294236 },
            { filename: "/data/sound/aac/step/gravel3.m4a", start: 8294236, end: 8299575 },
            { filename: "/data/sound/aac/step/gravel4.m4a", start: 8299575, end: 8305099 },
            { filename: "/data/sound/aac/step/ladder1.m4a", start: 8305099, end: 8309124 },
            { filename: "/data/sound/aac/step/ladder2.m4a", start: 8309124, end: 8313154 },
            { filename: "/data/sound/aac/step/ladder3.m4a", start: 8313154, end: 8317405 },
            { filename: "/data/sound/aac/step/ladder4.m4a", start: 8317405, end: 8321416 },
            { filename: "/data/sound/aac/step/sand1.m4a", start: 8321416, end: 8324755 },
            { filename: "/data/sound/aac/step/sand2.m4a", start: 8324755, end: 8327643 },
            { filename: "/data/sound/aac/step/sand3.m4a", start: 8327643, end: 8330815 },
            { filename: "/data/sound/aac/step/sand4.m4a", start: 8330815, end: 8334135 },
            { filename: "/data/sound/aac/step/snow1.m4a", start: 8334135, end: 8338520 },
            { filename: "/data/sound/aac/step/snow2.m4a", start: 8338520, end: 8343130 },
            { filename: "/data/sound/aac/step/snow3.m4a", start: 8343130, end: 8347816 },
            { filename: "/data/sound/aac/step/snow4.m4a", start: 8347816, end: 8352247 },
            { filename: "/data/sound/aac/step/stone1.m4a", start: 8352247, end: 8358318 },
            { filename: "/data/sound/aac/step/stone2.m4a", start: 8358318, end: 8363457 },
            { filename: "/data/sound/aac/step/stone3.m4a", start: 8363457, end: 8368031 },
            { filename: "/data/sound/aac/step/stone4.m4a", start: 8368031, end: 8373538 },
            { filename: "/data/sound/aac/step/wood1.m4a", start: 8373538, end: 8380040 },
            { filename: "/data/sound/aac/step/wood2.m4a", start: 8380040, end: 8387500 },
            { filename: "/data/sound/aac/step/wood3.m4a", start: 8387500, end: 8394658 },
            { filename: "/data/sound/aac/step/wood4.m4a", start: 8394658, end: 8402291 },
            { filename: "/data/sounds/pcm/bow.bin", start: 8402291, end: 8442447 },
            { filename: "/data/sounds/pcm/bowhit1.bin", start: 8442447, end: 8507235 },
            { filename: "/data/sounds/pcm/bowhit2.bin", start: 8507235, end: 8573401 },
            { filename: "/data/sounds/pcm/bowhit3.bin", start: 8573401, end: 8651971 },
            { filename: "/data/sounds/pcm/bowhit4.bin", start: 8651971, end: 8740187 },
            { filename: "/data/sounds/pcm/chestclosed.bin", start: 8740187, end: 8798949 },
            { filename: "/data/sounds/pcm/chestclosed_lce.bin", start: 8798949, end: 8844021 },
            { filename: "/data/sounds/pcm/chestopen.bin", start: 8844021, end: 8897535 },
            { filename: "/data/sounds/pcm/chestopen_lce.bin", start: 8897535, end: 8942607 },
            { filename: "/data/sounds/pcm/chicken1.bin", start: 8942607, end: 8992237 },
            { filename: "/data/sounds/pcm/chicken2.bin", start: 8992237, end: 9058403 },
            { filename: "/data/sounds/pcm/chicken3.bin", start: 9058403, end: 9102519 },
            { filename: "/data/sounds/pcm/chickenhurt1.bin", start: 9102519, end: 9152149 },
            { filename: "/data/sounds/pcm/chickenhurt2.bin", start: 9152149, end: 9185241 },
            { filename: "/data/sounds/pcm/chickenplop.bin", start: 9185241, end: 9201053 },
            { filename: "/data/sounds/pcm/click.bin", start: 9201053, end: 9250397 },
            { filename: "/data/sounds/pcm/cloth1.bin", start: 9250397, end: 9268359 },
            { filename: "/data/sounds/pcm/cloth2.bin", start: 9268359, end: 9286321 },
            { filename: "/data/sounds/pcm/cloth3.bin", start: 9286321, end: 9304283 },
            { filename: "/data/sounds/pcm/cloth4.bin", start: 9304283, end: 9322245 },
            { filename: "/data/sounds/pcm/cow1.bin", start: 9322245, end: 9443077 },
            { filename: "/data/sounds/pcm/cow2.bin", start: 9443077, end: 9563909 },
            { filename: "/data/sounds/pcm/cow3.bin", start: 9563909, end: 9740317 },
            { filename: "/data/sounds/pcm/cow4.bin", start: 9740317, end: 9890145 },
            { filename: "/data/sounds/pcm/cowhurt1.bin", start: 9890145, end: 9930031 },
            { filename: "/data/sounds/pcm/cowhurt2.bin", start: 9930031, end: 9969917 },
            { filename: "/data/sounds/pcm/cowhurt3.bin", start: 9969917, end: 10014635 },
            { filename: "/data/sounds/pcm/creeper1.bin", start: 10014635, end: 10055327 },
            { filename: "/data/sounds/pcm/creeper2.bin", start: 10055327, end: 10098159 },
            { filename: "/data/sounds/pcm/creeper3.bin", start: 10098159, end: 10138851 },
            { filename: "/data/sounds/pcm/creeper4.bin", start: 10138851, end: 10184359 },
            { filename: "/data/sounds/pcm/creeperdeath.bin", start: 10184359, end: 10291869 },
            { filename: "/data/sounds/pcm/door_close.bin", start: 10291869, end: 10326339 },
            { filename: "/data/sounds/pcm/door_open.bin", start: 10326339, end: 10370455 },
            { filename: "/data/sounds/pcm/eat1.bin", start: 10370455, end: 10394993 },
            { filename: "/data/sounds/pcm/eat2.bin", start: 10394993, end: 10419531 },
            { filename: "/data/sounds/pcm/eat3.bin", start: 10419531, end: 10444069 },
            { filename: "/data/sounds/pcm/explode.bin", start: 10444069, end: 10518197 },
            { filename: "/data/sounds/pcm/fallbig1.bin", start: 10518197, end: 10588457 },
            { filename: "/data/sounds/pcm/fallbig2.bin", start: 10588457, end: 10639401 },
            { filename: "/data/sounds/pcm/fallsmall.bin", start: 10639401, end: 10685077 },
            { filename: "/data/sounds/pcm/fire.bin", start: 10685077, end: 10845669 },
            { filename: "/data/sounds/pcm/fuse.bin", start: 10845669, end: 11095359 },
            { filename: "/data/sounds/pcm/glass1.bin", start: 11095359, end: 11156365 },
            { filename: "/data/sounds/pcm/glass2.bin", start: 11156365, end: 11217371 },
            { filename: "/data/sounds/pcm/glass3.bin", start: 11217371, end: 11278377 },
            { filename: "/data/sounds/pcm/grass1.bin", start: 11278377, end: 11322493 },
            { filename: "/data/sounds/pcm/grass2.bin", start: 11322493, end: 11366609 },
            { filename: "/data/sounds/pcm/grass3.bin", start: 11366609, end: 11410725 },
            { filename: "/data/sounds/pcm/grass4.bin", start: 11410725, end: 11454841 },
            { filename: "/data/sounds/pcm/gravel1.bin", start: 11454841, end: 11498957 },
            { filename: "/data/sounds/pcm/gravel2.bin", start: 11498957, end: 11543073 },
            { filename: "/data/sounds/pcm/gravel3.bin", start: 11543073, end: 11587189 },
            { filename: "/data/sounds/pcm/gravel4.bin", start: 11587189, end: 11631305 },
            { filename: "/data/sounds/pcm/hurt.bin", start: 11631305, end: 11717697 },
            { filename: "/data/sounds/pcm/note_bassattack.bin", start: 11717697, end: 11759697 },
            { filename: "/data/sounds/pcm/note_bd.bin", start: 11759697, end: 11772001 },
            { filename: "/data/sounds/pcm/note_harp.bin", start: 11772001, end: 11823217 },
            { filename: "/data/sounds/pcm/note_hat.bin", start: 11823217, end: 11830401 },
            { filename: "/data/sounds/pcm/note_snare.bin", start: 11830401, end: 11837585 },
            { filename: "/data/sounds/pcm/pig1.bin", start: 11837585, end: 11867921 },
            { filename: "/data/sounds/pcm/pig2.bin", start: 11867921, end: 11925819 },
            { filename: "/data/sounds/pcm/pig3.bin", start: 11925819, end: 11958911 },
            { filename: "/data/sounds/pcm/pigdeath.bin", start: 11958911, end: 12005393 },
            { filename: "/data/sounds/pcm/piston_in.bin", start: 12005393, end: 12055585 },
            { filename: "/data/sounds/pcm/piston_out.bin", start: 12055585, end: 12105777 },
            { filename: "/data/sounds/pcm/pop.bin", start: 12105777, end: 12121133 },
            { filename: "/data/sounds/pcm/pop2.bin", start: 12121133, end: 12139677 },
            { filename: "/data/sounds/pcm/sand1.bin", start: 12139677, end: 12167257 },
            { filename: "/data/sounds/pcm/sand2.bin", start: 12167257, end: 12194837 },
            { filename: "/data/sounds/pcm/sand3.bin", start: 12194837, end: 12222417 },
            { filename: "/data/sounds/pcm/sand4.bin", start: 12222417, end: 12249997 },
            { filename: "/data/sounds/pcm/sheep1.bin", start: 12249997, end: 12338213 },
            { filename: "/data/sounds/pcm/sheep2.bin", start: 12338213, end: 12415405 },
            { filename: "/data/sounds/pcm/sheep3.bin", start: 12415405, end: 12503621 },
            { filename: "/data/sounds/pcm/skeleton1.bin", start: 12503621, end: 12560541 },
            { filename: "/data/sounds/pcm/skeleton2.bin", start: 12560541, end: 12617461 },
            { filename: "/data/sounds/pcm/skeleton3.bin", start: 12617461, end: 12667269 },
            { filename: "/data/sounds/pcm/skeletondeath.bin", start: 12667269, end: 12719299 },
            { filename: "/data/sounds/pcm/skeletonhurt1.bin", start: 12719299, end: 12762185 },
            { filename: "/data/sounds/pcm/skeletonhurt2.bin", start: 12762185, end: 12804879 },
            { filename: "/data/sounds/pcm/skeletonhurt3.bin", start: 12804879, end: 12848833 },
            { filename: "/data/sounds/pcm/skeletonhurt4.bin", start: 12848833, end: 12896435 },
            { filename: "/data/sounds/pcm/spider1.bin", start: 12896435, end: 12958517 },
            { filename: "/data/sounds/pcm/spider2.bin", start: 12958517, end: 13005083 },
            { filename: "/data/sounds/pcm/spider3.bin", start: 13005083, end: 13051649 },
            { filename: "/data/sounds/pcm/spider4.bin", start: 13051649, end: 13082699 },
            { filename: "/data/sounds/pcm/spiderdeath.bin", start: 13082699, end: 13203991 },
            { filename: "/data/sounds/pcm/splash.bin", start: 13203991, end: 13251739 },
            { filename: "/data/sounds/pcm/stone1.bin", start: 13251739, end: 13295855 },
            { filename: "/data/sounds/pcm/stone2.bin", start: 13295855, end: 13339971 },
            { filename: "/data/sounds/pcm/stone3.bin", start: 13339971, end: 13384087 },
            { filename: "/data/sounds/pcm/stone4.bin", start: 13384087, end: 13428203 },
            { filename: "/data/sounds/pcm/weather_rain1.bin", start: 13428203, end: 13605371 },
            { filename: "/data/sounds/pcm/weather_rain2.bin", start: 13605371, end: 13782539 },
            { filename: "/data/sounds/pcm/weather_rain3.bin", start: 13782539, end: 13959707 },
            { filename: "/data/sounds/pcm/weather_rain4.bin", start: 13959707, end: 14136875 },
            { filename: "/data/sounds/pcm/weather_thunder1.bin", start: 14136875, end: 14755387 },
            { filename: "/data/sounds/pcm/weather_thunder2.bin", start: 14755387, end: 15396427 },
            { filename: "/data/sounds/pcm/weather_thunder3.bin", start: 15396427, end: 16103003 },
            { filename: "/data/sounds/pcm/wood1.bin", start: 16103003, end: 16147119 },
            { filename: "/data/sounds/pcm/wood2.bin", start: 16147119, end: 16191235 },
            { filename: "/data/sounds/pcm/wood3.bin", start: 16191235, end: 16235351 },
            { filename: "/data/sounds/pcm/wood4.bin", start: 16235351, end: 16279467 },
            { filename: "/data/sounds/pcm/zombie1.bin", start: 16279467, end: 16411783 },
            { filename: "/data/sounds/pcm/zombie2.bin", start: 16411783, end: 16533075 },
            { filename: "/data/sounds/pcm/zombie3.bin", start: 16533075, end: 16720517 },
            { filename: "/data/sounds/pcm/zombiedeath.bin", start: 16720517, end: 16786683 },
            { filename: "/data/sounds/pcm/zombiehurt1.bin", start: 16786683, end: 16869387 },
            { filename: "/data/sounds/pcm/zombiehurt2.bin", start: 16869387, end: 16957603 },
            { filename: "/data/sounds/pcm/zpig1.bin", start: 16957603, end: 17068861 },
            { filename: "/data/sounds/pcm/zpig2.bin", start: 17068861, end: 17217199 },
            { filename: "/data/sounds/pcm/zpig3.bin", start: 17217199, end: 17263567 },
            { filename: "/data/sounds/pcm/zpig4.bin", start: 17263567, end: 17337745 },
            { filename: "/data/sounds/pcm/zpigangry1.bin", start: 17337745, end: 17444367 },
            { filename: "/data/sounds/pcm/zpigangry2.bin", start: 17444367, end: 17488417 },
            { filename: "/data/sounds/pcm/zpigangry3.bin", start: 17488417, end: 17618215 },
            { filename: "/data/sounds/pcm/zpigangry4.bin", start: 17618215, end: 17766553 },
            { filename: "/data/sounds/pcm/zpigdeath.bin", start: 17766553, end: 17914891 },
            { filename: "/data/sounds/pcm/zpighurt1.bin", start: 17914891, end: 17970529 },
            { filename: "/data/sounds/pcm/zpighurt2.bin", start: 17970529, end: 18021531 },
            { filename: "/data/sounds/records/11.mp3", start: 18021531, end: 18822466 },
            { filename: "/data/sounds/records/13.mp3", start: 18822466, end: 20285835 },
            { filename: "/data/sounds/records/blocks.mp3", start: 20285835, end: 23905046 },
            { filename: "/data/sounds/records/cat.mp3", start: 23905046, end: 27861656 },
            { filename: "/data/sounds/records/chirp.mp3", start: 27861656, end: 29990376 },
            { filename: "/data/sounds/records/far.mp3", start: 29990376, end: 31797491 },
            { filename: "/data/sounds/records/mall.mp3", start: 31797491, end: 33827035 },
            { filename: "/data/sounds/records/mellohi.mp3", start: 33827035, end: 34807806 },
            { filename: "/data/sounds/records/stal.mp3", start: 34807806, end: 36434512 },
            { filename: "/data/sounds/records/strad.mp3", start: 36434512, end: 38517966 },
            { filename: "/data/sounds/records/ward.mp3", start: 38517966, end: 41460497 },
            { filename: "/data/sounds/records/where_are_we_now.mp3", start: 41460497, end: 43948683 },
        ],
        remote_package_size: 43948683,
    });
})();
var arguments_ = [];
var thisProgram = "./this.program";
var quit_ = (status, toThrow) => {
    throw toThrow;
};
var _scriptName = globalThis.document?.currentScript?.src;
if (typeof __filename != "undefined") {
    _scriptName = __filename;
} else if (ENVIRONMENT_IS_WORKER) {
    _scriptName = self.location.href;
}
var scriptDirectory = "";
function locateFile(path) {
    if (Module["locateFile"]) {
        return Module["locateFile"](path, scriptDirectory);
    }
    return scriptDirectory + path;
}
var readAsync, readBinary;
if (ENVIRONMENT_IS_NODE) {
    var fs = require("node:fs");
    scriptDirectory = __dirname + "/";
    readBinary = (filename) => {
        filename = isFileURI(filename) ? new URL(filename) : filename;
        var ret = fs.readFileSync(filename);
        return ret;
    };
    readAsync = async (filename, binary = true) => {
        filename = isFileURI(filename) ? new URL(filename) : filename;
        var ret = fs.readFileSync(filename, binary ? undefined : "utf8");
        return ret;
    };
    if (process.argv.length > 1) {
        thisProgram = process.argv[1].replace(/\\/g, "/");
    }
    arguments_ = process.argv.slice(2);
    if (typeof module != "undefined") {
        module["exports"] = Module;
    }
    quit_ = (status, toThrow) => {
        process.exitCode = status;
        throw toThrow;
    };
} else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
    try {
        scriptDirectory = new URL(".", _scriptName).href;
    } catch {}
    {
        if (ENVIRONMENT_IS_WORKER) {
            readBinary = (url) => {
                var xhr = new XMLHttpRequest();
                xhr.open("GET", url, false);
                xhr.responseType = "arraybuffer";
                xhr.send(null);
                return new Uint8Array(xhr.response);
            };
        }
        readAsync = async (url) => {
            if (isFileURI(url)) {
                return new Promise((resolve, reject) => {
                    var xhr = new XMLHttpRequest();
                    xhr.open("GET", url, true);
                    xhr.responseType = "arraybuffer";
                    xhr.onload = () => {
                        if (xhr.status == 200 || (xhr.status == 0 && xhr.response)) {
                            resolve(xhr.response);
                            return;
                        }
                        reject(xhr.status);
                    };
                    xhr.onerror = reject;
                    xhr.send(null);
                });
            }
            var response = await fetch(url, { credentials: "same-origin" });
            if (response.ok) {
                return response.arrayBuffer();
            }
            throw new Error(response.status + " : " + response.url);
        };
    }
} else {
}
var out = console.log.bind(console);
var err = console.error.bind(console);
var wasmBinary;
var ABORT = false;
var EXITSTATUS;
var isFileURI = (filename) => filename.startsWith("file://");
var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
var HEAP64, HEAPU64;
var runtimeInitialized = false;
function updateMemoryViews() {
    var b = wasmMemory.buffer;
    Module["HEAP8"] = HEAP8 = new Int8Array(b);
    HEAP16 = new Int16Array(b);
    Module["HEAPU8"] = HEAPU8 = new Uint8Array(b);
    HEAPU16 = new Uint16Array(b);
    Module["HEAP32"] = HEAP32 = new Int32Array(b);
    Module["HEAPU32"] = HEAPU32 = new Uint32Array(b);
    HEAPF32 = new Float32Array(b);
    HEAPF64 = new Float64Array(b);
    HEAP64 = new BigInt64Array(b);
    HEAPU64 = new BigUint64Array(b);
}
function preRun() {
    if (Module["preRun"]) {
        if (typeof Module["preRun"] == "function") Module["preRun"] = [Module["preRun"]];
        while (Module["preRun"].length) {
            addOnPreRun(Module["preRun"].shift());
        }
    }
    callRuntimeCallbacks(onPreRuns);
}
function initRuntime() {
    runtimeInitialized = true;
    SOCKFS.root = FS.mount(SOCKFS, {}, null);
    if (!Module["noFSInit"] && !FS.initialized) FS.init();
    TTY.init();
    wasmExports["lc"]();
    FS.ignorePermissions = false;
}
function preMain() {}
function postRun() {
    if (Module["postRun"]) {
        if (typeof Module["postRun"] == "function") Module["postRun"] = [Module["postRun"]];
        while (Module["postRun"].length) {
            addOnPostRun(Module["postRun"].shift());
        }
    }
    callRuntimeCallbacks(onPostRuns);
}
function abort(what) {
    Module["onAbort"]?.(what);
    what = "Aborted(" + what + ")";
    err(what);
    ABORT = true;
    what += ". Build with -sASSERTIONS for more info.";
    var e = new WebAssembly.RuntimeError(what);
    throw e;
}
var wasmBinaryFile;
function findWasmBinary() {
    return locateFile("minecraft.wasm");
}
function getBinarySync(file) {
    if (file == wasmBinaryFile && wasmBinary) {
        return new Uint8Array(wasmBinary);
    }
    if (readBinary) {
        return readBinary(file);
    }
    throw "both async and sync fetching of the wasm failed";
}
async function getWasmBinary(binaryFile) {
    if (!wasmBinary) {
        try {
            var response = await readAsync(binaryFile);
            return new Uint8Array(response);
        } catch {}
    }
    return getBinarySync(binaryFile);
}
async function instantiateArrayBuffer(binaryFile, imports) {
    try {
        var binary = await getWasmBinary(binaryFile);
        var instance = await WebAssembly.instantiate(binary, imports);
        return instance;
    } catch (reason) {
        err(`failed to asynchronously prepare wasm: ${reason}`);
        abort(reason);
    }
}
async function instantiateAsync(binary, binaryFile, imports) {
    if (!binary && !isFileURI(binaryFile) && !ENVIRONMENT_IS_NODE) {
        try {
            var response = fetch(binaryFile, { credentials: "same-origin" });
            var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
            return instantiationResult;
        } catch (reason) {
            err(`wasm streaming compile failed: ${reason}`);
            err("falling back to ArrayBuffer instantiation");
        }
    }
    return instantiateArrayBuffer(binaryFile, imports);
}
function getWasmImports() {
    var imports = { a: wasmImports };
    return imports;
}
async function createWasm() {
    function receiveInstance(instance, module) {
        wasmExports = instance.exports;
        assignWasmExports(wasmExports);
        updateMemoryViews();
        removeRunDependency("wasm-instantiate");
        return wasmExports;
    }
    addRunDependency("wasm-instantiate");
    function receiveInstantiationResult(result) {
        return receiveInstance(result["instance"]);
    }
    var info = getWasmImports();
    if (Module["instantiateWasm"]) {
        return new Promise((resolve, reject) => {
            Module["instantiateWasm"](info, (inst, mod) => {
                resolve(receiveInstance(inst, mod));
            });
        });
    }
    wasmBinaryFile ??= findWasmBinary();
    var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
    var exports = receiveInstantiationResult(result);
    return exports;
}
class ExitStatus {
    name = "ExitStatus";
    constructor(status) {
        this.message = `Program terminated with exit(${status})`;
        this.status = status;
    }
}
var callRuntimeCallbacks = (callbacks) => {
    while (callbacks.length > 0) {
        callbacks.shift()(Module);
    }
};
var onPostRuns = [];
var addOnPostRun = (cb) => onPostRuns.push(cb);
var onPreRuns = [];
var addOnPreRun = (cb) => onPreRuns.push(cb);
var runDependencies = 0;
var dependenciesFulfilled = null;
var removeRunDependency = (id) => {
    runDependencies--;
    Module["monitorRunDependencies"]?.(runDependencies);
    if (runDependencies == 0) {
        if (dependenciesFulfilled) {
            var callback = dependenciesFulfilled;
            dependenciesFulfilled = null;
            callback();
        }
    }
};
var addRunDependency = (id) => {
    runDependencies++;
    Module["monitorRunDependencies"]?.(runDependencies);
};
var noExitRuntime = true;
var stackRestore = (val) => __emscripten_stack_restore(val);
var stackSave = () => _emscripten_stack_get_current();
class ExceptionInfo {
    constructor(excPtr) {
        this.excPtr = excPtr;
        this.ptr = excPtr - 24;
    }
    set_type(type) {
        HEAPU32[(this.ptr + 4) >> 2] = type;
    }
    get_type() {
        return HEAPU32[(this.ptr + 4) >> 2];
    }
    set_destructor(destructor) {
        HEAPU32[(this.ptr + 8) >> 2] = destructor;
    }
    get_destructor() {
        return HEAPU32[(this.ptr + 8) >> 2];
    }
    set_caught(caught) {
        caught = caught ? 1 : 0;
        HEAP8[this.ptr + 12] = caught;
    }
    get_caught() {
        return HEAP8[this.ptr + 12] != 0;
    }
    set_rethrown(rethrown) {
        rethrown = rethrown ? 1 : 0;
        HEAP8[this.ptr + 13] = rethrown;
    }
    get_rethrown() {
        return HEAP8[this.ptr + 13] != 0;
    }
    init(type, destructor) {
        this.set_adjusted_ptr(0);
        this.set_type(type);
        this.set_destructor(destructor);
    }
    set_adjusted_ptr(adjustedPtr) {
        HEAPU32[(this.ptr + 16) >> 2] = adjustedPtr;
    }
    get_adjusted_ptr() {
        return HEAPU32[(this.ptr + 16) >> 2];
    }
}
var exceptionLast = 0;
var uncaughtExceptionCount = 0;
var ___cxa_throw = (ptr, type, destructor) => {
    var info = new ExceptionInfo(ptr);
    info.init(type, destructor);
    exceptionLast = ptr;
    uncaughtExceptionCount++;
    throw exceptionLast;
};
var initRandomFill = () => {
    if (ENVIRONMENT_IS_NODE) {
        var nodeCrypto = require("node:crypto");
        return (view) => nodeCrypto.randomFillSync(view);
    }
    return (view) => crypto.getRandomValues(view);
};
var randomFill = (view) => {
    (randomFill = initRandomFill())(view);
};
var PATH = {
    isAbs: (path) => path.charAt(0) === "/",
    splitPath: (filename) => {
        var splitPathRe = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
        return splitPathRe.exec(filename).slice(1);
    },
    normalizeArray: (parts, allowAboveRoot) => {
        var up = 0;
        for (var i = parts.length - 1; i >= 0; i--) {
            var last = parts[i];
            if (last === ".") {
                parts.splice(i, 1);
            } else if (last === "..") {
                parts.splice(i, 1);
                up++;
            } else if (up) {
                parts.splice(i, 1);
                up--;
            }
        }
        if (allowAboveRoot) {
            for (; up; up--) {
                parts.unshift("..");
            }
        }
        return parts;
    },
    normalize: (path) => {
        var isAbsolute = PATH.isAbs(path),
            trailingSlash = path.slice(-1) === "/";
        path = PATH.normalizeArray(
            path.split("/").filter((p) => !!p),
            !isAbsolute
        ).join("/");
        if (!path && !isAbsolute) {
            path = ".";
        }
        if (path && trailingSlash) {
            path += "/";
        }
        return (isAbsolute ? "/" : "") + path;
    },
    dirname: (path) => {
        var result = PATH.splitPath(path),
            root = result[0],
            dir = result[1];
        if (!root && !dir) {
            return ".";
        }
        if (dir) {
            dir = dir.slice(0, -1);
        }
        return root + dir;
    },
    basename: (path) => path && path.match(/([^\/]+|\/)\/*$/)[1],
    join: (...paths) => PATH.normalize(paths.join("/")),
    join2: (l, r) => PATH.normalize(l + "/" + r),
};
var PATH_FS = {
    resolve: (...args) => {
        var resolvedPath = "",
            resolvedAbsolute = false;
        for (var i = args.length - 1; i >= -1 && !resolvedAbsolute; i--) {
            var path = i >= 0 ? args[i] : FS.cwd();
            if (typeof path != "string") {
                throw new TypeError("Arguments to path.resolve must be strings");
            } else if (!path) {
                return "";
            }
            resolvedPath = path + "/" + resolvedPath;
            resolvedAbsolute = PATH.isAbs(path);
        }
        resolvedPath = PATH.normalizeArray(
            resolvedPath.split("/").filter((p) => !!p),
            !resolvedAbsolute
        ).join("/");
        return (resolvedAbsolute ? "/" : "") + resolvedPath || ".";
    },
    relative: (from, to) => {
        from = PATH_FS.resolve(from).slice(1);
        to = PATH_FS.resolve(to).slice(1);
        function trim(arr) {
            var start = 0;
            for (; start < arr.length; start++) {
                if (arr[start] !== "") break;
            }
            var end = arr.length - 1;
            for (; end >= 0; end--) {
                if (arr[end] !== "") break;
            }
            if (start > end) return [];
            return arr.slice(start, end - start + 1);
        }
        var fromParts = trim(from.split("/"));
        var toParts = trim(to.split("/"));
        var length = Math.min(fromParts.length, toParts.length);
        var samePartsLength = length;
        for (var i = 0; i < length; i++) {
            if (fromParts[i] !== toParts[i]) {
                samePartsLength = i;
                break;
            }
        }
        var outputParts = [];
        for (var i = samePartsLength; i < fromParts.length; i++) {
            outputParts.push("..");
        }
        outputParts = outputParts.concat(toParts.slice(samePartsLength));
        return outputParts.join("/");
    },
};
var UTF8Decoder = globalThis.TextDecoder && new TextDecoder();
var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
    var maxIdx = idx + maxBytesToRead;
    if (ignoreNul) return maxIdx;
    while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
    return idx;
};
var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
    var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
    if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
    }
    var str = "";
    while (idx < endPtr) {
        var u0 = heapOrArray[idx++];
        if (!(u0 & 128)) {
            str += String.fromCharCode(u0);
            continue;
        }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 224) == 192) {
            str += String.fromCharCode(((u0 & 31) << 6) | u1);
            continue;
        }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 240) == 224) {
            u0 = ((u0 & 15) << 12) | (u1 << 6) | u2;
        } else {
            u0 = ((u0 & 7) << 18) | (u1 << 12) | (u2 << 6) | (heapOrArray[idx++] & 63);
        }
        if (u0 < 65536) {
            str += String.fromCharCode(u0);
        } else {
            var ch = u0 - 65536;
            str += String.fromCharCode(55296 | (ch >> 10), 56320 | (ch & 1023));
        }
    }
    return str;
};
var FS_stdin_getChar_buffer = [];
var lengthBytesUTF8 = (str) => {
    var len = 0;
    for (var i = 0; i < str.length; ++i) {
        var c = str.charCodeAt(i);
        if (c <= 127) {
            len++;
        } else if (c <= 2047) {
            len += 2;
        } else if (c >= 55296 && c <= 57343) {
            len += 4;
            ++i;
        } else {
            len += 3;
        }
    }
    return len;
};
var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
    if (!(maxBytesToWrite > 0)) return 0;
    var startIdx = outIdx;
    var endIdx = outIdx + maxBytesToWrite - 1;
    for (var i = 0; i < str.length; ++i) {
        var u = str.codePointAt(i);
        if (u <= 127) {
            if (outIdx >= endIdx) break;
            heap[outIdx++] = u;
        } else if (u <= 2047) {
            if (outIdx + 1 >= endIdx) break;
            heap[outIdx++] = 192 | (u >> 6);
            heap[outIdx++] = 128 | (u & 63);
        } else if (u <= 65535) {
            if (outIdx + 2 >= endIdx) break;
            heap[outIdx++] = 224 | (u >> 12);
            heap[outIdx++] = 128 | ((u >> 6) & 63);
            heap[outIdx++] = 128 | (u & 63);
        } else {
            if (outIdx + 3 >= endIdx) break;
            heap[outIdx++] = 240 | (u >> 18);
            heap[outIdx++] = 128 | ((u >> 12) & 63);
            heap[outIdx++] = 128 | ((u >> 6) & 63);
            heap[outIdx++] = 128 | (u & 63);
            i++;
        }
    }
    heap[outIdx] = 0;
    return outIdx - startIdx;
};
var intArrayFromString = (stringy, dontAddNull, length) => {
    var len = length > 0 ? length : lengthBytesUTF8(stringy) + 1;
    var u8array = new Array(len);
    var numBytesWritten = stringToUTF8Array(stringy, u8array, 0, u8array.length);
    if (dontAddNull) u8array.length = numBytesWritten;
    return u8array;
};
var FS_stdin_getChar = () => {
    if (!FS_stdin_getChar_buffer.length) {
        var result = null;
        if (ENVIRONMENT_IS_NODE) {
            var BUFSIZE = 256;
            var buf = Buffer.alloc(BUFSIZE);
            var bytesRead = 0;
            var fd = process.stdin.fd;
            try {
                bytesRead = fs.readSync(fd, buf, 0, BUFSIZE);
            } catch (e) {
                if (e.toString().includes("EOF")) bytesRead = 0;
                else throw e;
            }
            if (bytesRead > 0) {
                result = buf.slice(0, bytesRead).toString("utf-8");
            }
        } else if (globalThis.window?.prompt) {
            result = window.prompt("Input: ");
            if (result !== null) {
                result += "\n";
            }
        } else {
        }
        if (!result) {
            return null;
        }
        FS_stdin_getChar_buffer = intArrayFromString(result, true);
    }
    return FS_stdin_getChar_buffer.shift();
};
var TTY = {
    ttys: [],
    init() {},
    shutdown() {},
    register(dev, ops) {
        TTY.ttys[dev] = { input: [], output: [], ops };
        FS.registerDevice(dev, TTY.stream_ops);
    },
    stream_ops: {
        open(stream) {
            var tty = TTY.ttys[stream.node.rdev];
            if (!tty) {
                throw new FS.ErrnoError(43);
            }
            stream.tty = tty;
            stream.seekable = false;
        },
        close(stream) {
            stream.tty.ops.fsync(stream.tty);
        },
        fsync(stream) {
            stream.tty.ops.fsync(stream.tty);
        },
        read(stream, buffer, offset, length, pos) {
            if (!stream.tty || !stream.tty.ops.get_char) {
                throw new FS.ErrnoError(60);
            }
            var bytesRead = 0;
            for (var i = 0; i < length; i++) {
                var result;
                try {
                    result = stream.tty.ops.get_char(stream.tty);
                } catch (e) {
                    throw new FS.ErrnoError(29);
                }
                if (result === undefined && bytesRead === 0) {
                    throw new FS.ErrnoError(6);
                }
                if (result === null || result === undefined) break;
                bytesRead++;
                buffer[offset + i] = result;
            }
            if (bytesRead) {
                stream.node.atime = Date.now();
            }
            return bytesRead;
        },
        write(stream, buffer, offset, length, pos) {
            if (!stream.tty || !stream.tty.ops.put_char) {
                throw new FS.ErrnoError(60);
            }
            try {
                for (var i = 0; i < length; i++) {
                    stream.tty.ops.put_char(stream.tty, buffer[offset + i]);
                }
            } catch (e) {
                throw new FS.ErrnoError(29);
            }
            if (length) {
                stream.node.mtime = stream.node.ctime = Date.now();
            }
            return i;
        },
    },
    default_tty_ops: {
        get_char(tty) {
            return FS_stdin_getChar();
        },
        put_char(tty, val) {
            if (val === null || val === 10) {
                out(UTF8ArrayToString(tty.output));
                tty.output = [];
            } else {
                if (val != 0) tty.output.push(val);
            }
        },
        fsync(tty) {
            if (tty.output?.length > 0) {
                out(UTF8ArrayToString(tty.output));
                tty.output = [];
            }
        },
        ioctl_tcgets(tty) {
            return {
                c_iflag: 25856,
                c_oflag: 5,
                c_cflag: 191,
                c_lflag: 35387,
                c_cc: [
                    3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                    0, 0,
                ],
            };
        },
        ioctl_tcsets(tty, optional_actions, data) {
            return 0;
        },
        ioctl_tiocgwinsz(tty) {
            return [24, 80];
        },
    },
    default_tty1_ops: {
        put_char(tty, val) {
            if (val === null || val === 10) {
                err(UTF8ArrayToString(tty.output));
                tty.output = [];
            } else {
                if (val != 0) tty.output.push(val);
            }
        },
        fsync(tty) {
            if (tty.output?.length > 0) {
                err(UTF8ArrayToString(tty.output));
                tty.output = [];
            }
        },
    },
};
var mmapAlloc = (size) => {
    abort();
};
var MEMFS = {
    ops_table: null,
    mount(mount) {
        return MEMFS.createNode(null, "/", 16895, 0);
    },
    createNode(parent, name, mode, dev) {
        if (FS.isBlkdev(mode) || FS.isFIFO(mode)) {
            throw new FS.ErrnoError(63);
        }
        MEMFS.ops_table ||= {
            dir: {
                node: {
                    getattr: MEMFS.node_ops.getattr,
                    setattr: MEMFS.node_ops.setattr,
                    lookup: MEMFS.node_ops.lookup,
                    mknod: MEMFS.node_ops.mknod,
                    rename: MEMFS.node_ops.rename,
                    unlink: MEMFS.node_ops.unlink,
                    rmdir: MEMFS.node_ops.rmdir,
                    readdir: MEMFS.node_ops.readdir,
                    symlink: MEMFS.node_ops.symlink,
                },
                stream: { llseek: MEMFS.stream_ops.llseek },
            },
            file: {
                node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr },
                stream: {
                    llseek: MEMFS.stream_ops.llseek,
                    read: MEMFS.stream_ops.read,
                    write: MEMFS.stream_ops.write,
                    mmap: MEMFS.stream_ops.mmap,
                    msync: MEMFS.stream_ops.msync,
                },
            },
            link: {
                node: {
                    getattr: MEMFS.node_ops.getattr,
                    setattr: MEMFS.node_ops.setattr,
                    readlink: MEMFS.node_ops.readlink,
                },
                stream: {},
            },
            chrdev: {
                node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr },
                stream: FS.chrdev_stream_ops,
            },
        };
        var node = FS.createNode(parent, name, mode, dev);
        if (FS.isDir(node.mode)) {
            node.node_ops = MEMFS.ops_table.dir.node;
            node.stream_ops = MEMFS.ops_table.dir.stream;
            node.contents = {};
        } else if (FS.isFile(node.mode)) {
            node.node_ops = MEMFS.ops_table.file.node;
            node.stream_ops = MEMFS.ops_table.file.stream;
            node.usedBytes = 0;
            node.contents = null;
        } else if (FS.isLink(node.mode)) {
            node.node_ops = MEMFS.ops_table.link.node;
            node.stream_ops = MEMFS.ops_table.link.stream;
        } else if (FS.isChrdev(node.mode)) {
            node.node_ops = MEMFS.ops_table.chrdev.node;
            node.stream_ops = MEMFS.ops_table.chrdev.stream;
        }
        node.atime = node.mtime = node.ctime = Date.now();
        if (parent) {
            parent.contents[name] = node;
            parent.atime = parent.mtime = parent.ctime = node.atime;
        }
        return node;
    },
    getFileDataAsTypedArray(node) {
        if (!node.contents) return new Uint8Array(0);
        if (node.contents.subarray) return node.contents.subarray(0, node.usedBytes);
        return new Uint8Array(node.contents);
    },
    expandFileStorage(node, newCapacity) {
        var prevCapacity = node.contents ? node.contents.length : 0;
        if (prevCapacity >= newCapacity) return;
        var CAPACITY_DOUBLING_MAX = 1024 * 1024;
        newCapacity = Math.max(newCapacity, (prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125)) >>> 0);
        if (prevCapacity != 0) newCapacity = Math.max(newCapacity, 256);
        var oldContents = node.contents;
        node.contents = new Uint8Array(newCapacity);
        if (node.usedBytes > 0) node.contents.set(oldContents.subarray(0, node.usedBytes), 0);
    },
    resizeFileStorage(node, newSize) {
        if (node.usedBytes == newSize) return;
        if (newSize == 0) {
            node.contents = null;
            node.usedBytes = 0;
        } else {
            var oldContents = node.contents;
            node.contents = new Uint8Array(newSize);
            if (oldContents) {
                node.contents.set(oldContents.subarray(0, Math.min(newSize, node.usedBytes)));
            }
            node.usedBytes = newSize;
        }
    },
    node_ops: {
        getattr(node) {
            var attr = {};
            attr.dev = FS.isChrdev(node.mode) ? node.id : 1;
            attr.ino = node.id;
            attr.mode = node.mode;
            attr.nlink = 1;
            attr.uid = 0;
            attr.gid = 0;
            attr.rdev = node.rdev;
            if (FS.isDir(node.mode)) {
                attr.size = 4096;
            } else if (FS.isFile(node.mode)) {
                attr.size = node.usedBytes;
            } else if (FS.isLink(node.mode)) {
                attr.size = node.link.length;
            } else {
                attr.size = 0;
            }
            attr.atime = new Date(node.atime);
            attr.mtime = new Date(node.mtime);
            attr.ctime = new Date(node.ctime);
            attr.blksize = 4096;
            attr.blocks = Math.ceil(attr.size / attr.blksize);
            return attr;
        },
        setattr(node, attr) {
            for (const key of ["mode", "atime", "mtime", "ctime"]) {
                if (attr[key] != null) {
                    node[key] = attr[key];
                }
            }
            if (attr.size !== undefined) {
                MEMFS.resizeFileStorage(node, attr.size);
            }
        },
        lookup(parent, name) {
            if (!MEMFS.doesNotExistError) {
                MEMFS.doesNotExistError = new FS.ErrnoError(44);
                MEMFS.doesNotExistError.stack = "<generic error, no stack>";
            }
            throw MEMFS.doesNotExistError;
        },
        mknod(parent, name, mode, dev) {
            return MEMFS.createNode(parent, name, mode, dev);
        },
        rename(old_node, new_dir, new_name) {
            var new_node;
            try {
                new_node = FS.lookupNode(new_dir, new_name);
            } catch (e) {}
            if (new_node) {
                if (FS.isDir(old_node.mode)) {
                    for (var i in new_node.contents) {
                        throw new FS.ErrnoError(55);
                    }
                }
                FS.hashRemoveNode(new_node);
            }
            delete old_node.parent.contents[old_node.name];
            new_dir.contents[new_name] = old_node;
            old_node.name = new_name;
            new_dir.ctime = new_dir.mtime = old_node.parent.ctime = old_node.parent.mtime = Date.now();
        },
        unlink(parent, name) {
            delete parent.contents[name];
            parent.ctime = parent.mtime = Date.now();
        },
        rmdir(parent, name) {
            var node = FS.lookupNode(parent, name);
            for (var i in node.contents) {
                throw new FS.ErrnoError(55);
            }
            delete parent.contents[name];
            parent.ctime = parent.mtime = Date.now();
        },
        readdir(node) {
            return [".", "..", ...Object.keys(node.contents)];
        },
        symlink(parent, newname, oldpath) {
            var node = MEMFS.createNode(parent, newname, 511 | 40960, 0);
            node.link = oldpath;
            return node;
        },
        readlink(node) {
            if (!FS.isLink(node.mode)) {
                throw new FS.ErrnoError(28);
            }
            return node.link;
        },
    },
    stream_ops: {
        read(stream, buffer, offset, length, position) {
            var contents = stream.node.contents;
            if (position >= stream.node.usedBytes) return 0;
            var size = Math.min(stream.node.usedBytes - position, length);
            if (size > 8 && contents.subarray) {
                buffer.set(contents.subarray(position, position + size), offset);
            } else {
                for (var i = 0; i < size; i++) buffer[offset + i] = contents[position + i];
            }
            return size;
        },
        write(stream, buffer, offset, length, position, canOwn) {
            if (buffer.buffer === HEAP8.buffer) {
                canOwn = false;
            }
            if (!length) return 0;
            var node = stream.node;
            node.mtime = node.ctime = Date.now();
            if (buffer.subarray && (!node.contents || node.contents.subarray)) {
                if (canOwn) {
                    node.contents = buffer.subarray(offset, offset + length);
                    node.usedBytes = length;
                    return length;
                } else if (node.usedBytes === 0 && position === 0) {
                    node.contents = buffer.slice(offset, offset + length);
                    node.usedBytes = length;
                    return length;
                } else if (position + length <= node.usedBytes) {
                    node.contents.set(buffer.subarray(offset, offset + length), position);
                    return length;
                }
            }
            MEMFS.expandFileStorage(node, position + length);
            if (node.contents.subarray && buffer.subarray) {
                node.contents.set(buffer.subarray(offset, offset + length), position);
            } else {
                for (var i = 0; i < length; i++) {
                    node.contents[position + i] = buffer[offset + i];
                }
            }
            node.usedBytes = Math.max(node.usedBytes, position + length);
            return length;
        },
        llseek(stream, offset, whence) {
            var position = offset;
            if (whence === 1) {
                position += stream.position;
            } else if (whence === 2) {
                if (FS.isFile(stream.node.mode)) {
                    position += stream.node.usedBytes;
                }
            }
            if (position < 0) {
                throw new FS.ErrnoError(28);
            }
            return position;
        },
        mmap(stream, length, position, prot, flags) {
            if (!FS.isFile(stream.node.mode)) {
                throw new FS.ErrnoError(43);
            }
            var ptr;
            var allocated;
            var contents = stream.node.contents;
            if (!(flags & 2) && contents && contents.buffer === HEAP8.buffer) {
                allocated = false;
                ptr = contents.byteOffset;
            } else {
                allocated = true;
                ptr = mmapAlloc(length);
                if (!ptr) {
                    throw new FS.ErrnoError(48);
                }
                if (contents) {
                    if (position > 0 || position + length < contents.length) {
                        if (contents.subarray) {
                            contents = contents.subarray(position, position + length);
                        } else {
                            contents = Array.prototype.slice.call(contents, position, position + length);
                        }
                    }
                    HEAP8.set(contents, ptr);
                }
            }
            return { ptr, allocated };
        },
        msync(stream, buffer, offset, length, mmapFlags) {
            MEMFS.stream_ops.write(stream, buffer, 0, length, offset, false);
            return 0;
        },
    },
};
var FS_modeStringToFlags = (str) => {
    var flagModes = { r: 0, "r+": 2, w: 512 | 64 | 1, "w+": 512 | 64 | 2, a: 1024 | 64 | 1, "a+": 1024 | 64 | 2 };
    var flags = flagModes[str];
    if (typeof flags == "undefined") {
        throw new Error(`Unknown file open mode: ${str}`);
    }
    return flags;
};
var FS_getMode = (canRead, canWrite) => {
    var mode = 0;
    if (canRead) mode |= 292 | 73;
    if (canWrite) mode |= 146;
    return mode;
};
var IDBFS = {
    dbs: {},
    indexedDB: () => indexedDB,
    DB_VERSION: 21,
    DB_STORE_NAME: "FILE_DATA",
    queuePersist: (mount) => {
        function onPersistComplete() {
            if (mount.idbPersistState === "again") startPersist();
            else mount.idbPersistState = 0;
        }
        function startPersist() {
            mount.idbPersistState = "idb";
            IDBFS.syncfs(mount, false, onPersistComplete);
        }
        if (!mount.idbPersistState) {
            mount.idbPersistState = setTimeout(startPersist, 0);
        } else if (mount.idbPersistState === "idb") {
            mount.idbPersistState = "again";
        }
    },
    mount: (mount) => {
        var mnt = MEMFS.mount(mount);
        if (mount?.opts?.autoPersist) {
            mount.idbPersistState = 0;
            var memfs_node_ops = mnt.node_ops;
            mnt.node_ops = { ...mnt.node_ops };
            mnt.node_ops.mknod = (parent, name, mode, dev) => {
                var node = memfs_node_ops.mknod(parent, name, mode, dev);
                node.node_ops = mnt.node_ops;
                node.idbfs_mount = mnt.mount;
                node.memfs_stream_ops = node.stream_ops;
                node.stream_ops = { ...node.stream_ops };
                node.stream_ops.write = (stream, buffer, offset, length, position, canOwn) => {
                    stream.node.isModified = true;
                    return node.memfs_stream_ops.write(stream, buffer, offset, length, position, canOwn);
                };
                node.stream_ops.close = (stream) => {
                    var n = stream.node;
                    if (n.isModified) {
                        IDBFS.queuePersist(n.idbfs_mount);
                        n.isModified = false;
                    }
                    if (n.memfs_stream_ops.close) return n.memfs_stream_ops.close(stream);
                };
                IDBFS.queuePersist(mnt.mount);
                return node;
            };
            mnt.node_ops.rmdir = (...args) => (IDBFS.queuePersist(mnt.mount), memfs_node_ops.rmdir(...args));
            mnt.node_ops.symlink = (...args) => (IDBFS.queuePersist(mnt.mount), memfs_node_ops.symlink(...args));
            mnt.node_ops.unlink = (...args) => (IDBFS.queuePersist(mnt.mount), memfs_node_ops.unlink(...args));
            mnt.node_ops.rename = (...args) => (IDBFS.queuePersist(mnt.mount), memfs_node_ops.rename(...args));
        }
        return mnt;
    },
    syncfs: (mount, populate, callback) => {
        IDBFS.getLocalSet(mount, (err, local) => {
            if (err) return callback(err);
            IDBFS.getRemoteSet(mount, (err, remote) => {
                if (err) return callback(err);
                var src = populate ? remote : local;
                var dst = populate ? local : remote;
                IDBFS.reconcile(src, dst, callback);
            });
        });
    },
    quit: () => {
        for (var value of Object.values(IDBFS.dbs)) {
            value.close();
        }
        IDBFS.dbs = {};
    },
    getDB: (name, callback) => {
        var db = IDBFS.dbs[name];
        if (db) {
            return callback(null, db);
        }
        var req;
        try {
            req = IDBFS.indexedDB().open(name, IDBFS.DB_VERSION);
        } catch (e) {
            return callback(e);
        }
        if (!req) {
            return callback("Unable to connect to IndexedDB");
        }
        req.onupgradeneeded = (e) => {
            var db = e.target.result;
            var transaction = e.target.transaction;
            var fileStore;
            if (db.objectStoreNames.contains(IDBFS.DB_STORE_NAME)) {
                fileStore = transaction.objectStore(IDBFS.DB_STORE_NAME);
            } else {
                fileStore = db.createObjectStore(IDBFS.DB_STORE_NAME);
            }
            if (!fileStore.indexNames.contains("timestamp")) {
                fileStore.createIndex("timestamp", "timestamp", { unique: false });
            }
        };
        req.onsuccess = () => {
            db = req.result;
            IDBFS.dbs[name] = db;
            callback(null, db);
        };
        req.onerror = (e) => {
            callback(e.target.error);
            e.preventDefault();
        };
    },
    getLocalSet: (mount, callback) => {
        var entries = {};
        function isRealDir(p) {
            return p !== "." && p !== "..";
        }
        function toAbsolute(root) {
            return (p) => PATH.join2(root, p);
        }
        var check = FS.readdir(mount.mountpoint).filter(isRealDir).map(toAbsolute(mount.mountpoint));
        while (check.length) {
            var path = check.pop();
            var stat;
            try {
                stat = FS.stat(path);
            } catch (e) {
                return callback(e);
            }
            if (FS.isDir(stat.mode)) {
                check.push(...FS.readdir(path).filter(isRealDir).map(toAbsolute(path)));
            }
            entries[path] = { timestamp: stat.mtime };
        }
        return callback(null, { type: "local", entries });
    },
    getRemoteSet: (mount, callback) => {
        var entries = {};
        IDBFS.getDB(mount.mountpoint, (err, db) => {
            if (err) return callback(err);
            try {
                var transaction = db.transaction([IDBFS.DB_STORE_NAME], "readonly");
                transaction.onerror = (e) => {
                    callback(e.target.error);
                    e.preventDefault();
                };
                var store = transaction.objectStore(IDBFS.DB_STORE_NAME);
                var index = store.index("timestamp");
                index.openKeyCursor().onsuccess = (event) => {
                    var cursor = event.target.result;
                    if (!cursor) {
                        return callback(null, { type: "remote", db, entries });
                    }
                    entries[cursor.primaryKey] = { timestamp: cursor.key };
                    cursor.continue();
                };
            } catch (e) {
                return callback(e);
            }
        });
    },
    loadLocalEntry: (path, callback) => {
        var stat, node;
        try {
            var lookup = FS.lookupPath(path);
            node = lookup.node;
            stat = FS.stat(path);
        } catch (e) {
            return callback(e);
        }
        if (FS.isDir(stat.mode)) {
            return callback(null, { timestamp: stat.mtime, mode: stat.mode });
        } else if (FS.isFile(stat.mode)) {
            node.contents = MEMFS.getFileDataAsTypedArray(node);
            return callback(null, { timestamp: stat.mtime, mode: stat.mode, contents: node.contents });
        } else {
            return callback(new Error("node type not supported"));
        }
    },
    storeLocalEntry: (path, entry, callback) => {
        try {
            if (FS.isDir(entry["mode"])) {
                FS.mkdirTree(path, entry["mode"]);
            } else if (FS.isFile(entry["mode"])) {
                FS.writeFile(path, entry["contents"], { canOwn: true });
            } else {
                return callback(new Error("node type not supported"));
            }
            FS.chmod(path, entry["mode"]);
            FS.utime(path, entry["timestamp"], entry["timestamp"]);
        } catch (e) {
            return callback(e);
        }
        callback(null);
    },
    removeLocalEntry: (path, callback) => {
        try {
            var stat = FS.stat(path);
            if (FS.isDir(stat.mode)) {
                FS.rmdir(path);
            } else if (FS.isFile(stat.mode)) {
                FS.unlink(path);
            }
        } catch (e) {
            return callback(e);
        }
        callback(null);
    },
    loadRemoteEntry: (store, path, callback) => {
        var req = store.get(path);
        req.onsuccess = (event) => callback(null, event.target.result);
        req.onerror = (e) => {
            callback(e.target.error);
            e.preventDefault();
        };
    },
    storeRemoteEntry: (store, path, entry, callback) => {
        try {
            var req = store.put(entry, path);
        } catch (e) {
            callback(e);
            return;
        }
        req.onsuccess = (event) => callback();
        req.onerror = (e) => {
            callback(e.target.error);
            e.preventDefault();
        };
    },
    removeRemoteEntry: (store, path, callback) => {
        var req = store.delete(path);
        req.onsuccess = (event) => callback();
        req.onerror = (e) => {
            callback(e.target.error);
            e.preventDefault();
        };
    },
    reconcile: (src, dst, callback) => {
        var total = 0;
        var create = [];
        for (var [key, e] of Object.entries(src.entries)) {
            var e2 = dst.entries[key];
            if (!e2 || e["timestamp"].getTime() != e2["timestamp"].getTime()) {
                create.push(key);
                total++;
            }
        }
        var remove = [];
        for (var key of Object.keys(dst.entries)) {
            if (!src.entries[key]) {
                remove.push(key);
                total++;
            }
        }
        if (!total) {
            return callback(null);
        }
        var errored = false;
        var db = src.type === "remote" ? src.db : dst.db;
        var transaction = db.transaction([IDBFS.DB_STORE_NAME], "readwrite");
        var store = transaction.objectStore(IDBFS.DB_STORE_NAME);
        function done(err) {
            if (err && !errored) {
                errored = true;
                return callback(err);
            }
        }
        transaction.onerror = transaction.onabort = (e) => {
            done(e.target.error);
            e.preventDefault();
        };
        transaction.oncomplete = (e) => {
            if (!errored) {
                callback(null);
            }
        };
        for (const path of create.sort()) {
            if (dst.type === "local") {
                IDBFS.loadRemoteEntry(store, path, (err, entry) => {
                    if (err) return done(err);
                    IDBFS.storeLocalEntry(path, entry, done);
                });
            } else {
                IDBFS.loadLocalEntry(path, (err, entry) => {
                    if (err) return done(err);
                    IDBFS.storeRemoteEntry(store, path, entry, done);
                });
            }
        }
        for (var path of remove.sort().reverse()) {
            if (dst.type === "local") {
                IDBFS.removeLocalEntry(path, done);
            } else {
                IDBFS.removeRemoteEntry(store, path, done);
            }
        }
    },
};
var asyncLoad = async (url) => {
    var arrayBuffer = await readAsync(url);
    return new Uint8Array(arrayBuffer);
};
var FS_createDataFile = (...args) => FS.createDataFile(...args);
var getUniqueRunDependency = (id) => id;
var preloadPlugins = [];
var FS_handledByPreloadPlugin = async (byteArray, fullname) => {
    if (typeof Browser != "undefined") Browser.init();
    for (var plugin of preloadPlugins) {
        if (plugin["canHandle"](fullname)) {
            return plugin["handle"](byteArray, fullname);
        }
    }
    return byteArray;
};
var FS_preloadFile = async (parent, name, url, canRead, canWrite, dontCreateFile, canOwn, preFinish) => {
    var fullname = name ? PATH_FS.resolve(PATH.join2(parent, name)) : parent;
    var dep = getUniqueRunDependency(`cp ${fullname}`);
    addRunDependency(dep);
    try {
        var byteArray = url;
        if (typeof url == "string") {
            byteArray = await asyncLoad(url);
        }
        byteArray = await FS_handledByPreloadPlugin(byteArray, fullname);
        preFinish?.();
        if (!dontCreateFile) {
            FS_createDataFile(parent, name, byteArray, canRead, canWrite, canOwn);
        }
    } finally {
        removeRunDependency(dep);
    }
};
var FS_createPreloadedFile = (
    parent,
    name,
    url,
    canRead,
    canWrite,
    onload,
    onerror,
    dontCreateFile,
    canOwn,
    preFinish
) => {
    FS_preloadFile(parent, name, url, canRead, canWrite, dontCreateFile, canOwn, preFinish).then(onload).catch(onerror);
};
var FS = {
    root: null,
    mounts: [],
    devices: {},
    streams: [],
    nextInode: 1,
    nameTable: null,
    currentPath: "/",
    initialized: false,
    ignorePermissions: true,
    filesystems: null,
    syncFSRequests: 0,
    ErrnoError: class {
        name = "ErrnoError";
        constructor(errno) {
            this.errno = errno;
        }
    },
    FSStream: class {
        shared = {};
        get object() {
            return this.node;
        }
        set object(val) {
            this.node = val;
        }
        get isRead() {
            return (this.flags & 2097155) !== 1;
        }
        get isWrite() {
            return (this.flags & 2097155) !== 0;
        }
        get isAppend() {
            return this.flags & 1024;
        }
        get flags() {
            return this.shared.flags;
        }
        set flags(val) {
            this.shared.flags = val;
        }
        get position() {
            return this.shared.position;
        }
        set position(val) {
            this.shared.position = val;
        }
    },
    FSNode: class {
        node_ops = {};
        stream_ops = {};
        readMode = 292 | 73;
        writeMode = 146;
        mounted = null;
        constructor(parent, name, mode, rdev) {
            if (!parent) {
                parent = this;
            }
            this.parent = parent;
            this.mount = parent.mount;
            this.id = FS.nextInode++;
            this.name = name;
            this.mode = mode;
            this.rdev = rdev;
            this.atime = this.mtime = this.ctime = Date.now();
        }
        get read() {
            return (this.mode & this.readMode) === this.readMode;
        }
        set read(val) {
            val ? (this.mode |= this.readMode) : (this.mode &= ~this.readMode);
        }
        get write() {
            return (this.mode & this.writeMode) === this.writeMode;
        }
        set write(val) {
            val ? (this.mode |= this.writeMode) : (this.mode &= ~this.writeMode);
        }
        get isFolder() {
            return FS.isDir(this.mode);
        }
        get isDevice() {
            return FS.isChrdev(this.mode);
        }
    },
    lookupPath(path, opts = {}) {
        if (!path) {
            throw new FS.ErrnoError(44);
        }
        opts.follow_mount ??= true;
        if (!PATH.isAbs(path)) {
            path = FS.cwd() + "/" + path;
        }
        linkloop: for (var nlinks = 0; nlinks < 40; nlinks++) {
            var parts = path.split("/").filter((p) => !!p);
            var current = FS.root;
            var current_path = "/";
            for (var i = 0; i < parts.length; i++) {
                var islast = i === parts.length - 1;
                if (islast && opts.parent) {
                    break;
                }
                if (parts[i] === ".") {
                    continue;
                }
                if (parts[i] === "..") {
                    current_path = PATH.dirname(current_path);
                    if (FS.isRoot(current)) {
                        path = current_path + "/" + parts.slice(i + 1).join("/");
                        nlinks--;
                        continue linkloop;
                    } else {
                        current = current.parent;
                    }
                    continue;
                }
                current_path = PATH.join2(current_path, parts[i]);
                try {
                    current = FS.lookupNode(current, parts[i]);
                } catch (e) {
                    if (e?.errno === 44 && islast && opts.noent_okay) {
                        return { path: current_path };
                    }
                    throw e;
                }
                if (FS.isMountpoint(current) && (!islast || opts.follow_mount)) {
                    current = current.mounted.root;
                }
                if (FS.isLink(current.mode) && (!islast || opts.follow)) {
                    if (!current.node_ops.readlink) {
                        throw new FS.ErrnoError(52);
                    }
                    var link = current.node_ops.readlink(current);
                    if (!PATH.isAbs(link)) {
                        link = PATH.dirname(current_path) + "/" + link;
                    }
                    path = link + "/" + parts.slice(i + 1).join("/");
                    continue linkloop;
                }
            }
            return { path: current_path, node: current };
        }
        throw new FS.ErrnoError(32);
    },
    getPath(node) {
        var path;
        while (true) {
            if (FS.isRoot(node)) {
                var mount = node.mount.mountpoint;
                if (!path) return mount;
                return mount[mount.length - 1] !== "/" ? `${mount}/${path}` : mount + path;
            }
            path = path ? `${node.name}/${path}` : node.name;
            node = node.parent;
        }
    },
    hashName(parentid, name) {
        var hash = 0;
        for (var i = 0; i < name.length; i++) {
            hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
        }
        return ((parentid + hash) >>> 0) % FS.nameTable.length;
    },
    hashAddNode(node) {
        var hash = FS.hashName(node.parent.id, node.name);
        node.name_next = FS.nameTable[hash];
        FS.nameTable[hash] = node;
    },
    hashRemoveNode(node) {
        var hash = FS.hashName(node.parent.id, node.name);
        if (FS.nameTable[hash] === node) {
            FS.nameTable[hash] = node.name_next;
        } else {
            var current = FS.nameTable[hash];
            while (current) {
                if (current.name_next === node) {
                    current.name_next = node.name_next;
                    break;
                }
                current = current.name_next;
            }
        }
    },
    lookupNode(parent, name) {
        var errCode = FS.mayLookup(parent);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        var hash = FS.hashName(parent.id, name);
        for (var node = FS.nameTable[hash]; node; node = node.name_next) {
            var nodeName = node.name;
            if (node.parent.id === parent.id && nodeName === name) {
                return node;
            }
        }
        return FS.lookup(parent, name);
    },
    createNode(parent, name, mode, rdev) {
        var node = new FS.FSNode(parent, name, mode, rdev);
        FS.hashAddNode(node);
        return node;
    },
    destroyNode(node) {
        FS.hashRemoveNode(node);
    },
    isRoot(node) {
        return node === node.parent;
    },
    isMountpoint(node) {
        return !!node.mounted;
    },
    isFile(mode) {
        return (mode & 61440) === 32768;
    },
    isDir(mode) {
        return (mode & 61440) === 16384;
    },
    isLink(mode) {
        return (mode & 61440) === 40960;
    },
    isChrdev(mode) {
        return (mode & 61440) === 8192;
    },
    isBlkdev(mode) {
        return (mode & 61440) === 24576;
    },
    isFIFO(mode) {
        return (mode & 61440) === 4096;
    },
    isSocket(mode) {
        return (mode & 49152) === 49152;
    },
    flagsToPermissionString(flag) {
        var perms = ["r", "w", "rw"][flag & 3];
        if (flag & 512) {
            perms += "w";
        }
        return perms;
    },
    nodePermissions(node, perms) {
        if (FS.ignorePermissions) {
            return 0;
        }
        if (perms.includes("r") && !(node.mode & 292)) {
            return 2;
        }
        if (perms.includes("w") && !(node.mode & 146)) {
            return 2;
        }
        if (perms.includes("x") && !(node.mode & 73)) {
            return 2;
        }
        return 0;
    },
    mayLookup(dir) {
        if (!FS.isDir(dir.mode)) return 54;
        var errCode = FS.nodePermissions(dir, "x");
        if (errCode) return errCode;
        if (!dir.node_ops.lookup) return 2;
        return 0;
    },
    mayCreate(dir, name) {
        if (!FS.isDir(dir.mode)) {
            return 54;
        }
        try {
            var node = FS.lookupNode(dir, name);
            return 20;
        } catch (e) {}
        return FS.nodePermissions(dir, "wx");
    },
    mayDelete(dir, name, isdir) {
        var node;
        try {
            node = FS.lookupNode(dir, name);
        } catch (e) {
            return e.errno;
        }
        var errCode = FS.nodePermissions(dir, "wx");
        if (errCode) {
            return errCode;
        }
        if (isdir) {
            if (!FS.isDir(node.mode)) {
                return 54;
            }
            if (FS.isRoot(node) || FS.getPath(node) === FS.cwd()) {
                return 10;
            }
        } else if (FS.isDir(node.mode)) {
            return 31;
        }
        return 0;
    },
    mayOpen(node, flags) {
        if (!node) {
            return 44;
        }
        if (FS.isLink(node.mode)) {
            return 32;
        }
        var mode = FS.flagsToPermissionString(flags);
        if (FS.isDir(node.mode)) {
            if (mode !== "r" || flags & (512 | 64)) {
                return 31;
            }
        }
        return FS.nodePermissions(node, mode);
    },
    checkOpExists(op, err) {
        if (!op) {
            throw new FS.ErrnoError(err);
        }
        return op;
    },
    MAX_OPEN_FDS: 4096,
    nextfd() {
        for (var fd = 0; fd <= FS.MAX_OPEN_FDS; fd++) {
            if (!FS.streams[fd]) {
                return fd;
            }
        }
        throw new FS.ErrnoError(33);
    },
    getStreamChecked(fd) {
        var stream = FS.getStream(fd);
        if (!stream) {
            throw new FS.ErrnoError(8);
        }
        return stream;
    },
    getStream: (fd) => FS.streams[fd],
    createStream(stream, fd = -1) {
        stream = Object.assign(new FS.FSStream(), stream);
        if (fd == -1) {
            fd = FS.nextfd();
        }
        stream.fd = fd;
        FS.streams[fd] = stream;
        return stream;
    },
    closeStream(fd) {
        FS.streams[fd] = null;
    },
    dupStream(origStream, fd = -1) {
        var stream = FS.createStream(origStream, fd);
        stream.stream_ops?.dup?.(stream);
        return stream;
    },
    doSetAttr(stream, node, attr) {
        var setattr = stream?.stream_ops.setattr;
        var arg = setattr ? stream : node;
        setattr ??= node.node_ops.setattr;
        FS.checkOpExists(setattr, 63);
        setattr(arg, attr);
    },
    chrdev_stream_ops: {
        open(stream) {
            var device = FS.getDevice(stream.node.rdev);
            stream.stream_ops = device.stream_ops;
            stream.stream_ops.open?.(stream);
        },
        llseek() {
            throw new FS.ErrnoError(70);
        },
    },
    major: (dev) => dev >> 8,
    minor: (dev) => dev & 255,
    makedev: (ma, mi) => (ma << 8) | mi,
    registerDevice(dev, ops) {
        FS.devices[dev] = { stream_ops: ops };
    },
    getDevice: (dev) => FS.devices[dev],
    getMounts(mount) {
        var mounts = [];
        var check = [mount];
        while (check.length) {
            var m = check.pop();
            mounts.push(m);
            check.push(...m.mounts);
        }
        return mounts;
    },
    syncfs(populate, callback) {
        if (typeof populate == "function") {
            callback = populate;
            populate = false;
        }
        FS.syncFSRequests++;
        if (FS.syncFSRequests > 1) {
            err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
        }
        var mounts = FS.getMounts(FS.root.mount);
        var completed = 0;
        function doCallback(errCode) {
            FS.syncFSRequests--;
            return callback(errCode);
        }
        function done(errCode) {
            if (errCode) {
                if (!done.errored) {
                    done.errored = true;
                    return doCallback(errCode);
                }
                return;
            }
            if (++completed >= mounts.length) {
                doCallback(null);
            }
        }
        for (var mount of mounts) {
            if (mount.type.syncfs) {
                mount.type.syncfs(mount, populate, done);
            } else {
                done(null);
            }
        }
    },
    mount(type, opts, mountpoint) {
        var root = mountpoint === "/";
        var pseudo = !mountpoint;
        var node;
        if (root && FS.root) {
            throw new FS.ErrnoError(10);
        } else if (!root && !pseudo) {
            var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
            mountpoint = lookup.path;
            node = lookup.node;
            if (FS.isMountpoint(node)) {
                throw new FS.ErrnoError(10);
            }
            if (!FS.isDir(node.mode)) {
                throw new FS.ErrnoError(54);
            }
        }
        var mount = { type, opts, mountpoint, mounts: [] };
        var mountRoot = type.mount(mount);
        mountRoot.mount = mount;
        mount.root = mountRoot;
        if (root) {
            FS.root = mountRoot;
        } else if (node) {
            node.mounted = mount;
            if (node.mount) {
                node.mount.mounts.push(mount);
            }
        }
        return mountRoot;
    },
    unmount(mountpoint) {
        var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
        if (!FS.isMountpoint(lookup.node)) {
            throw new FS.ErrnoError(28);
        }
        var node = lookup.node;
        var mount = node.mounted;
        var mounts = FS.getMounts(mount);
        for (var [hash, current] of Object.entries(FS.nameTable)) {
            while (current) {
                var next = current.name_next;
                if (mounts.includes(current.mount)) {
                    FS.destroyNode(current);
                }
                current = next;
            }
        }
        node.mounted = null;
        var idx = node.mount.mounts.indexOf(mount);
        node.mount.mounts.splice(idx, 1);
    },
    lookup(parent, name) {
        return parent.node_ops.lookup(parent, name);
    },
    mknod(path, mode, dev) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        var name = PATH.basename(path);
        if (!name) {
            throw new FS.ErrnoError(28);
        }
        if (name === "." || name === "..") {
            throw new FS.ErrnoError(20);
        }
        var errCode = FS.mayCreate(parent, name);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.mknod) {
            throw new FS.ErrnoError(63);
        }
        return parent.node_ops.mknod(parent, name, mode, dev);
    },
    statfs(path) {
        return FS.statfsNode(FS.lookupPath(path, { follow: true }).node);
    },
    statfsStream(stream) {
        return FS.statfsNode(stream.node);
    },
    statfsNode(node) {
        var rtn = {
            bsize: 4096,
            frsize: 4096,
            blocks: 1e6,
            bfree: 5e5,
            bavail: 5e5,
            files: FS.nextInode,
            ffree: FS.nextInode - 1,
            fsid: 42,
            flags: 2,
            namelen: 255,
        };
        if (node.node_ops.statfs) {
            Object.assign(rtn, node.node_ops.statfs(node.mount.opts.root));
        }
        return rtn;
    },
    create(path, mode = 438) {
        mode &= 4095;
        mode |= 32768;
        return FS.mknod(path, mode, 0);
    },
    mkdir(path, mode = 511) {
        mode &= 511 | 512;
        mode |= 16384;
        return FS.mknod(path, mode, 0);
    },
    mkdirTree(path, mode) {
        var dirs = path.split("/");
        var d = "";
        for (var dir of dirs) {
            if (!dir) continue;
            if (d || PATH.isAbs(path)) d += "/";
            d += dir;
            try {
                FS.mkdir(d, mode);
            } catch (e) {
                if (e.errno != 20) throw e;
            }
        }
    },
    mkdev(path, mode, dev) {
        if (typeof dev == "undefined") {
            dev = mode;
            mode = 438;
        }
        mode |= 8192;
        return FS.mknod(path, mode, dev);
    },
    symlink(oldpath, newpath) {
        if (!PATH_FS.resolve(oldpath)) {
            throw new FS.ErrnoError(44);
        }
        var lookup = FS.lookupPath(newpath, { parent: true });
        var parent = lookup.node;
        if (!parent) {
            throw new FS.ErrnoError(44);
        }
        var newname = PATH.basename(newpath);
        var errCode = FS.mayCreate(parent, newname);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.symlink) {
            throw new FS.ErrnoError(63);
        }
        return parent.node_ops.symlink(parent, newname, oldpath);
    },
    rename(old_path, new_path) {
        var old_dirname = PATH.dirname(old_path);
        var new_dirname = PATH.dirname(new_path);
        var old_name = PATH.basename(old_path);
        var new_name = PATH.basename(new_path);
        var lookup, old_dir, new_dir;
        lookup = FS.lookupPath(old_path, { parent: true });
        old_dir = lookup.node;
        lookup = FS.lookupPath(new_path, { parent: true });
        new_dir = lookup.node;
        if (!old_dir || !new_dir) throw new FS.ErrnoError(44);
        if (old_dir.mount !== new_dir.mount) {
            throw new FS.ErrnoError(75);
        }
        var old_node = FS.lookupNode(old_dir, old_name);
        var relative = PATH_FS.relative(old_path, new_dirname);
        if (relative.charAt(0) !== ".") {
            throw new FS.ErrnoError(28);
        }
        relative = PATH_FS.relative(new_path, old_dirname);
        if (relative.charAt(0) !== ".") {
            throw new FS.ErrnoError(55);
        }
        var new_node;
        try {
            new_node = FS.lookupNode(new_dir, new_name);
        } catch (e) {}
        if (old_node === new_node) {
            return;
        }
        var isdir = FS.isDir(old_node.mode);
        var errCode = FS.mayDelete(old_dir, old_name, isdir);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        errCode = new_node ? FS.mayDelete(new_dir, new_name, isdir) : FS.mayCreate(new_dir, new_name);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        if (!old_dir.node_ops.rename) {
            throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(old_node) || (new_node && FS.isMountpoint(new_node))) {
            throw new FS.ErrnoError(10);
        }
        if (new_dir !== old_dir) {
            errCode = FS.nodePermissions(old_dir, "w");
            if (errCode) {
                throw new FS.ErrnoError(errCode);
            }
        }
        FS.hashRemoveNode(old_node);
        try {
            old_dir.node_ops.rename(old_node, new_dir, new_name);
            old_node.parent = new_dir;
        } catch (e) {
            throw e;
        } finally {
            FS.hashAddNode(old_node);
        }
    },
    rmdir(path) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        var name = PATH.basename(path);
        var node = FS.lookupNode(parent, name);
        var errCode = FS.mayDelete(parent, name, true);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.rmdir) {
            throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(node)) {
            throw new FS.ErrnoError(10);
        }
        parent.node_ops.rmdir(parent, name);
        FS.destroyNode(node);
    },
    readdir(path) {
        var lookup = FS.lookupPath(path, { follow: true });
        var node = lookup.node;
        var readdir = FS.checkOpExists(node.node_ops.readdir, 54);
        return readdir(node);
    },
    unlink(path) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        if (!parent) {
            throw new FS.ErrnoError(44);
        }
        var name = PATH.basename(path);
        var node = FS.lookupNode(parent, name);
        var errCode = FS.mayDelete(parent, name, false);
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.unlink) {
            throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(node)) {
            throw new FS.ErrnoError(10);
        }
        parent.node_ops.unlink(parent, name);
        FS.destroyNode(node);
    },
    readlink(path) {
        var lookup = FS.lookupPath(path);
        var link = lookup.node;
        if (!link) {
            throw new FS.ErrnoError(44);
        }
        if (!link.node_ops.readlink) {
            throw new FS.ErrnoError(28);
        }
        return link.node_ops.readlink(link);
    },
    stat(path, dontFollow) {
        var lookup = FS.lookupPath(path, { follow: !dontFollow });
        var node = lookup.node;
        var getattr = FS.checkOpExists(node.node_ops.getattr, 63);
        return getattr(node);
    },
    fstat(fd) {
        var stream = FS.getStreamChecked(fd);
        var node = stream.node;
        var getattr = stream.stream_ops.getattr;
        var arg = getattr ? stream : node;
        getattr ??= node.node_ops.getattr;
        FS.checkOpExists(getattr, 63);
        return getattr(arg);
    },
    lstat(path) {
        return FS.stat(path, true);
    },
    doChmod(stream, node, mode, dontFollow) {
        FS.doSetAttr(stream, node, { mode: (mode & 4095) | (node.mode & ~4095), ctime: Date.now(), dontFollow });
    },
    chmod(path, mode, dontFollow) {
        var node;
        if (typeof path == "string") {
            var lookup = FS.lookupPath(path, { follow: !dontFollow });
            node = lookup.node;
        } else {
            node = path;
        }
        FS.doChmod(null, node, mode, dontFollow);
    },
    lchmod(path, mode) {
        FS.chmod(path, mode, true);
    },
    fchmod(fd, mode) {
        var stream = FS.getStreamChecked(fd);
        FS.doChmod(stream, stream.node, mode, false);
    },
    doChown(stream, node, dontFollow) {
        FS.doSetAttr(stream, node, { timestamp: Date.now(), dontFollow });
    },
    chown(path, uid, gid, dontFollow) {
        var node;
        if (typeof path == "string") {
            var lookup = FS.lookupPath(path, { follow: !dontFollow });
            node = lookup.node;
        } else {
            node = path;
        }
        FS.doChown(null, node, dontFollow);
    },
    lchown(path, uid, gid) {
        FS.chown(path, uid, gid, true);
    },
    fchown(fd, uid, gid) {
        var stream = FS.getStreamChecked(fd);
        FS.doChown(stream, stream.node, false);
    },
    doTruncate(stream, node, len) {
        if (FS.isDir(node.mode)) {
            throw new FS.ErrnoError(31);
        }
        if (!FS.isFile(node.mode)) {
            throw new FS.ErrnoError(28);
        }
        var errCode = FS.nodePermissions(node, "w");
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        FS.doSetAttr(stream, node, { size: len, timestamp: Date.now() });
    },
    truncate(path, len) {
        if (len < 0) {
            throw new FS.ErrnoError(28);
        }
        var node;
        if (typeof path == "string") {
            var lookup = FS.lookupPath(path, { follow: true });
            node = lookup.node;
        } else {
            node = path;
        }
        FS.doTruncate(null, node, len);
    },
    ftruncate(fd, len) {
        var stream = FS.getStreamChecked(fd);
        if (len < 0 || (stream.flags & 2097155) === 0) {
            throw new FS.ErrnoError(28);
        }
        FS.doTruncate(stream, stream.node, len);
    },
    utime(path, atime, mtime) {
        var lookup = FS.lookupPath(path, { follow: true });
        var node = lookup.node;
        var setattr = FS.checkOpExists(node.node_ops.setattr, 63);
        setattr(node, { atime, mtime });
    },
    open(path, flags, mode = 438) {
        if (path === "") {
            throw new FS.ErrnoError(44);
        }
        flags = typeof flags == "string" ? FS_modeStringToFlags(flags) : flags;
        if (flags & 64) {
            mode = (mode & 4095) | 32768;
        } else {
            mode = 0;
        }
        var node;
        var isDirPath;
        if (typeof path == "object") {
            node = path;
        } else {
            isDirPath = path.endsWith("/");
            var lookup = FS.lookupPath(path, { follow: !(flags & 131072), noent_okay: true });
            node = lookup.node;
            path = lookup.path;
        }
        var created = false;
        if (flags & 64) {
            if (node) {
                if (flags & 128) {
                    throw new FS.ErrnoError(20);
                }
            } else if (isDirPath) {
                throw new FS.ErrnoError(31);
            } else {
                node = FS.mknod(path, mode | 511, 0);
                created = true;
            }
        }
        if (!node) {
            throw new FS.ErrnoError(44);
        }
        if (FS.isChrdev(node.mode)) {
            flags &= ~512;
        }
        if (flags & 65536 && !FS.isDir(node.mode)) {
            throw new FS.ErrnoError(54);
        }
        if (!created) {
            var errCode = FS.mayOpen(node, flags);
            if (errCode) {
                throw new FS.ErrnoError(errCode);
            }
        }
        if (flags & 512 && !created) {
            FS.truncate(node, 0);
        }
        flags &= ~(128 | 512 | 131072);
        var stream = FS.createStream({
            node,
            path: FS.getPath(node),
            flags,
            seekable: true,
            position: 0,
            stream_ops: node.stream_ops,
            ungotten: [],
            error: false,
        });
        if (stream.stream_ops.open) {
            stream.stream_ops.open(stream);
        }
        if (created) {
            FS.chmod(node, mode & 511);
        }
        return stream;
    },
    close(stream) {
        if (FS.isClosed(stream)) {
            throw new FS.ErrnoError(8);
        }
        if (stream.getdents) stream.getdents = null;
        try {
            if (stream.stream_ops.close) {
                stream.stream_ops.close(stream);
            }
        } catch (e) {
            throw e;
        } finally {
            FS.closeStream(stream.fd);
        }
        stream.fd = null;
    },
    isClosed(stream) {
        return stream.fd === null;
    },
    llseek(stream, offset, whence) {
        if (FS.isClosed(stream)) {
            throw new FS.ErrnoError(8);
        }
        if (!stream.seekable || !stream.stream_ops.llseek) {
            throw new FS.ErrnoError(70);
        }
        if (whence != 0 && whence != 1 && whence != 2) {
            throw new FS.ErrnoError(28);
        }
        stream.position = stream.stream_ops.llseek(stream, offset, whence);
        stream.ungotten = [];
        return stream.position;
    },
    read(stream, buffer, offset, length, position) {
        if (length < 0 || position < 0) {
            throw new FS.ErrnoError(28);
        }
        if (FS.isClosed(stream)) {
            throw new FS.ErrnoError(8);
        }
        if ((stream.flags & 2097155) === 1) {
            throw new FS.ErrnoError(8);
        }
        if (FS.isDir(stream.node.mode)) {
            throw new FS.ErrnoError(31);
        }
        if (!stream.stream_ops.read) {
            throw new FS.ErrnoError(28);
        }
        var seeking = typeof position != "undefined";
        if (!seeking) {
            position = stream.position;
        } else if (!stream.seekable) {
            throw new FS.ErrnoError(70);
        }
        var bytesRead = stream.stream_ops.read(stream, buffer, offset, length, position);
        if (!seeking) stream.position += bytesRead;
        return bytesRead;
    },
    write(stream, buffer, offset, length, position, canOwn) {
        if (length < 0 || position < 0) {
            throw new FS.ErrnoError(28);
        }
        if (FS.isClosed(stream)) {
            throw new FS.ErrnoError(8);
        }
        if ((stream.flags & 2097155) === 0) {
            throw new FS.ErrnoError(8);
        }
        if (FS.isDir(stream.node.mode)) {
            throw new FS.ErrnoError(31);
        }
        if (!stream.stream_ops.write) {
            throw new FS.ErrnoError(28);
        }
        if (stream.seekable && stream.flags & 1024) {
            FS.llseek(stream, 0, 2);
        }
        var seeking = typeof position != "undefined";
        if (!seeking) {
            position = stream.position;
        } else if (!stream.seekable) {
            throw new FS.ErrnoError(70);
        }
        var bytesWritten = stream.stream_ops.write(stream, buffer, offset, length, position, canOwn);
        if (!seeking) stream.position += bytesWritten;
        return bytesWritten;
    },
    mmap(stream, length, position, prot, flags) {
        if ((prot & 2) !== 0 && (flags & 2) === 0 && (stream.flags & 2097155) !== 2) {
            throw new FS.ErrnoError(2);
        }
        if ((stream.flags & 2097155) === 1) {
            throw new FS.ErrnoError(2);
        }
        if (!stream.stream_ops.mmap) {
            throw new FS.ErrnoError(43);
        }
        if (!length) {
            throw new FS.ErrnoError(28);
        }
        return stream.stream_ops.mmap(stream, length, position, prot, flags);
    },
    msync(stream, buffer, offset, length, mmapFlags) {
        if (!stream.stream_ops.msync) {
            return 0;
        }
        return stream.stream_ops.msync(stream, buffer, offset, length, mmapFlags);
    },
    ioctl(stream, cmd, arg) {
        if (!stream.stream_ops.ioctl) {
            throw new FS.ErrnoError(59);
        }
        return stream.stream_ops.ioctl(stream, cmd, arg);
    },
    readFile(path, opts = {}) {
        opts.flags = opts.flags || 0;
        opts.encoding = opts.encoding || "binary";
        if (opts.encoding !== "utf8" && opts.encoding !== "binary") {
            abort(`Invalid encoding type "${opts.encoding}"`);
        }
        var stream = FS.open(path, opts.flags);
        var stat = FS.stat(path);
        var length = stat.size;
        var buf = new Uint8Array(length);
        FS.read(stream, buf, 0, length, 0);
        if (opts.encoding === "utf8") {
            buf = UTF8ArrayToString(buf);
        }
        FS.close(stream);
        return buf;
    },
    writeFile(path, data, opts = {}) {
        opts.flags = opts.flags || 577;
        var stream = FS.open(path, opts.flags, opts.mode);
        if (typeof data == "string") {
            data = new Uint8Array(intArrayFromString(data, true));
        }
        if (ArrayBuffer.isView(data)) {
            FS.write(stream, data, 0, data.byteLength, undefined, opts.canOwn);
        } else {
            abort("Unsupported data type");
        }
        FS.close(stream);
    },
    cwd: () => FS.currentPath,
    chdir(path) {
        var lookup = FS.lookupPath(path, { follow: true });
        if (lookup.node === null) {
            throw new FS.ErrnoError(44);
        }
        if (!FS.isDir(lookup.node.mode)) {
            throw new FS.ErrnoError(54);
        }
        var errCode = FS.nodePermissions(lookup.node, "x");
        if (errCode) {
            throw new FS.ErrnoError(errCode);
        }
        FS.currentPath = lookup.path;
    },
    createDefaultDirectories() {
        FS.mkdir("/tmp");
        FS.mkdir("/home");
        FS.mkdir("/home/web_user");
    },
    createDefaultDevices() {
        FS.mkdir("/dev");
        FS.registerDevice(FS.makedev(1, 3), {
            read: () => 0,
            write: (stream, buffer, offset, length, pos) => length,
            llseek: () => 0,
        });
        FS.mkdev("/dev/null", FS.makedev(1, 3));
        TTY.register(FS.makedev(5, 0), TTY.default_tty_ops);
        TTY.register(FS.makedev(6, 0), TTY.default_tty1_ops);
        FS.mkdev("/dev/tty", FS.makedev(5, 0));
        FS.mkdev("/dev/tty1", FS.makedev(6, 0));
        var randomBuffer = new Uint8Array(1024),
            randomLeft = 0;
        var randomByte = () => {
            if (randomLeft === 0) {
                randomFill(randomBuffer);
                randomLeft = randomBuffer.byteLength;
            }
            return randomBuffer[--randomLeft];
        };
        FS.createDevice("/dev", "random", randomByte);
        FS.createDevice("/dev", "urandom", randomByte);
        FS.mkdir("/dev/shm");
        FS.mkdir("/dev/shm/tmp");
    },
    createSpecialDirectories() {
        FS.mkdir("/proc");
        var proc_self = FS.mkdir("/proc/self");
        FS.mkdir("/proc/self/fd");
        FS.mount(
            {
                mount() {
                    var node = FS.createNode(proc_self, "fd", 16895, 73);
                    node.stream_ops = { llseek: MEMFS.stream_ops.llseek };
                    node.node_ops = {
                        lookup(parent, name) {
                            var fd = +name;
                            var stream = FS.getStreamChecked(fd);
                            var ret = {
                                parent: null,
                                mount: { mountpoint: "fake" },
                                node_ops: { readlink: () => stream.path },
                                id: fd + 1,
                            };
                            ret.parent = ret;
                            return ret;
                        },
                        readdir() {
                            return Array.from(FS.streams.entries())
                                .filter(([k, v]) => v)
                                .map(([k, v]) => k.toString());
                        },
                    };
                    return node;
                },
            },
            {},
            "/proc/self/fd"
        );
    },
    createStandardStreams(input, output, error) {
        if (input) {
            FS.createDevice("/dev", "stdin", input);
        } else {
            FS.symlink("/dev/tty", "/dev/stdin");
        }
        if (output) {
            FS.createDevice("/dev", "stdout", null, output);
        } else {
            FS.symlink("/dev/tty", "/dev/stdout");
        }
        if (error) {
            FS.createDevice("/dev", "stderr", null, error);
        } else {
            FS.symlink("/dev/tty1", "/dev/stderr");
        }
        var stdin = FS.open("/dev/stdin", 0);
        var stdout = FS.open("/dev/stdout", 1);
        var stderr = FS.open("/dev/stderr", 1);
    },
    staticInit() {
        FS.nameTable = new Array(4096);
        FS.mount(MEMFS, {}, "/");
        FS.createDefaultDirectories();
        FS.createDefaultDevices();
        FS.createSpecialDirectories();
        FS.filesystems = { MEMFS, IDBFS };
    },
    init(input, output, error) {
        FS.initialized = true;
        input ??= Module["stdin"];
        output ??= Module["stdout"];
        error ??= Module["stderr"];
        FS.createStandardStreams(input, output, error);
    },
    quit() {
        FS.initialized = false;
        for (var stream of FS.streams) {
            if (stream) {
                FS.close(stream);
            }
        }
    },
    findObject(path, dontResolveLastLink) {
        var ret = FS.analyzePath(path, dontResolveLastLink);
        if (!ret.exists) {
            return null;
        }
        return ret.object;
    },
    analyzePath(path, dontResolveLastLink) {
        try {
            var lookup = FS.lookupPath(path, { follow: !dontResolveLastLink });
            path = lookup.path;
        } catch (e) {}
        var ret = {
            isRoot: false,
            exists: false,
            error: 0,
            name: null,
            path: null,
            object: null,
            parentExists: false,
            parentPath: null,
            parentObject: null,
        };
        try {
            var lookup = FS.lookupPath(path, { parent: true });
            ret.parentExists = true;
            ret.parentPath = lookup.path;
            ret.parentObject = lookup.node;
            ret.name = PATH.basename(path);
            lookup = FS.lookupPath(path, { follow: !dontResolveLastLink });
            ret.exists = true;
            ret.path = lookup.path;
            ret.object = lookup.node;
            ret.name = lookup.node.name;
            ret.isRoot = lookup.path === "/";
        } catch (e) {
            ret.error = e.errno;
        }
        return ret;
    },
    createPath(parent, path, canRead, canWrite) {
        parent = typeof parent == "string" ? parent : FS.getPath(parent);
        var parts = path.split("/").reverse();
        while (parts.length) {
            var part = parts.pop();
            if (!part) continue;
            var current = PATH.join2(parent, part);
            try {
                FS.mkdir(current);
            } catch (e) {
                if (e.errno != 20) throw e;
            }
            parent = current;
        }
        return current;
    },
    createFile(parent, name, properties, canRead, canWrite) {
        var path = PATH.join2(typeof parent == "string" ? parent : FS.getPath(parent), name);
        var mode = FS_getMode(canRead, canWrite);
        return FS.create(path, mode);
    },
    createDataFile(parent, name, data, canRead, canWrite, canOwn) {
        var path = name;
        if (parent) {
            parent = typeof parent == "string" ? parent : FS.getPath(parent);
            path = name ? PATH.join2(parent, name) : parent;
        }
        var mode = FS_getMode(canRead, canWrite);
        var node = FS.create(path, mode);
        if (data) {
            if (typeof data == "string") {
                var arr = new Array(data.length);
                for (var i = 0, len = data.length; i < len; ++i) arr[i] = data.charCodeAt(i);
                data = arr;
            }
            FS.chmod(node, mode | 146);
            var stream = FS.open(node, 577);
            FS.write(stream, data, 0, data.length, 0, canOwn);
            FS.close(stream);
            FS.chmod(node, mode);
        }
    },
    createDevice(parent, name, input, output) {
        var path = PATH.join2(typeof parent == "string" ? parent : FS.getPath(parent), name);
        var mode = FS_getMode(!!input, !!output);
        FS.createDevice.major ??= 64;
        var dev = FS.makedev(FS.createDevice.major++, 0);
        FS.registerDevice(dev, {
            open(stream) {
                stream.seekable = false;
            },
            close(stream) {
                if (output?.buffer?.length) {
                    output(10);
                }
            },
            read(stream, buffer, offset, length, pos) {
                var bytesRead = 0;
                for (var i = 0; i < length; i++) {
                    var result;
                    try {
                        result = input();
                    } catch (e) {
                        throw new FS.ErrnoError(29);
                    }
                    if (result === undefined && bytesRead === 0) {
                        throw new FS.ErrnoError(6);
                    }
                    if (result === null || result === undefined) break;
                    bytesRead++;
                    buffer[offset + i] = result;
                }
                if (bytesRead) {
                    stream.node.atime = Date.now();
                }
                return bytesRead;
            },
            write(stream, buffer, offset, length, pos) {
                for (var i = 0; i < length; i++) {
                    try {
                        output(buffer[offset + i]);
                    } catch (e) {
                        throw new FS.ErrnoError(29);
                    }
                }
                if (length) {
                    stream.node.mtime = stream.node.ctime = Date.now();
                }
                return i;
            },
        });
        return FS.mkdev(path, mode, dev);
    },
    forceLoadFile(obj) {
        if (obj.isDevice || obj.isFolder || obj.link || obj.contents) return true;
        if (globalThis.XMLHttpRequest) {
            abort(
                "Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread."
            );
        } else {
            try {
                obj.contents = readBinary(obj.url);
            } catch (e) {
                throw new FS.ErrnoError(29);
            }
        }
    },
    createLazyFile(parent, name, url, canRead, canWrite) {
        class LazyUint8Array {
            lengthKnown = false;
            chunks = [];
            get(idx) {
                if (idx > this.length - 1 || idx < 0) {
                    return undefined;
                }
                var chunkOffset = idx % this.chunkSize;
                var chunkNum = (idx / this.chunkSize) | 0;
                return this.getter(chunkNum)[chunkOffset];
            }
            setDataGetter(getter) {
                this.getter = getter;
            }
            cacheLength() {
                var xhr = new XMLHttpRequest();
                xhr.open("HEAD", url, false);
                xhr.send(null);
                if (!((xhr.status >= 200 && xhr.status < 300) || xhr.status === 304))
                    abort("Couldn't load " + url + ". Status: " + xhr.status);
                var datalength = Number(xhr.getResponseHeader("Content-length"));
                var header;
                var hasByteServing = (header = xhr.getResponseHeader("Accept-Ranges")) && header === "bytes";
                var usesGzip = (header = xhr.getResponseHeader("Content-Encoding")) && header === "gzip";
                var chunkSize = 1024 * 1024;
                if (!hasByteServing) chunkSize = datalength;
                var doXHR = (from, to) => {
                    if (from > to) abort("invalid range (" + from + ", " + to + ") or no bytes requested!");
                    if (to > datalength - 1) abort("only " + datalength + " bytes available! programmer error!");
                    var xhr = new XMLHttpRequest();
                    xhr.open("GET", url, false);
                    if (datalength !== chunkSize) xhr.setRequestHeader("Range", "bytes=" + from + "-" + to);
                    xhr.responseType = "arraybuffer";
                    if (xhr.overrideMimeType) {
                        xhr.overrideMimeType("text/plain; charset=x-user-defined");
                    }
                    xhr.send(null);
                    if (!((xhr.status >= 200 && xhr.status < 300) || xhr.status === 304))
                        abort("Couldn't load " + url + ". Status: " + xhr.status);
                    if (xhr.response !== undefined) {
                        return new Uint8Array(xhr.response || []);
                    }
                    return intArrayFromString(xhr.responseText || "", true);
                };
                var lazyArray = this;
                lazyArray.setDataGetter((chunkNum) => {
                    var start = chunkNum * chunkSize;
                    var end = (chunkNum + 1) * chunkSize - 1;
                    end = Math.min(end, datalength - 1);
                    if (typeof lazyArray.chunks[chunkNum] == "undefined") {
                        lazyArray.chunks[chunkNum] = doXHR(start, end);
                    }
                    if (typeof lazyArray.chunks[chunkNum] == "undefined") abort("doXHR failed!");
                    return lazyArray.chunks[chunkNum];
                });
                if (usesGzip || !datalength) {
                    chunkSize = datalength = 1;
                    datalength = this.getter(0).length;
                    chunkSize = datalength;
                    out("LazyFiles on gzip forces download of the whole file when length is accessed");
                }
                this._length = datalength;
                this._chunkSize = chunkSize;
                this.lengthKnown = true;
            }
            get length() {
                if (!this.lengthKnown) {
                    this.cacheLength();
                }
                return this._length;
            }
            get chunkSize() {
                if (!this.lengthKnown) {
                    this.cacheLength();
                }
                return this._chunkSize;
            }
        }
        if (globalThis.XMLHttpRequest) {
            if (!ENVIRONMENT_IS_WORKER)
                abort(
                    "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc"
                );
            var lazyArray = new LazyUint8Array();
            var properties = { isDevice: false, contents: lazyArray };
        } else {
            var properties = { isDevice: false, url };
        }
        var node = FS.createFile(parent, name, properties, canRead, canWrite);
        if (properties.contents) {
            node.contents = properties.contents;
        } else if (properties.url) {
            node.contents = null;
            node.url = properties.url;
        }
        Object.defineProperties(node, {
            usedBytes: {
                get: function () {
                    return this.contents.length;
                },
            },
        });
        var stream_ops = {};
        for (const [key, fn] of Object.entries(node.stream_ops)) {
            stream_ops[key] = (...args) => {
                FS.forceLoadFile(node);
                return fn(...args);
            };
        }
        function writeChunks(stream, buffer, offset, length, position) {
            var contents = stream.node.contents;
            if (position >= contents.length) return 0;
            var size = Math.min(contents.length - position, length);
            if (contents.slice) {
                for (var i = 0; i < size; i++) {
                    buffer[offset + i] = contents[position + i];
                }
            } else {
                for (var i = 0; i < size; i++) {
                    buffer[offset + i] = contents.get(position + i);
                }
            }
            return size;
        }
        stream_ops.read = (stream, buffer, offset, length, position) => {
            FS.forceLoadFile(node);
            return writeChunks(stream, buffer, offset, length, position);
        };
        stream_ops.mmap = (stream, length, position, prot, flags) => {
            FS.forceLoadFile(node);
            var ptr = mmapAlloc(length);
            if (!ptr) {
                throw new FS.ErrnoError(48);
            }
            writeChunks(stream, HEAP8, ptr, length, position);
            return { ptr, allocated: true };
        };
        node.stream_ops = stream_ops;
        return node;
    },
};
var SOCKFS = {
    websocketArgs: {},
    callbacks: {},
    on(event, callback) {
        SOCKFS.callbacks[event] = callback;
    },
    emit(event, param) {
        SOCKFS.callbacks[event]?.(param);
    },
    mount(mount) {
        SOCKFS.websocketArgs = Module["websocket"] || {};
        (Module["websocket"] ??= {})["on"] = SOCKFS.on;
        return FS.createNode(null, "/", 16895, 0);
    },
    createSocket(family, type, protocol) {
        if (family != 2) {
            throw new FS.ErrnoError(5);
        }
        type &= ~526336;
        if (type != 1 && type != 2) {
            throw new FS.ErrnoError(28);
        }
        var streaming = type == 1;
        if (streaming && protocol && protocol != 6) {
            throw new FS.ErrnoError(66);
        }
        var sock = {
            family,
            type,
            protocol,
            server: null,
            error: null,
            peers: {},
            pending: [],
            recv_queue: [],
            sock_ops: SOCKFS.websocket_sock_ops,
        };
        var name = SOCKFS.nextname();
        var node = FS.createNode(SOCKFS.root, name, 49152, 0);
        node.sock = sock;
        var stream = FS.createStream({ path: name, node, flags: 2, seekable: false, stream_ops: SOCKFS.stream_ops });
        sock.stream = stream;
        return sock;
    },
    getSocket(fd) {
        var stream = FS.getStream(fd);
        if (!stream || !FS.isSocket(stream.node.mode)) {
            return null;
        }
        return stream.node.sock;
    },
    stream_ops: {
        poll(stream) {
            var sock = stream.node.sock;
            return sock.sock_ops.poll(sock);
        },
        ioctl(stream, request, varargs) {
            var sock = stream.node.sock;
            return sock.sock_ops.ioctl(sock, request, varargs);
        },
        read(stream, buffer, offset, length, position) {
            var sock = stream.node.sock;
            var msg = sock.sock_ops.recvmsg(sock, length);
            if (!msg) {
                return 0;
            }
            buffer.set(msg.buffer, offset);
            return msg.buffer.length;
        },
        write(stream, buffer, offset, length, position) {
            var sock = stream.node.sock;
            return sock.sock_ops.sendmsg(sock, buffer, offset, length);
        },
        close(stream) {
            var sock = stream.node.sock;
            sock.sock_ops.close(sock);
        },
    },
    nextname() {
        if (!SOCKFS.nextname.current) {
            SOCKFS.nextname.current = 0;
        }
        return `socket[${SOCKFS.nextname.current++}]`;
    },
    websocket_sock_ops: {
        createPeer(sock, addr, port) {
            var ws;
            if (typeof addr == "object") {
                ws = addr;
                addr = null;
                port = null;
            }
            if (ws) {
                if (ws._socket) {
                    addr = ws._socket.remoteAddress;
                    port = ws._socket.remotePort;
                } else {
                    var result = /ws[s]?:\/\/([^:]+):(\d+)/.exec(ws.url);
                    if (!result) {
                        throw new Error("WebSocket URL must be in the format ws(s)://address:port");
                    }
                    addr = result[1];
                    port = parseInt(result[2], 10);
                }
            } else {
                try {
                    var url = "ws://".replace("#", "//");
                    var subProtocols = "binary";
                    var opts = undefined;
                    if (SOCKFS.websocketArgs["url"]) {
                        url = SOCKFS.websocketArgs["url"];
                    }
                    if (SOCKFS.websocketArgs["subprotocol"]) {
                        subProtocols = SOCKFS.websocketArgs["subprotocol"];
                    } else if (SOCKFS.websocketArgs["subprotocol"] === null) {
                        subProtocols = "null";
                    }
                    if (url === "ws://" || url === "wss://") {
                        var parts = addr.split("/");
                        url = url + parts[0] + ":" + port + "/" + parts.slice(1).join("/");
                    }
                    if (subProtocols !== "null") {
                        subProtocols = subProtocols.replace(/^ +| +$/g, "").split(/ *, */);
                        opts = subProtocols;
                    }
                    var WebSocketConstructor;
                    if (ENVIRONMENT_IS_NODE) {
                        WebSocketConstructor = require("ws");
                    } else {
                        WebSocketConstructor = WebSocket;
                    }
                    ws = new WebSocketConstructor(url, opts);
                    ws.binaryType = "arraybuffer";
                } catch (e) {
                    throw new FS.ErrnoError(23);
                }
            }
            var peer = { addr, port, socket: ws, msg_send_queue: [] };
            SOCKFS.websocket_sock_ops.addPeer(sock, peer);
            SOCKFS.websocket_sock_ops.handlePeerEvents(sock, peer);
            if (sock.type === 2 && typeof sock.sport != "undefined") {
                peer.msg_send_queue.push(
                    new Uint8Array([
                        255,
                        255,
                        255,
                        255,
                        "p".charCodeAt(0),
                        "o".charCodeAt(0),
                        "r".charCodeAt(0),
                        "t".charCodeAt(0),
                        (sock.sport & 65280) >> 8,
                        sock.sport & 255,
                    ])
                );
            }
            return peer;
        },
        getPeer(sock, addr, port) {
            return sock.peers[addr + ":" + port];
        },
        addPeer(sock, peer) {
            sock.peers[peer.addr + ":" + peer.port] = peer;
        },
        removePeer(sock, peer) {
            delete sock.peers[peer.addr + ":" + peer.port];
        },
        handlePeerEvents(sock, peer) {
            var first = true;
            var handleOpen = function () {
                sock.connecting = false;
                SOCKFS.emit("open", sock.stream.fd);
                try {
                    var queued = peer.msg_send_queue.shift();
                    while (queued) {
                        peer.socket.send(queued);
                        queued = peer.msg_send_queue.shift();
                    }
                } catch (e) {
                    peer.socket.close();
                }
            };
            function handleMessage(data) {
                if (typeof data == "string") {
                    var encoder = new TextEncoder();
                    data = encoder.encode(data);
                } else {
                    if (data.byteLength == 0) {
                        return;
                    }
                    data = new Uint8Array(data);
                }
                var wasfirst = first;
                first = false;
                if (
                    wasfirst &&
                    data.length === 10 &&
                    data[0] === 255 &&
                    data[1] === 255 &&
                    data[2] === 255 &&
                    data[3] === 255 &&
                    data[4] === "p".charCodeAt(0) &&
                    data[5] === "o".charCodeAt(0) &&
                    data[6] === "r".charCodeAt(0) &&
                    data[7] === "t".charCodeAt(0)
                ) {
                    var newport = (data[8] << 8) | data[9];
                    SOCKFS.websocket_sock_ops.removePeer(sock, peer);
                    peer.port = newport;
                    SOCKFS.websocket_sock_ops.addPeer(sock, peer);
                    return;
                }
                sock.recv_queue.push({ addr: peer.addr, port: peer.port, data });
                SOCKFS.emit("message", sock.stream.fd);
            }
            if (ENVIRONMENT_IS_NODE) {
                peer.socket.on("open", handleOpen);
                peer.socket.on("message", function (data, isBinary) {
                    if (!isBinary) {
                        return;
                    }
                    handleMessage(new Uint8Array(data).buffer);
                });
                peer.socket.on("close", function () {
                    SOCKFS.emit("close", sock.stream.fd);
                });
                peer.socket.on("error", function (error) {
                    sock.error = 14;
                    SOCKFS.emit("error", [sock.stream.fd, sock.error, "ECONNREFUSED: Connection refused"]);
                });
            } else {
                peer.socket.onopen = handleOpen;
                peer.socket.onclose = function () {
                    SOCKFS.emit("close", sock.stream.fd);
                };
                peer.socket.onmessage = function peer_socket_onmessage(event) {
                    handleMessage(event.data);
                };
                peer.socket.onerror = function (error) {
                    sock.error = 14;
                    SOCKFS.emit("error", [sock.stream.fd, sock.error, "ECONNREFUSED: Connection refused"]);
                };
            }
        },
        poll(sock) {
            if (sock.type === 1 && sock.server) {
                return sock.pending.length ? 64 | 1 : 0;
            }
            var mask = 0;
            var dest = sock.type === 1 ? SOCKFS.websocket_sock_ops.getPeer(sock, sock.daddr, sock.dport) : null;
            if (
                sock.recv_queue.length ||
                !dest ||
                (dest && dest.socket.readyState === dest.socket.CLOSING) ||
                (dest && dest.socket.readyState === dest.socket.CLOSED)
            ) {
                mask |= 64 | 1;
            }
            if (!dest || (dest && dest.socket.readyState === dest.socket.OPEN)) {
                mask |= 4;
            }
            if (
                (dest && dest.socket.readyState === dest.socket.CLOSING) ||
                (dest && dest.socket.readyState === dest.socket.CLOSED)
            ) {
                if (sock.connecting) {
                    mask |= 4;
                } else {
                    mask |= 16;
                }
            }
            return mask;
        },
        ioctl(sock, request, arg) {
            switch (request) {
                case 21531:
                    var bytes = 0;
                    if (sock.recv_queue.length) {
                        bytes = sock.recv_queue[0].data.length;
                    }
                    HEAP32[arg >> 2] = bytes;
                    return 0;
                case 21537:
                    var on = HEAP32[arg >> 2];
                    if (on) {
                        sock.stream.flags |= 2048;
                    } else {
                        sock.stream.flags &= ~2048;
                    }
                    return 0;
                default:
                    return 28;
            }
        },
        close(sock) {
            if (sock.server) {
                try {
                    sock.server.close();
                } catch (e) {}
                sock.server = null;
            }
            for (var peer of Object.values(sock.peers)) {
                try {
                    peer.socket.close();
                } catch (e) {}
                SOCKFS.websocket_sock_ops.removePeer(sock, peer);
            }
            return 0;
        },
        bind(sock, addr, port) {
            if (typeof sock.saddr != "undefined" || typeof sock.sport != "undefined") {
                throw new FS.ErrnoError(28);
            }
            sock.saddr = addr;
            sock.sport = port;
            if (sock.type === 2) {
                if (sock.server) {
                    sock.server.close();
                    sock.server = null;
                }
                try {
                    sock.sock_ops.listen(sock, 0);
                } catch (e) {
                    if (!(e.name === "ErrnoError")) throw e;
                    if (e.errno !== 138) throw e;
                }
            }
        },
        connect(sock, addr, port) {
            if (sock.server) {
                throw new FS.ErrnoError(138);
            }
            if (typeof sock.daddr != "undefined" && typeof sock.dport != "undefined") {
                var dest = SOCKFS.websocket_sock_ops.getPeer(sock, sock.daddr, sock.dport);
                if (dest) {
                    if (dest.socket.readyState === dest.socket.CONNECTING) {
                        throw new FS.ErrnoError(7);
                    } else {
                        throw new FS.ErrnoError(30);
                    }
                }
            }
            var peer = SOCKFS.websocket_sock_ops.createPeer(sock, addr, port);
            sock.daddr = peer.addr;
            sock.dport = peer.port;
            sock.connecting = true;
        },
        listen(sock, backlog) {
            if (!ENVIRONMENT_IS_NODE) {
                throw new FS.ErrnoError(138);
            }
            if (sock.server) {
                throw new FS.ErrnoError(28);
            }
            var WebSocketServer = require("ws").Server;
            var host = sock.saddr;
            sock.server = new WebSocketServer({ host, port: sock.sport });
            SOCKFS.emit("listen", sock.stream.fd);
            sock.server.on("connection", function (ws) {
                if (sock.type === 1) {
                    var newsock = SOCKFS.createSocket(sock.family, sock.type, sock.protocol);
                    var peer = SOCKFS.websocket_sock_ops.createPeer(newsock, ws);
                    newsock.daddr = peer.addr;
                    newsock.dport = peer.port;
                    sock.pending.push(newsock);
                    SOCKFS.emit("connection", newsock.stream.fd);
                } else {
                    SOCKFS.websocket_sock_ops.createPeer(sock, ws);
                    SOCKFS.emit("connection", sock.stream.fd);
                }
            });
            sock.server.on("close", function () {
                SOCKFS.emit("close", sock.stream.fd);
                sock.server = null;
            });
            sock.server.on("error", function (error) {
                sock.error = 23;
                SOCKFS.emit("error", [sock.stream.fd, sock.error, "EHOSTUNREACH: Host is unreachable"]);
            });
        },
        accept(listensock) {
            if (!listensock.server || !listensock.pending.length) {
                throw new FS.ErrnoError(28);
            }
            var newsock = listensock.pending.shift();
            newsock.stream.flags = listensock.stream.flags;
            return newsock;
        },
        getname(sock, peer) {
            var addr, port;
            if (peer) {
                if (sock.daddr === undefined || sock.dport === undefined) {
                    throw new FS.ErrnoError(53);
                }
                addr = sock.daddr;
                port = sock.dport;
            } else {
                addr = sock.saddr || 0;
                port = sock.sport || 0;
            }
            return { addr, port };
        },
        sendmsg(sock, buffer, offset, length, addr, port) {
            if (sock.type === 2) {
                if (addr === undefined || port === undefined) {
                    addr = sock.daddr;
                    port = sock.dport;
                }
                if (addr === undefined || port === undefined) {
                    throw new FS.ErrnoError(17);
                }
            } else {
                addr = sock.daddr;
                port = sock.dport;
            }
            var dest = SOCKFS.websocket_sock_ops.getPeer(sock, addr, port);
            if (sock.type === 1) {
                if (
                    !dest ||
                    dest.socket.readyState === dest.socket.CLOSING ||
                    dest.socket.readyState === dest.socket.CLOSED
                ) {
                    throw new FS.ErrnoError(53);
                }
            }
            if (ArrayBuffer.isView(buffer)) {
                offset += buffer.byteOffset;
                buffer = buffer.buffer;
            }
            var data = buffer.slice(offset, offset + length);
            if (!dest || dest.socket.readyState !== dest.socket.OPEN) {
                if (sock.type === 2) {
                    if (
                        !dest ||
                        dest.socket.readyState === dest.socket.CLOSING ||
                        dest.socket.readyState === dest.socket.CLOSED
                    ) {
                        dest = SOCKFS.websocket_sock_ops.createPeer(sock, addr, port);
                    }
                }
                dest.msg_send_queue.push(data);
                return length;
            }
            try {
                dest.socket.send(data);
                return length;
            } catch (e) {
                throw new FS.ErrnoError(28);
            }
        },
        recvmsg(sock, length) {
            if (sock.type === 1 && sock.server) {
                throw new FS.ErrnoError(53);
            }
            var queued = sock.recv_queue.shift();
            if (!queued) {
                if (sock.type === 1) {
                    var dest = SOCKFS.websocket_sock_ops.getPeer(sock, sock.daddr, sock.dport);
                    if (!dest) {
                        throw new FS.ErrnoError(53);
                    }
                    if (
                        dest.socket.readyState === dest.socket.CLOSING ||
                        dest.socket.readyState === dest.socket.CLOSED
                    ) {
                        return null;
                    }
                    throw new FS.ErrnoError(6);
                }
                throw new FS.ErrnoError(6);
            }
            var queuedLength = queued.data.byteLength || queued.data.length;
            var queuedOffset = queued.data.byteOffset || 0;
            var queuedBuffer = queued.data.buffer || queued.data;
            var bytesRead = Math.min(length, queuedLength);
            var res = {
                buffer: new Uint8Array(queuedBuffer, queuedOffset, bytesRead),
                addr: queued.addr,
                port: queued.port,
            };
            if (sock.type === 1 && bytesRead < queuedLength) {
                var bytesRemaining = queuedLength - bytesRead;
                queued.data = new Uint8Array(queuedBuffer, queuedOffset + bytesRead, bytesRemaining);
                sock.recv_queue.unshift(queued);
            }
            return res;
        },
    },
};
var getSocketFromFD = (fd) => {
    var socket = SOCKFS.getSocket(fd);
    if (!socket) throw new FS.ErrnoError(8);
    return socket;
};
var inetPton4 = (str) => {
    var b = str.split(".");
    for (var i = 0; i < 4; i++) {
        var tmp = Number(b[i]);
        if (isNaN(tmp)) return null;
        b[i] = tmp;
    }
    return (b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24)) >>> 0;
};
var inetPton6 = (str) => {
    var words;
    var w, offset, z;
    var valid6regx =
        /^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i;
    var parts = [];
    if (!valid6regx.test(str)) {
        return null;
    }
    if (str === "::") {
        return [0, 0, 0, 0, 0, 0, 0, 0];
    }
    if (str.startsWith("::")) {
        str = str.replace("::", "Z:");
    } else {
        str = str.replace("::", ":Z:");
    }
    if (str.indexOf(".") > 0) {
        str = str.replace(new RegExp("[.]", "g"), ":");
        words = str.split(":");
        words[words.length - 4] = Number(words[words.length - 4]) + Number(words[words.length - 3]) * 256;
        words[words.length - 3] = Number(words[words.length - 2]) + Number(words[words.length - 1]) * 256;
        words = words.slice(0, words.length - 2);
    } else {
        words = str.split(":");
    }
    offset = 0;
    z = 0;
    for (w = 0; w < words.length; w++) {
        if (typeof words[w] == "string") {
            if (words[w] === "Z") {
                for (z = 0; z < 8 - words.length + 1; z++) {
                    parts[w + z] = 0;
                }
                offset = z - 1;
            } else {
                parts[w + offset] = _htons(parseInt(words[w], 16));
            }
        } else {
            parts[w + offset] = words[w];
        }
    }
    return [
        (parts[1] << 16) | parts[0],
        (parts[3] << 16) | parts[2],
        (parts[5] << 16) | parts[4],
        (parts[7] << 16) | parts[6],
    ];
};
var zeroMemory = (ptr, size) => HEAPU8.fill(0, ptr, ptr + size);
var writeSockaddr = (sa, family, addr, port, addrlen) => {
    switch (family) {
        case 2:
            addr = inetPton4(addr);
            zeroMemory(sa, 16);
            if (addrlen) {
                HEAP32[addrlen >> 2] = 16;
            }
            HEAP16[sa >> 1] = family;
            HEAP32[(sa + 4) >> 2] = addr;
            HEAP16[(sa + 2) >> 1] = _htons(port);
            break;
        case 10:
            addr = inetPton6(addr);
            zeroMemory(sa, 28);
            if (addrlen) {
                HEAP32[addrlen >> 2] = 28;
            }
            HEAP32[sa >> 2] = family;
            HEAP32[(sa + 8) >> 2] = addr[0];
            HEAP32[(sa + 12) >> 2] = addr[1];
            HEAP32[(sa + 16) >> 2] = addr[2];
            HEAP32[(sa + 20) >> 2] = addr[3];
            HEAP16[(sa + 2) >> 1] = _htons(port);
            break;
        default:
            return 5;
    }
    return 0;
};
var DNS = {
    address_map: { id: 1, addrs: {}, names: {} },
    lookup_name(name) {
        var res = inetPton4(name);
        if (res !== null) {
            return name;
        }
        res = inetPton6(name);
        if (res !== null) {
            return name;
        }
        var addr;
        if (DNS.address_map.addrs[name]) {
            addr = DNS.address_map.addrs[name];
        } else {
            var id = DNS.address_map.id++;
            addr = "172.29." + (id & 255) + "." + (id & 65280);
            DNS.address_map.names[addr] = name;
            DNS.address_map.addrs[name] = addr;
        }
        return addr;
    },
    lookup_addr(addr) {
        if (DNS.address_map.names[addr]) {
            return DNS.address_map.names[addr];
        }
        return null;
    },
};
function ___syscall_accept4(fd, addr, addrlen, flags, d1, d2) {
    try {
        var sock = getSocketFromFD(fd);
        var newsock = sock.sock_ops.accept(sock);
        if (addr) {
            var errno = writeSockaddr(addr, newsock.family, DNS.lookup_name(newsock.daddr), newsock.dport, addrlen);
        }
        return newsock.stream.fd;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) =>
    ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : "";
var SYSCALLS = {
    calculateAt(dirfd, path, allowEmpty) {
        if (PATH.isAbs(path)) {
            return path;
        }
        var dir;
        if (dirfd === -100) {
            dir = FS.cwd();
        } else {
            var dirstream = SYSCALLS.getStreamFromFD(dirfd);
            dir = dirstream.path;
        }
        if (path.length == 0) {
            if (!allowEmpty) {
                throw new FS.ErrnoError(44);
            }
            return dir;
        }
        return dir + "/" + path;
    },
    writeStat(buf, stat) {
        HEAPU32[buf >> 2] = stat.dev;
        HEAPU32[(buf + 4) >> 2] = stat.mode;
        HEAPU32[(buf + 8) >> 2] = stat.nlink;
        HEAPU32[(buf + 12) >> 2] = stat.uid;
        HEAPU32[(buf + 16) >> 2] = stat.gid;
        HEAPU32[(buf + 20) >> 2] = stat.rdev;
        HEAP64[(buf + 24) >> 3] = BigInt(stat.size);
        HEAP32[(buf + 32) >> 2] = 4096;
        HEAP32[(buf + 36) >> 2] = stat.blocks;
        var atime = stat.atime.getTime();
        var mtime = stat.mtime.getTime();
        var ctime = stat.ctime.getTime();
        HEAP64[(buf + 40) >> 3] = BigInt(Math.floor(atime / 1e3));
        HEAPU32[(buf + 48) >> 2] = (atime % 1e3) * 1e3 * 1e3;
        HEAP64[(buf + 56) >> 3] = BigInt(Math.floor(mtime / 1e3));
        HEAPU32[(buf + 64) >> 2] = (mtime % 1e3) * 1e3 * 1e3;
        HEAP64[(buf + 72) >> 3] = BigInt(Math.floor(ctime / 1e3));
        HEAPU32[(buf + 80) >> 2] = (ctime % 1e3) * 1e3 * 1e3;
        HEAP64[(buf + 88) >> 3] = BigInt(stat.ino);
        return 0;
    },
    writeStatFs(buf, stats) {
        HEAPU32[(buf + 4) >> 2] = stats.bsize;
        HEAPU32[(buf + 60) >> 2] = stats.bsize;
        HEAP64[(buf + 8) >> 3] = BigInt(stats.blocks);
        HEAP64[(buf + 16) >> 3] = BigInt(stats.bfree);
        HEAP64[(buf + 24) >> 3] = BigInt(stats.bavail);
        HEAP64[(buf + 32) >> 3] = BigInt(stats.files);
        HEAP64[(buf + 40) >> 3] = BigInt(stats.ffree);
        HEAPU32[(buf + 48) >> 2] = stats.fsid;
        HEAPU32[(buf + 64) >> 2] = stats.flags;
        HEAPU32[(buf + 56) >> 2] = stats.namelen;
    },
    doMsync(addr, stream, len, flags, offset) {
        if (!FS.isFile(stream.node.mode)) {
            throw new FS.ErrnoError(43);
        }
        if (flags & 2) {
            return 0;
        }
        var buffer = HEAPU8.slice(addr, addr + len);
        FS.msync(stream, buffer, offset, len, flags);
    },
    getStreamFromFD(fd) {
        var stream = FS.getStreamChecked(fd);
        return stream;
    },
    varargs: undefined,
    getStr(ptr) {
        var ret = UTF8ToString(ptr);
        return ret;
    },
};
function ___syscall_faccessat(dirfd, path, amode, flags) {
    try {
        path = SYSCALLS.getStr(path);
        path = SYSCALLS.calculateAt(dirfd, path);
        if (amode & ~7) {
            return -28;
        }
        var lookup = FS.lookupPath(path, { follow: true });
        var node = lookup.node;
        if (!node) {
            return -44;
        }
        var perms = "";
        if (amode & 4) perms += "r";
        if (amode & 2) perms += "w";
        if (amode & 1) perms += "x";
        if (perms && FS.nodePermissions(node, perms)) {
            return -2;
        }
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var syscallGetVarargI = () => {
    var ret = HEAP32[+SYSCALLS.varargs >> 2];
    SYSCALLS.varargs += 4;
    return ret;
};
var syscallGetVarargP = syscallGetVarargI;
function ___syscall_fcntl64(fd, cmd, varargs) {
    SYSCALLS.varargs = varargs;
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        switch (cmd) {
            case 0: {
                var arg = syscallGetVarargI();
                if (arg < 0) {
                    return -28;
                }
                while (FS.streams[arg]) {
                    arg++;
                }
                var newStream;
                newStream = FS.dupStream(stream, arg);
                return newStream.fd;
            }
            case 1:
            case 2:
                return 0;
            case 3:
                return stream.flags;
            case 4: {
                var arg = syscallGetVarargI();
                stream.flags |= arg;
                return 0;
            }
            case 12: {
                var arg = syscallGetVarargP();
                var offset = 0;
                HEAP16[(arg + offset) >> 1] = 2;
                return 0;
            }
            case 13:
            case 14:
                return 0;
        }
        return -28;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var INT53_MAX = 9007199254740992;
var INT53_MIN = -9007199254740992;
var bigintToI53Checked = (num) => (num < INT53_MIN || num > INT53_MAX ? NaN : Number(num));
function ___syscall_ftruncate64(fd, length) {
    length = bigintToI53Checked(length);
    try {
        if (isNaN(length)) return -61;
        FS.ftruncate(fd, length);
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var stringToUTF8 = (str, outPtr, maxBytesToWrite) => stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
function ___syscall_getdents64(fd, dirp, count) {
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        stream.getdents ||= FS.readdir(stream.path);
        var struct_size = 280;
        var pos = 0;
        var off = FS.llseek(stream, 0, 1);
        var startIdx = Math.floor(off / struct_size);
        var endIdx = Math.min(stream.getdents.length, startIdx + Math.floor(count / struct_size));
        for (var idx = startIdx; idx < endIdx; idx++) {
            var id;
            var type;
            var name = stream.getdents[idx];
            if (name === ".") {
                id = stream.node.id;
                type = 4;
            } else if (name === "..") {
                var lookup = FS.lookupPath(stream.path, { parent: true });
                id = lookup.node.id;
                type = 4;
            } else {
                var child;
                try {
                    child = FS.lookupNode(stream.node, name);
                } catch (e) {
                    if (e?.errno === 28) {
                        continue;
                    }
                    throw e;
                }
                id = child.id;
                type = FS.isChrdev(child.mode) ? 2 : FS.isDir(child.mode) ? 4 : FS.isLink(child.mode) ? 10 : 8;
            }
            HEAP64[(dirp + pos) >> 3] = BigInt(id);
            HEAP64[(dirp + pos + 8) >> 3] = BigInt((idx + 1) * struct_size);
            HEAP16[(dirp + pos + 16) >> 1] = 280;
            HEAP8[dirp + pos + 18] = type;
            stringToUTF8(name, dirp + pos + 19, 256);
            pos += struct_size;
        }
        FS.llseek(stream, idx * struct_size, 0);
        return pos;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_ioctl(fd, op, varargs) {
    SYSCALLS.varargs = varargs;
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        switch (op) {
            case 21509: {
                if (!stream.tty) return -59;
                return 0;
            }
            case 21505: {
                if (!stream.tty) return -59;
                if (stream.tty.ops.ioctl_tcgets) {
                    var termios = stream.tty.ops.ioctl_tcgets(stream);
                    var argp = syscallGetVarargP();
                    HEAP32[argp >> 2] = termios.c_iflag || 0;
                    HEAP32[(argp + 4) >> 2] = termios.c_oflag || 0;
                    HEAP32[(argp + 8) >> 2] = termios.c_cflag || 0;
                    HEAP32[(argp + 12) >> 2] = termios.c_lflag || 0;
                    for (var i = 0; i < 32; i++) {
                        HEAP8[argp + i + 17] = termios.c_cc[i] || 0;
                    }
                    return 0;
                }
                return 0;
            }
            case 21510:
            case 21511:
            case 21512: {
                if (!stream.tty) return -59;
                return 0;
            }
            case 21506:
            case 21507:
            case 21508: {
                if (!stream.tty) return -59;
                if (stream.tty.ops.ioctl_tcsets) {
                    var argp = syscallGetVarargP();
                    var c_iflag = HEAP32[argp >> 2];
                    var c_oflag = HEAP32[(argp + 4) >> 2];
                    var c_cflag = HEAP32[(argp + 8) >> 2];
                    var c_lflag = HEAP32[(argp + 12) >> 2];
                    var c_cc = [];
                    for (var i = 0; i < 32; i++) {
                        c_cc.push(HEAP8[argp + i + 17]);
                    }
                    return stream.tty.ops.ioctl_tcsets(stream.tty, op, { c_iflag, c_oflag, c_cflag, c_lflag, c_cc });
                }
                return 0;
            }
            case 21519: {
                if (!stream.tty) return -59;
                var argp = syscallGetVarargP();
                HEAP32[argp >> 2] = 0;
                return 0;
            }
            case 21520: {
                if (!stream.tty) return -59;
                return -28;
            }
            case 21537:
            case 21531: {
                var argp = syscallGetVarargP();
                return FS.ioctl(stream, op, argp);
            }
            case 21523: {
                if (!stream.tty) return -59;
                if (stream.tty.ops.ioctl_tiocgwinsz) {
                    var winsize = stream.tty.ops.ioctl_tiocgwinsz(stream.tty);
                    var argp = syscallGetVarargP();
                    HEAP16[argp >> 1] = winsize[0];
                    HEAP16[(argp + 2) >> 1] = winsize[1];
                }
                return 0;
            }
            case 21524: {
                if (!stream.tty) return -59;
                return 0;
            }
            case 21515: {
                if (!stream.tty) return -59;
                return 0;
            }
            default:
                return -28;
        }
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_lstat64(path, buf) {
    try {
        path = SYSCALLS.getStr(path);
        return SYSCALLS.writeStat(buf, FS.lstat(path));
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_mkdirat(dirfd, path, mode) {
    try {
        path = SYSCALLS.getStr(path);
        path = SYSCALLS.calculateAt(dirfd, path);
        FS.mkdir(path, mode, 0);
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_newfstatat(dirfd, path, buf, flags) {
    try {
        path = SYSCALLS.getStr(path);
        var nofollow = flags & 256;
        var allowEmpty = flags & 4096;
        flags = flags & ~6400;
        path = SYSCALLS.calculateAt(dirfd, path, allowEmpty);
        return SYSCALLS.writeStat(buf, nofollow ? FS.lstat(path) : FS.stat(path));
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_openat(dirfd, path, flags, varargs) {
    SYSCALLS.varargs = varargs;
    try {
        path = SYSCALLS.getStr(path);
        path = SYSCALLS.calculateAt(dirfd, path);
        var mode = varargs ? syscallGetVarargI() : 0;
        return FS.open(path, flags, mode).fd;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_recvfrom(fd, buf, len, flags, addr, addrlen) {
    try {
        var sock = getSocketFromFD(fd);
        var msg = sock.sock_ops.recvmsg(sock, len);
        if (!msg) return 0;
        if (addr) {
            var errno = writeSockaddr(addr, sock.family, DNS.lookup_name(msg.addr), msg.port, addrlen);
        }
        HEAPU8.set(msg.buffer, buf);
        return msg.buffer.byteLength;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_renameat(olddirfd, oldpath, newdirfd, newpath) {
    try {
        oldpath = SYSCALLS.getStr(oldpath);
        newpath = SYSCALLS.getStr(newpath);
        oldpath = SYSCALLS.calculateAt(olddirfd, oldpath);
        newpath = SYSCALLS.calculateAt(newdirfd, newpath);
        FS.rename(oldpath, newpath);
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_rmdir(path) {
    try {
        path = SYSCALLS.getStr(path);
        FS.rmdir(path);
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var inetNtop4 = (addr) =>
    (addr & 255) + "." + ((addr >> 8) & 255) + "." + ((addr >> 16) & 255) + "." + ((addr >> 24) & 255);
var inetNtop6 = (ints) => {
    var str = "";
    var word = 0;
    var longest = 0;
    var lastzero = 0;
    var zstart = 0;
    var len = 0;
    var i = 0;
    var parts = [
        ints[0] & 65535,
        ints[0] >> 16,
        ints[1] & 65535,
        ints[1] >> 16,
        ints[2] & 65535,
        ints[2] >> 16,
        ints[3] & 65535,
        ints[3] >> 16,
    ];
    var hasipv4 = true;
    var v4part = "";
    for (i = 0; i < 5; i++) {
        if (parts[i] !== 0) {
            hasipv4 = false;
            break;
        }
    }
    if (hasipv4) {
        v4part = inetNtop4(parts[6] | (parts[7] << 16));
        if (parts[5] === -1) {
            str = "::ffff:";
            str += v4part;
            return str;
        }
        if (parts[5] === 0) {
            str = "::";
            if (v4part === "0.0.0.0") v4part = "";
            if (v4part === "0.0.0.1") v4part = "1";
            str += v4part;
            return str;
        }
    }
    for (word = 0; word < 8; word++) {
        if (parts[word] === 0) {
            if (word - lastzero > 1) {
                len = 0;
            }
            lastzero = word;
            len++;
        }
        if (len > longest) {
            longest = len;
            zstart = word - longest + 1;
        }
    }
    for (word = 0; word < 8; word++) {
        if (longest > 1) {
            if (parts[word] === 0 && word >= zstart && word < zstart + longest) {
                if (word === zstart) {
                    str += ":";
                    if (zstart === 0) str += ":";
                }
                continue;
            }
        }
        str += Number(_ntohs(parts[word] & 65535)).toString(16);
        str += word < 7 ? ":" : "";
    }
    return str;
};
var readSockaddr = (sa, salen) => {
    var family = HEAP16[sa >> 1];
    var port = _ntohs(HEAPU16[(sa + 2) >> 1]);
    var addr;
    switch (family) {
        case 2:
            if (salen !== 16) {
                return { errno: 28 };
            }
            addr = HEAP32[(sa + 4) >> 2];
            addr = inetNtop4(addr);
            break;
        case 10:
            if (salen !== 28) {
                return { errno: 28 };
            }
            addr = [HEAP32[(sa + 8) >> 2], HEAP32[(sa + 12) >> 2], HEAP32[(sa + 16) >> 2], HEAP32[(sa + 20) >> 2]];
            addr = inetNtop6(addr);
            break;
        default:
            return { errno: 5 };
    }
    return { family, addr, port };
};
var getSocketAddress = (addrp, addrlen) => {
    var info = readSockaddr(addrp, addrlen);
    if (info.errno) throw new FS.ErrnoError(info.errno);
    info.addr = DNS.lookup_addr(info.addr) || info.addr;
    return info;
};
function ___syscall_sendto(fd, message, length, flags, addr, addr_len) {
    try {
        var sock = getSocketFromFD(fd);
        if (!addr) {
            return FS.write(sock.stream, HEAP8, message, length);
        }
        var dest = getSocketAddress(addr, addr_len);
        return sock.sock_ops.sendmsg(sock, HEAP8, message, length, dest.addr, dest.port);
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_stat64(path, buf) {
    try {
        path = SYSCALLS.getStr(path);
        return SYSCALLS.writeStat(buf, FS.stat(path));
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
function ___syscall_unlinkat(dirfd, path, flags) {
    try {
        path = SYSCALLS.getStr(path);
        path = SYSCALLS.calculateAt(dirfd, path);
        if (!flags) {
            FS.unlink(path);
        } else if (flags === 512) {
            FS.rmdir(path);
        } else {
            return -28;
        }
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return -e.errno;
    }
}
var __abort_js = () => abort("");
var __emscripten_throw_longjmp = () => {
    throw Infinity;
};
var isLeapYear = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
var MONTH_DAYS_LEAP_CUMULATIVE = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
var MONTH_DAYS_REGULAR_CUMULATIVE = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
var ydayFromDate = (date) => {
    var leap = isLeapYear(date.getFullYear());
    var monthDaysCumulative = leap ? MONTH_DAYS_LEAP_CUMULATIVE : MONTH_DAYS_REGULAR_CUMULATIVE;
    var yday = monthDaysCumulative[date.getMonth()] + date.getDate() - 1;
    return yday;
};
function __localtime_js(time, tmPtr) {
    time = bigintToI53Checked(time);
    var date = new Date(time * 1e3);
    HEAP32[tmPtr >> 2] = date.getSeconds();
    HEAP32[(tmPtr + 4) >> 2] = date.getMinutes();
    HEAP32[(tmPtr + 8) >> 2] = date.getHours();
    HEAP32[(tmPtr + 12) >> 2] = date.getDate();
    HEAP32[(tmPtr + 16) >> 2] = date.getMonth();
    HEAP32[(tmPtr + 20) >> 2] = date.getFullYear() - 1900;
    HEAP32[(tmPtr + 24) >> 2] = date.getDay();
    var yday = ydayFromDate(date) | 0;
    HEAP32[(tmPtr + 28) >> 2] = yday;
    HEAP32[(tmPtr + 36) >> 2] = -(date.getTimezoneOffset() * 60);
    var start = new Date(date.getFullYear(), 0, 1);
    var summerOffset = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
    var winterOffset = start.getTimezoneOffset();
    var dst = (summerOffset != winterOffset && date.getTimezoneOffset() == Math.min(winterOffset, summerOffset)) | 0;
    HEAP32[(tmPtr + 32) >> 2] = dst;
}
var __tzset_js = (timezone, daylight, std_name, dst_name) => {
    var currentYear = new Date().getFullYear();
    var winter = new Date(currentYear, 0, 1);
    var summer = new Date(currentYear, 6, 1);
    var winterOffset = winter.getTimezoneOffset();
    var summerOffset = summer.getTimezoneOffset();
    var stdTimezoneOffset = Math.max(winterOffset, summerOffset);
    HEAPU32[timezone >> 2] = stdTimezoneOffset * 60;
    HEAP32[daylight >> 2] = Number(winterOffset != summerOffset);
    var extractZone = (timezoneOffset) => {
        var sign = timezoneOffset >= 0 ? "-" : "+";
        var absOffset = Math.abs(timezoneOffset);
        var hours = String(Math.floor(absOffset / 60)).padStart(2, "0");
        var minutes = String(absOffset % 60).padStart(2, "0");
        return `UTC${sign}${hours}${minutes}`;
    };
    var winterName = extractZone(winterOffset);
    var summerName = extractZone(summerOffset);
    if (summerOffset < winterOffset) {
        stringToUTF8(winterName, std_name, 17);
        stringToUTF8(summerName, dst_name, 17);
    } else {
        stringToUTF8(winterName, dst_name, 17);
        stringToUTF8(summerName, std_name, 17);
    }
};
var _emscripten_set_main_loop_timing = (mode, value) => {
    MainLoop.timingMode = mode;
    MainLoop.timingValue = value;
    if (!MainLoop.func) {
        return 1;
    }
    if (!MainLoop.running) {
        MainLoop.running = true;
    }
    if (mode == 0) {
        MainLoop.scheduler = function MainLoop_scheduler_setTimeout() {
            var timeUntilNextTick = Math.max(0, MainLoop.tickStartTime + value - _emscripten_get_now()) | 0;
            setTimeout(MainLoop.runner, timeUntilNextTick);
        };
    } else if (mode == 1) {
        MainLoop.scheduler = function MainLoop_scheduler_rAF() {
            MainLoop.requestAnimationFrame(MainLoop.runner);
        };
    } else {
        if (!MainLoop.setImmediate) {
            if (globalThis.setImmediate) {
                MainLoop.setImmediate = setImmediate;
            } else {
                var setImmediates = [];
                var emscriptenMainLoopMessageId = "setimmediate";
                var MainLoop_setImmediate_messageHandler = (event) => {
                    if (
                        event.data === emscriptenMainLoopMessageId ||
                        event.data.target === emscriptenMainLoopMessageId
                    ) {
                        event.stopPropagation();
                        setImmediates.shift()();
                    }
                };
                addEventListener("message", MainLoop_setImmediate_messageHandler, true);
                MainLoop.setImmediate = (func) => {
                    setImmediates.push(func);
                    if (ENVIRONMENT_IS_WORKER) {
                        Module["setImmediates"] ??= [];
                        Module["setImmediates"].push(func);
                        postMessage({ target: emscriptenMainLoopMessageId });
                    } else postMessage(emscriptenMainLoopMessageId, "*");
                };
            }
        }
        MainLoop.scheduler = function MainLoop_scheduler_setImmediate() {
            MainLoop.setImmediate(MainLoop.runner);
        };
    }
    return 0;
};
var _emscripten_get_now = () => performance.now();
var runtimeKeepaliveCounter = 0;
var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;
var _proc_exit = (code) => {
    EXITSTATUS = code;
    if (!keepRuntimeAlive()) {
        Module["onExit"]?.(code);
        ABORT = true;
    }
    quit_(code, new ExitStatus(code));
};
var exitJS = (status, implicit) => {
    EXITSTATUS = status;
    _proc_exit(status);
};
var _exit = exitJS;
var handleException = (e) => {
    if (e instanceof ExitStatus || e == "unwind") {
        return EXITSTATUS;
    }
    quit_(1, e);
};
var maybeExit = () => {
    if (!keepRuntimeAlive()) {
        try {
            _exit(EXITSTATUS);
        } catch (e) {
            handleException(e);
        }
    }
};
var setMainLoop = (iterFunc, fps, simulateInfiniteLoop, arg, noSetTiming) => {
    MainLoop.func = iterFunc;
    MainLoop.arg = arg;
    var thisMainLoopId = MainLoop.currentlyRunningMainloop;
    function checkIsRunning() {
        if (thisMainLoopId < MainLoop.currentlyRunningMainloop) {
            maybeExit();
            return false;
        }
        return true;
    }
    MainLoop.running = false;
    MainLoop.runner = function MainLoop_runner() {
        if (ABORT) return;
        if (MainLoop.queue.length > 0) {
            var start = Date.now();
            var blocker = MainLoop.queue.shift();
            blocker.func(blocker.arg);
            if (MainLoop.remainingBlockers) {
                var remaining = MainLoop.remainingBlockers;
                var next = remaining % 1 == 0 ? remaining - 1 : Math.floor(remaining);
                if (blocker.counted) {
                    MainLoop.remainingBlockers = next;
                } else {
                    next = next + 0.5;
                    MainLoop.remainingBlockers = (8 * remaining + next) / 9;
                }
            }
            MainLoop.updateStatus();
            if (!checkIsRunning()) return;
            setTimeout(MainLoop.runner, 0);
            return;
        }
        if (!checkIsRunning()) return;
        MainLoop.currentFrameNumber = (MainLoop.currentFrameNumber + 1) | 0;
        if (
            MainLoop.timingMode == 1 &&
            MainLoop.timingValue > 1 &&
            MainLoop.currentFrameNumber % MainLoop.timingValue != 0
        ) {
            MainLoop.scheduler();
            return;
        } else if (MainLoop.timingMode == 0) {
            MainLoop.tickStartTime = _emscripten_get_now();
        }
        MainLoop.runIter(iterFunc);
        if (!checkIsRunning()) return;
        MainLoop.scheduler();
    };
    if (!noSetTiming) {
        if (fps > 0) {
            _emscripten_set_main_loop_timing(0, 1e3 / fps);
        } else {
            _emscripten_set_main_loop_timing(1, 1);
        }
        MainLoop.scheduler();
    }
    if (simulateInfiniteLoop) {
        throw "unwind";
    }
};
var callUserCallback = (func) => {
    if (ABORT) {
        return;
    }
    try {
        return func();
    } catch (e) {
        handleException(e);
    } finally {
        maybeExit();
    }
};
var MainLoop = {
    running: false,
    scheduler: null,
    currentlyRunningMainloop: 0,
    func: null,
    arg: 0,
    timingMode: 0,
    timingValue: 0,
    currentFrameNumber: 0,
    queue: [],
    preMainLoop: [],
    postMainLoop: [],
    pause() {
        MainLoop.scheduler = null;
        MainLoop.currentlyRunningMainloop++;
    },
    resume() {
        MainLoop.currentlyRunningMainloop++;
        var timingMode = MainLoop.timingMode;
        var timingValue = MainLoop.timingValue;
        var func = MainLoop.func;
        MainLoop.func = null;
        setMainLoop(func, 0, false, MainLoop.arg, true);
        _emscripten_set_main_loop_timing(timingMode, timingValue);
        MainLoop.scheduler();
    },
    updateStatus() {
        if (Module["setStatus"]) {
            var message = Module["statusMessage"] || "Please wait...";
            var remaining = MainLoop.remainingBlockers ?? 0;
            var expected = MainLoop.expectedBlockers ?? 0;
            if (remaining) {
                if (remaining < expected) {
                    Module["setStatus"](`{message} ({expected - remaining}/{expected})`);
                } else {
                    Module["setStatus"](message);
                }
            } else {
                Module["setStatus"]("");
            }
        }
    },
    init() {
        Module["preMainLoop"] && MainLoop.preMainLoop.push(Module["preMainLoop"]);
        Module["postMainLoop"] && MainLoop.postMainLoop.push(Module["postMainLoop"]);
    },
    runIter(func) {
        if (ABORT) return;
        for (var pre of MainLoop.preMainLoop) {
            if (pre() === false) {
                return;
            }
        }
        callUserCallback(func);
        for (var post of MainLoop.postMainLoop) {
            post();
        }
    },
    nextRAF: 0,
    fakeRequestAnimationFrame(func) {
        var now = Date.now();
        if (MainLoop.nextRAF === 0) {
            MainLoop.nextRAF = now + 1e3 / 60;
        } else {
            while (now + 2 >= MainLoop.nextRAF) {
                MainLoop.nextRAF += 1e3 / 60;
            }
        }
        var delay = Math.max(MainLoop.nextRAF - now, 0);
        setTimeout(func, delay);
    },
    requestAnimationFrame(func) {
        if (globalThis.requestAnimationFrame) {
            requestAnimationFrame(func);
        } else {
            MainLoop.fakeRequestAnimationFrame(func);
        }
    },
};
var AL = {
    QUEUE_INTERVAL: 25,
    QUEUE_LOOKAHEAD: 0.1,
    DEVICE_NAME: "Emscripten OpenAL",
    CAPTURE_DEVICE_NAME: "Emscripten OpenAL capture",
    ALC_EXTENSIONS: { ALC_EXT_capture: true, ALC_SOFT_pause_device: true, ALC_SOFT_HRTF: true },
    AL_EXTENSIONS: {
        AL_EXT_float32: true,
        AL_SOFT_loop_points: true,
        AL_SOFT_source_length: true,
        AL_EXT_source_distance_model: true,
        AL_SOFT_source_spatialize: true,
    },
    _alcErr: 0,
    alcErr: 0,
    deviceRefCounts: {},
    alcStringCache: {},
    paused: false,
    stringCache: {},
    contexts: {},
    currentCtx: null,
    buffers: { 0: { id: 0, refCount: 0, audioBuf: null, frequency: 0, bytesPerSample: 2, channels: 1, length: 0 } },
    paramArray: [],
    _nextId: 1,
    newId: () => (AL.freeIds.length > 0 ? AL.freeIds.pop() : AL._nextId++),
    freeIds: [],
    scheduleContextAudio: (ctx) => {
        if (MainLoop.timingMode === 1 && document["visibilityState"] != "visible") {
            return;
        }
        for (var i in ctx.sources) {
            AL.scheduleSourceAudio(ctx.sources[i]);
        }
    },
    scheduleSourceAudio: (src, lookahead) => {
        if (MainLoop.timingMode === 1 && document["visibilityState"] != "visible") {
            return;
        }
        if (src.state !== 4114) {
            return;
        }
        var currentTime = AL.updateSourceTime(src);
        var startTime = src.bufStartTime;
        var startOffset = src.bufOffset;
        var bufCursor = src.bufsProcessed;
        for (var i = 0; i < src.audioQueue.length; i++) {
            var audioSrc = src.audioQueue[i];
            startTime = audioSrc._startTime + audioSrc._duration;
            startOffset = 0;
            bufCursor += audioSrc._skipCount + 1;
        }
        if (!lookahead) {
            lookahead = AL.QUEUE_LOOKAHEAD;
        }
        var lookaheadTime = currentTime + lookahead;
        var skipCount = 0;
        while (startTime < lookaheadTime) {
            if (bufCursor >= src.bufQueue.length) {
                if (src.looping) {
                    bufCursor %= src.bufQueue.length;
                } else {
                    break;
                }
            }
            var buf = src.bufQueue[bufCursor % src.bufQueue.length];
            if (buf.length === 0) {
                skipCount++;
                if (skipCount === src.bufQueue.length) {
                    break;
                }
            } else {
                var audioSrc = src.context.audioCtx.createBufferSource();
                audioSrc.buffer = buf.audioBuf;
                audioSrc.playbackRate.value = src.playbackRate;
                if (buf.audioBuf._loopStart || buf.audioBuf._loopEnd) {
                    audioSrc.loopStart = buf.audioBuf._loopStart;
                    audioSrc.loopEnd = buf.audioBuf._loopEnd;
                }
                var duration = 0;
                if (src.type === 4136 && src.looping) {
                    duration = Number.POSITIVE_INFINITY;
                    audioSrc.loop = true;
                    if (buf.audioBuf._loopStart) {
                        audioSrc.loopStart = buf.audioBuf._loopStart;
                    }
                    if (buf.audioBuf._loopEnd) {
                        audioSrc.loopEnd = buf.audioBuf._loopEnd;
                    }
                } else {
                    duration = (buf.audioBuf.duration - startOffset) / src.playbackRate;
                }
                audioSrc._startOffset = startOffset;
                audioSrc._duration = duration;
                audioSrc._skipCount = skipCount;
                skipCount = 0;
                audioSrc.connect(src.gain);
                if (typeof audioSrc.start != "undefined") {
                    startTime = Math.max(startTime, src.context.audioCtx.currentTime);
                    audioSrc.start(startTime, startOffset);
                } else if (typeof audioSrc.noteOn != "undefined") {
                    startTime = Math.max(startTime, src.context.audioCtx.currentTime);
                    audioSrc.noteOn(startTime);
                }
                audioSrc._startTime = startTime;
                src.audioQueue.push(audioSrc);
                startTime += duration;
            }
            startOffset = 0;
            bufCursor++;
        }
    },
    updateSourceTime: (src) => {
        var currentTime = src.context.audioCtx.currentTime;
        if (src.state !== 4114) {
            return currentTime;
        }
        if (!isFinite(src.bufStartTime)) {
            src.bufStartTime = currentTime - src.bufOffset / src.playbackRate;
            src.bufOffset = 0;
        }
        var nextStartTime = 0;
        while (src.audioQueue.length) {
            var audioSrc = src.audioQueue[0];
            src.bufsProcessed += audioSrc._skipCount;
            nextStartTime = audioSrc._startTime + audioSrc._duration;
            if (currentTime < nextStartTime) {
                break;
            }
            src.audioQueue.shift();
            src.bufStartTime = nextStartTime;
            src.bufOffset = 0;
            src.bufsProcessed++;
        }
        if (src.bufsProcessed >= src.bufQueue.length && !src.looping) {
            AL.setSourceState(src, 4116);
        } else if (src.type === 4136 && src.looping) {
            var buf = src.bufQueue[0];
            if (buf.length === 0) {
                src.bufOffset = 0;
            } else {
                var delta = (currentTime - src.bufStartTime) * src.playbackRate;
                var loopStart = buf.audioBuf._loopStart || 0;
                var loopEnd = buf.audioBuf._loopEnd || buf.audioBuf.duration;
                if (loopEnd <= loopStart) {
                    loopEnd = buf.audioBuf.duration;
                }
                if (delta < loopEnd) {
                    src.bufOffset = delta;
                } else {
                    src.bufOffset = loopStart + ((delta - loopStart) % (loopEnd - loopStart));
                }
            }
        } else if (src.audioQueue[0]) {
            src.bufOffset = (currentTime - src.audioQueue[0]._startTime) * src.playbackRate;
        } else {
            if (src.type !== 4136 && src.looping) {
                var srcDuration = AL.sourceDuration(src) / src.playbackRate;
                if (srcDuration > 0) {
                    src.bufStartTime += Math.floor((currentTime - src.bufStartTime) / srcDuration) * srcDuration;
                }
            }
            for (var i = 0; i < src.bufQueue.length; i++) {
                if (src.bufsProcessed >= src.bufQueue.length) {
                    if (src.looping) {
                        src.bufsProcessed %= src.bufQueue.length;
                    } else {
                        AL.setSourceState(src, 4116);
                        break;
                    }
                }
                var buf = src.bufQueue[src.bufsProcessed];
                if (buf.length > 0) {
                    nextStartTime = src.bufStartTime + buf.audioBuf.duration / src.playbackRate;
                    if (currentTime < nextStartTime) {
                        src.bufOffset = (currentTime - src.bufStartTime) * src.playbackRate;
                        break;
                    }
                    src.bufStartTime = nextStartTime;
                }
                src.bufOffset = 0;
                src.bufsProcessed++;
            }
        }
        return currentTime;
    },
    cancelPendingSourceAudio: (src) => {
        AL.updateSourceTime(src);
        for (var i = 1; i < src.audioQueue.length; i++) {
            var audioSrc = src.audioQueue[i];
            audioSrc.stop();
        }
        if (src.audioQueue.length > 1) {
            src.audioQueue.length = 1;
        }
    },
    stopSourceAudio: (src) => {
        for (var i = 0; i < src.audioQueue.length; i++) {
            src.audioQueue[i].stop();
        }
        src.audioQueue.length = 0;
    },
    setSourceState: (src, state) => {
        if (state === 4114) {
            if (src.state === 4114 || src.state == 4116) {
                src.bufsProcessed = 0;
                src.bufOffset = 0;
            } else {
            }
            AL.stopSourceAudio(src);
            src.state = 4114;
            src.bufStartTime = Number.NEGATIVE_INFINITY;
            AL.scheduleSourceAudio(src);
        } else if (state === 4115) {
            if (src.state === 4114) {
                AL.updateSourceTime(src);
                AL.stopSourceAudio(src);
                src.state = 4115;
            }
        } else if (state === 4116) {
            if (src.state !== 4113) {
                src.state = 4116;
                src.bufsProcessed = src.bufQueue.length;
                src.bufStartTime = Number.NEGATIVE_INFINITY;
                src.bufOffset = 0;
                AL.stopSourceAudio(src);
            }
        } else if (state === 4113) {
            if (src.state !== 4113) {
                src.state = 4113;
                src.bufsProcessed = 0;
                src.bufStartTime = Number.NEGATIVE_INFINITY;
                src.bufOffset = 0;
                AL.stopSourceAudio(src);
            }
        }
    },
    initSourcePanner: (src) => {
        if (src.type === 4144) {
            return;
        }
        var templateBuf = AL.buffers[0];
        for (var i = 0; i < src.bufQueue.length; i++) {
            if (src.bufQueue[i].id !== 0) {
                templateBuf = src.bufQueue[i];
                break;
            }
        }
        if (src.spatialize === 1 || (src.spatialize === 2 && templateBuf.channels === 1)) {
            if (src.panner) {
                return;
            }
            src.panner = src.context.audioCtx.createPanner();
            AL.updateSourceGlobal(src);
            AL.updateSourceSpace(src);
            src.panner.connect(src.context.gain);
            src.gain.disconnect();
            src.gain.connect(src.panner);
        } else {
            if (!src.panner) {
                return;
            }
            src.panner.disconnect();
            src.gain.disconnect();
            src.gain.connect(src.context.gain);
            src.panner = null;
        }
    },
    updateContextGlobal: (ctx) => {
        for (var i in ctx.sources) {
            AL.updateSourceGlobal(ctx.sources[i]);
        }
    },
    updateSourceGlobal: (src) => {
        var panner = src.panner;
        if (!panner) {
            return;
        }
        panner.refDistance = src.refDistance;
        panner.maxDistance = src.maxDistance;
        panner.rolloffFactor = src.rolloffFactor;
        panner.panningModel = src.context.hrtf ? "HRTF" : "equalpower";
        var distanceModel = src.context.sourceDistanceModel ? src.distanceModel : src.context.distanceModel;
        switch (distanceModel) {
            case 0:
                panner.distanceModel = "inverse";
                panner.refDistance = 340282e33;
                break;
            case 53249:
            case 53250:
                panner.distanceModel = "inverse";
                break;
            case 53251:
            case 53252:
                panner.distanceModel = "linear";
                break;
            case 53253:
            case 53254:
                panner.distanceModel = "exponential";
                break;
        }
    },
    updateListenerSpace: (ctx) => {
        var listener = ctx.audioCtx.listener;
        if (listener.positionX) {
            listener.positionX.value = ctx.listener.position[0];
            listener.positionY.value = ctx.listener.position[1];
            listener.positionZ.value = ctx.listener.position[2];
        } else {
            listener.setPosition(ctx.listener.position[0], ctx.listener.position[1], ctx.listener.position[2]);
        }
        if (listener.forwardX) {
            listener.forwardX.value = ctx.listener.direction[0];
            listener.forwardY.value = ctx.listener.direction[1];
            listener.forwardZ.value = ctx.listener.direction[2];
            listener.upX.value = ctx.listener.up[0];
            listener.upY.value = ctx.listener.up[1];
            listener.upZ.value = ctx.listener.up[2];
        } else {
            listener.setOrientation(
                ctx.listener.direction[0],
                ctx.listener.direction[1],
                ctx.listener.direction[2],
                ctx.listener.up[0],
                ctx.listener.up[1],
                ctx.listener.up[2]
            );
        }
        for (var i in ctx.sources) {
            AL.updateSourceSpace(ctx.sources[i]);
        }
    },
    updateSourceSpace: (src) => {
        if (!src.panner) {
            return;
        }
        var panner = src.panner;
        var posX = src.position[0];
        var posY = src.position[1];
        var posZ = src.position[2];
        var dirX = src.direction[0];
        var dirY = src.direction[1];
        var dirZ = src.direction[2];
        var listener = src.context.listener;
        var lPosX = listener.position[0];
        var lPosY = listener.position[1];
        var lPosZ = listener.position[2];
        if (src.relative) {
            var lBackX = -listener.direction[0];
            var lBackY = -listener.direction[1];
            var lBackZ = -listener.direction[2];
            var lUpX = listener.up[0];
            var lUpY = listener.up[1];
            var lUpZ = listener.up[2];
            var inverseMagnitude = (x, y, z) => {
                var length = Math.sqrt(x * x + y * y + z * z);
                if (length < Number.EPSILON) {
                    return 0;
                }
                return 1 / length;
            };
            var invMag = inverseMagnitude(lBackX, lBackY, lBackZ);
            lBackX *= invMag;
            lBackY *= invMag;
            lBackZ *= invMag;
            invMag = inverseMagnitude(lUpX, lUpY, lUpZ);
            lUpX *= invMag;
            lUpY *= invMag;
            lUpZ *= invMag;
            var lRightX = lUpY * lBackZ - lUpZ * lBackY;
            var lRightY = lUpZ * lBackX - lUpX * lBackZ;
            var lRightZ = lUpX * lBackY - lUpY * lBackX;
            invMag = inverseMagnitude(lRightX, lRightY, lRightZ);
            lRightX *= invMag;
            lRightY *= invMag;
            lRightZ *= invMag;
            lUpX = lBackY * lRightZ - lBackZ * lRightY;
            lUpY = lBackZ * lRightX - lBackX * lRightZ;
            lUpZ = lBackX * lRightY - lBackY * lRightX;
            var oldX = dirX;
            var oldY = dirY;
            var oldZ = dirZ;
            dirX = oldX * lRightX + oldY * lUpX + oldZ * lBackX;
            dirY = oldX * lRightY + oldY * lUpY + oldZ * lBackY;
            dirZ = oldX * lRightZ + oldY * lUpZ + oldZ * lBackZ;
            oldX = posX;
            oldY = posY;
            oldZ = posZ;
            posX = oldX * lRightX + oldY * lUpX + oldZ * lBackX;
            posY = oldX * lRightY + oldY * lUpY + oldZ * lBackY;
            posZ = oldX * lRightZ + oldY * lUpZ + oldZ * lBackZ;
            posX += lPosX;
            posY += lPosY;
            posZ += lPosZ;
        }
        if (panner.positionX) {
            if (posX != panner.positionX.value) panner.positionX.value = posX;
            if (posY != panner.positionY.value) panner.positionY.value = posY;
            if (posZ != panner.positionZ.value) panner.positionZ.value = posZ;
        } else {
            panner.setPosition(posX, posY, posZ);
        }
        if (panner.orientationX) {
            if (dirX != panner.orientationX.value) panner.orientationX.value = dirX;
            if (dirY != panner.orientationY.value) panner.orientationY.value = dirY;
            if (dirZ != panner.orientationZ.value) panner.orientationZ.value = dirZ;
        } else {
            panner.setOrientation(dirX, dirY, dirZ);
        }
        var oldShift = src.dopplerShift;
        var velX = src.velocity[0];
        var velY = src.velocity[1];
        var velZ = src.velocity[2];
        var lVelX = listener.velocity[0];
        var lVelY = listener.velocity[1];
        var lVelZ = listener.velocity[2];
        if (
            (posX === lPosX && posY === lPosY && posZ === lPosZ) ||
            (velX === lVelX && velY === lVelY && velZ === lVelZ)
        ) {
            src.dopplerShift = 1;
        } else {
            var speedOfSound = src.context.speedOfSound;
            var dopplerFactor = src.context.dopplerFactor;
            var slX = lPosX - posX;
            var slY = lPosY - posY;
            var slZ = lPosZ - posZ;
            var magSl = Math.sqrt(slX * slX + slY * slY + slZ * slZ);
            var vls = (slX * lVelX + slY * lVelY + slZ * lVelZ) / magSl;
            var vss = (slX * velX + slY * velY + slZ * velZ) / magSl;
            vls = Math.min(vls, speedOfSound / dopplerFactor);
            vss = Math.min(vss, speedOfSound / dopplerFactor);
            src.dopplerShift = (speedOfSound - dopplerFactor * vls) / (speedOfSound - dopplerFactor * vss);
        }
        if (src.dopplerShift !== oldShift) {
            AL.updateSourceRate(src);
        }
    },
    updateSourceRate: (src) => {
        if (src.state === 4114) {
            AL.cancelPendingSourceAudio(src);
            var audioSrc = src.audioQueue[0];
            if (!audioSrc) {
                return;
            }
            var duration;
            if (src.type === 4136 && src.looping) {
                duration = Number.POSITIVE_INFINITY;
            } else {
                duration = (audioSrc.buffer.duration - audioSrc._startOffset) / src.playbackRate;
            }
            audioSrc._duration = duration;
            audioSrc.playbackRate.value = src.playbackRate;
            AL.scheduleSourceAudio(src);
        }
    },
    sourceDuration: (src) => {
        var length = 0;
        for (var i = 0; i < src.bufQueue.length; i++) {
            var audioBuf = src.bufQueue[i].audioBuf;
            length += audioBuf ? audioBuf.duration : 0;
        }
        return length;
    },
    sourceTell: (src) => {
        AL.updateSourceTime(src);
        var offset = 0;
        for (var i = 0; i < src.bufsProcessed; i++) {
            if (src.bufQueue[i].audioBuf) {
                offset += src.bufQueue[i].audioBuf.duration;
            }
        }
        offset += src.bufOffset;
        return offset;
    },
    sourceSeek: (src, offset) => {
        var playing = src.state == 4114;
        if (playing) {
            AL.setSourceState(src, 4113);
        }
        if (src.bufQueue[src.bufsProcessed].audioBuf !== null) {
            src.bufsProcessed = 0;
            while (offset > src.bufQueue[src.bufsProcessed].audioBuf.duration) {
                offset -= src.bufQueue[src.bufsProcessed].audioBuf.duration;
                src.bufsProcessed++;
            }
            src.bufOffset = offset;
        }
        if (playing) {
            AL.setSourceState(src, 4114);
        }
    },
    getGlobalParam: (funcname, param) => {
        if (!AL.currentCtx) {
            return null;
        }
        switch (param) {
            case 49152:
                return AL.currentCtx.dopplerFactor;
            case 49155:
                return AL.currentCtx.speedOfSound;
            case 53248:
                return AL.currentCtx.distanceModel;
            default:
                AL.currentCtx.err = 40962;
                return null;
        }
    },
    setGlobalParam: (funcname, param, value) => {
        if (!AL.currentCtx) {
            return;
        }
        switch (param) {
            case 49152:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.currentCtx.dopplerFactor = value;
                AL.updateListenerSpace(AL.currentCtx);
                break;
            case 49155:
                if (!Number.isFinite(value) || value <= 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.currentCtx.speedOfSound = value;
                AL.updateListenerSpace(AL.currentCtx);
                break;
            case 53248:
                switch (value) {
                    case 0:
                    case 53249:
                    case 53250:
                    case 53251:
                    case 53252:
                    case 53253:
                    case 53254:
                        AL.currentCtx.distanceModel = value;
                        AL.updateContextGlobal(AL.currentCtx);
                        break;
                    default:
                        AL.currentCtx.err = 40963;
                        return;
                }
                break;
            default:
                AL.currentCtx.err = 40962;
                return;
        }
    },
    getListenerParam: (funcname, param) => {
        if (!AL.currentCtx) {
            return null;
        }
        switch (param) {
            case 4100:
                return AL.currentCtx.listener.position;
            case 4102:
                return AL.currentCtx.listener.velocity;
            case 4111:
                return AL.currentCtx.listener.direction.concat(AL.currentCtx.listener.up);
            case 4106:
                return AL.currentCtx.gain.gain.value;
            default:
                AL.currentCtx.err = 40962;
                return null;
        }
    },
    setListenerParam: (funcname, param, value) => {
        if (!AL.currentCtx) {
            return;
        }
        if (value === null) {
            AL.currentCtx.err = 40962;
            return;
        }
        var listener = AL.currentCtx.listener;
        switch (param) {
            case 4100:
                if (!Number.isFinite(value[0]) || !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                listener.position[0] = value[0];
                listener.position[1] = value[1];
                listener.position[2] = value[2];
                AL.updateListenerSpace(AL.currentCtx);
                break;
            case 4102:
                if (!Number.isFinite(value[0]) || !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                listener.velocity[0] = value[0];
                listener.velocity[1] = value[1];
                listener.velocity[2] = value[2];
                AL.updateListenerSpace(AL.currentCtx);
                break;
            case 4106:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.currentCtx.gain.gain.value = value;
                break;
            case 4111:
                if (
                    !Number.isFinite(value[0]) ||
                    !Number.isFinite(value[1]) ||
                    !Number.isFinite(value[2]) ||
                    !Number.isFinite(value[3]) ||
                    !Number.isFinite(value[4]) ||
                    !Number.isFinite(value[5])
                ) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                listener.direction[0] = value[0];
                listener.direction[1] = value[1];
                listener.direction[2] = value[2];
                listener.up[0] = value[3];
                listener.up[1] = value[4];
                listener.up[2] = value[5];
                AL.updateListenerSpace(AL.currentCtx);
                break;
            default:
                AL.currentCtx.err = 40962;
                return;
        }
    },
    getBufferParam: (funcname, bufferId, param) => {
        if (!AL.currentCtx) {
            return;
        }
        var buf = AL.buffers[bufferId];
        if (!buf || bufferId === 0) {
            AL.currentCtx.err = 40961;
            return;
        }
        switch (param) {
            case 8193:
                return buf.frequency;
            case 8194:
                return buf.bytesPerSample * 8;
            case 8195:
                return buf.channels;
            case 8196:
                return buf.length * buf.bytesPerSample * buf.channels;
            case 8213:
                if (buf.length === 0) {
                    return [0, 0];
                }
                return [
                    (buf.audioBuf._loopStart || 0) * buf.frequency,
                    (buf.audioBuf._loopEnd || buf.length) * buf.frequency,
                ];
            default:
                AL.currentCtx.err = 40962;
                return null;
        }
    },
    setBufferParam: (funcname, bufferId, param, value) => {
        if (!AL.currentCtx) {
            return;
        }
        var buf = AL.buffers[bufferId];
        if (!buf || bufferId === 0) {
            AL.currentCtx.err = 40961;
            return;
        }
        if (value === null) {
            AL.currentCtx.err = 40962;
            return;
        }
        switch (param) {
            case 8196:
                if (value !== 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                break;
            case 8213:
                if (
                    value[0] < 0 ||
                    value[0] > buf.length ||
                    value[1] < 0 ||
                    value[1] > buf.Length ||
                    value[0] >= value[1]
                ) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                if (buf.refCount > 0) {
                    AL.currentCtx.err = 40964;
                    return;
                }
                if (buf.audioBuf) {
                    buf.audioBuf._loopStart = value[0] / buf.frequency;
                    buf.audioBuf._loopEnd = value[1] / buf.frequency;
                }
                break;
            default:
                AL.currentCtx.err = 40962;
                return;
        }
    },
    getSourceParam: (funcname, sourceId, param) => {
        if (!AL.currentCtx) {
            return null;
        }
        var src = AL.currentCtx.sources[sourceId];
        if (!src) {
            AL.currentCtx.err = 40961;
            return null;
        }
        switch (param) {
            case 514:
                return src.relative;
            case 4097:
                return src.coneInnerAngle;
            case 4098:
                return src.coneOuterAngle;
            case 4099:
                return src.pitch;
            case 4100:
                return src.position;
            case 4101:
                return src.direction;
            case 4102:
                return src.velocity;
            case 4103:
                return src.looping;
            case 4105:
                if (src.type === 4136) {
                    return src.bufQueue[0].id;
                }
                return 0;
            case 4106:
                return src.gain.gain.value;
            case 4109:
                return src.minGain;
            case 4110:
                return src.maxGain;
            case 4112:
                return src.state;
            case 4117:
                if (src.bufQueue.length === 1 && src.bufQueue[0].id === 0) {
                    return 0;
                }
                return src.bufQueue.length;
            case 4118:
                if ((src.bufQueue.length === 1 && src.bufQueue[0].id === 0) || src.looping) {
                    return 0;
                }
                return src.bufsProcessed;
            case 4128:
                return src.refDistance;
            case 4129:
                return src.rolloffFactor;
            case 4130:
                return src.coneOuterGain;
            case 4131:
                return src.maxDistance;
            case 4132:
                return AL.sourceTell(src);
            case 4133:
                var offset = AL.sourceTell(src);
                if (offset > 0) {
                    offset *= src.bufQueue[0].frequency;
                }
                return offset;
            case 4134:
                var offset = AL.sourceTell(src);
                if (offset > 0) {
                    offset *= src.bufQueue[0].frequency * src.bufQueue[0].bytesPerSample;
                }
                return offset;
            case 4135:
                return src.type;
            case 4628:
                return src.spatialize;
            case 8201:
                var length = 0;
                var bytesPerFrame = 0;
                for (var i = 0; i < src.bufQueue.length; i++) {
                    length += src.bufQueue[i].length;
                    if (src.bufQueue[i].id !== 0) {
                        bytesPerFrame = src.bufQueue[i].bytesPerSample * src.bufQueue[i].channels;
                    }
                }
                return length * bytesPerFrame;
            case 8202:
                var length = 0;
                for (var i = 0; i < src.bufQueue.length; i++) {
                    length += src.bufQueue[i].length;
                }
                return length;
            case 8203:
                return AL.sourceDuration(src);
            case 53248:
                return src.distanceModel;
            default:
                AL.currentCtx.err = 40962;
                return null;
        }
    },
    setSourceParam: (funcname, sourceId, param, value) => {
        if (!AL.currentCtx) {
            return;
        }
        var src = AL.currentCtx.sources[sourceId];
        if (!src) {
            AL.currentCtx.err = 40961;
            return;
        }
        if (value === null) {
            AL.currentCtx.err = 40962;
            return;
        }
        switch (param) {
            case 514:
                if (value === 1) {
                    src.relative = true;
                    AL.updateSourceSpace(src);
                } else if (value === 0) {
                    src.relative = false;
                    AL.updateSourceSpace(src);
                } else {
                    AL.currentCtx.err = 40963;
                    return;
                }
                break;
            case 4097:
                if (!Number.isFinite(value)) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.coneInnerAngle = value;
                if (src.panner) {
                    src.panner.coneInnerAngle = value % 360;
                }
                break;
            case 4098:
                if (!Number.isFinite(value)) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.coneOuterAngle = value;
                if (src.panner) {
                    src.panner.coneOuterAngle = value % 360;
                }
                break;
            case 4099:
                if (!Number.isFinite(value) || value <= 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                if (src.pitch === value) {
                    break;
                }
                src.pitch = value;
                AL.updateSourceRate(src);
                break;
            case 4100:
                if (!Number.isFinite(value[0]) || !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.position[0] = value[0];
                src.position[1] = value[1];
                src.position[2] = value[2];
                AL.updateSourceSpace(src);
                break;
            case 4101:
                if (!Number.isFinite(value[0]) || !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.direction[0] = value[0];
                src.direction[1] = value[1];
                src.direction[2] = value[2];
                AL.updateSourceSpace(src);
                break;
            case 4102:
                if (!Number.isFinite(value[0]) || !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.velocity[0] = value[0];
                src.velocity[1] = value[1];
                src.velocity[2] = value[2];
                AL.updateSourceSpace(src);
                break;
            case 4103:
                if (value === 1) {
                    src.looping = true;
                    AL.updateSourceTime(src);
                    if (src.type === 4136 && src.audioQueue.length > 0) {
                        var audioSrc = src.audioQueue[0];
                        audioSrc.loop = true;
                        audioSrc._duration = Number.POSITIVE_INFINITY;
                    }
                } else if (value === 0) {
                    src.looping = false;
                    var currentTime = AL.updateSourceTime(src);
                    if (src.type === 4136 && src.audioQueue.length > 0) {
                        var audioSrc = src.audioQueue[0];
                        audioSrc.loop = false;
                        audioSrc._duration = src.bufQueue[0].audioBuf.duration / src.playbackRate;
                        audioSrc._startTime = currentTime - src.bufOffset / src.playbackRate;
                    }
                } else {
                    AL.currentCtx.err = 40963;
                    return;
                }
                break;
            case 4105:
                if (src.state === 4114 || src.state === 4115) {
                    AL.currentCtx.err = 40964;
                    return;
                }
                if (value === 0) {
                    for (var i in src.bufQueue) {
                        src.bufQueue[i].refCount--;
                    }
                    src.bufQueue.length = 1;
                    src.bufQueue[0] = AL.buffers[0];
                    src.bufsProcessed = 0;
                    src.type = 4144;
                } else {
                    var buf = AL.buffers[value];
                    if (!buf) {
                        AL.currentCtx.err = 40963;
                        return;
                    }
                    for (var i in src.bufQueue) {
                        src.bufQueue[i].refCount--;
                    }
                    src.bufQueue.length = 0;
                    buf.refCount++;
                    src.bufQueue = [buf];
                    src.bufsProcessed = 0;
                    src.type = 4136;
                }
                AL.initSourcePanner(src);
                AL.scheduleSourceAudio(src);
                break;
            case 4106:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.gain.gain.value = value;
                break;
            case 4109:
                if (!Number.isFinite(value) || value < 0 || value > Math.min(src.maxGain, 1)) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.minGain = value;
                break;
            case 4110:
                if (!Number.isFinite(value) || value < Math.max(0, src.minGain) || value > 1) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.maxGain = value;
                break;
            case 4128:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.refDistance = value;
                if (src.panner) {
                    src.panner.refDistance = value;
                }
                break;
            case 4129:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.rolloffFactor = value;
                if (src.panner) {
                    src.panner.rolloffFactor = value;
                }
                break;
            case 4130:
                if (!Number.isFinite(value) || value < 0 || value > 1) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.coneOuterGain = value;
                if (src.panner) {
                    src.panner.coneOuterGain = value;
                }
                break;
            case 4131:
                if (!Number.isFinite(value) || value < 0) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.maxDistance = value;
                if (src.panner) {
                    src.panner.maxDistance = value;
                }
                break;
            case 4132:
                if (value < 0 || value > AL.sourceDuration(src)) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.sourceSeek(src, value);
                break;
            case 4133:
                var srcLen = AL.sourceDuration(src);
                if (srcLen > 0) {
                    var frequency;
                    for (var bufId in src.bufQueue) {
                        if (bufId) {
                            frequency = src.bufQueue[bufId].frequency;
                            break;
                        }
                    }
                    value /= frequency;
                }
                if (value < 0 || value > srcLen) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.sourceSeek(src, value);
                break;
            case 4134:
                var srcLen = AL.sourceDuration(src);
                if (srcLen > 0) {
                    var bytesPerSec;
                    for (var bufId in src.bufQueue) {
                        if (bufId) {
                            var buf = src.bufQueue[bufId];
                            bytesPerSec = buf.frequency * buf.bytesPerSample * buf.channels;
                            break;
                        }
                    }
                    value /= bytesPerSec;
                }
                if (value < 0 || value > srcLen) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                AL.sourceSeek(src, value);
                break;
            case 4628:
                if (value !== 0 && value !== 1 && value !== 2) {
                    AL.currentCtx.err = 40963;
                    return;
                }
                src.spatialize = value;
                AL.initSourcePanner(src);
                break;
            case 8201:
            case 8202:
            case 8203:
                AL.currentCtx.err = 40964;
                break;
            case 53248:
                switch (value) {
                    case 0:
                    case 53249:
                    case 53250:
                    case 53251:
                    case 53252:
                    case 53253:
                    case 53254:
                        src.distanceModel = value;
                        if (AL.currentCtx.sourceDistanceModel) {
                            AL.updateContextGlobal(AL.currentCtx);
                        }
                        break;
                    default:
                        AL.currentCtx.err = 40963;
                        return;
                }
                break;
            default:
                AL.currentCtx.err = 40962;
                return;
        }
    },
    captures: {},
    sharedCaptureAudioCtx: null,
    requireValidCaptureDevice: (deviceId, funcname) => {
        if (deviceId === 0) {
            AL.alcErr = 40961;
            return null;
        }
        var c = AL.captures[deviceId];
        if (!c) {
            AL.alcErr = 40961;
            return null;
        }
        var err = c.mediaStreamError;
        if (err) {
            AL.alcErr = 40961;
            return null;
        }
        return c;
    },
};
var _alBufferData = (bufferId, format, pData, size, freq) => {
    if (!AL.currentCtx) {
        return;
    }
    var buf = AL.buffers[bufferId];
    if (!buf) {
        AL.currentCtx.err = 40963;
        return;
    }
    if (freq <= 0) {
        AL.currentCtx.err = 40963;
        return;
    }
    var audioBuf = null;
    try {
        switch (format) {
            case 4352:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(1, size, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    for (var i = 0; i < size; ++i) {
                        channel0[i] = HEAPU8[pData++] * 0.0078125 - 1;
                    }
                }
                buf.bytesPerSample = 1;
                buf.channels = 1;
                buf.length = size;
                break;
            case 4353:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(1, size >> 1, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    pData >>= 1;
                    for (var i = 0; i < size >> 1; ++i) {
                        channel0[i] = HEAP16[pData++] * 30517578125e-15;
                    }
                }
                buf.bytesPerSample = 2;
                buf.channels = 1;
                buf.length = size >> 1;
                break;
            case 4354:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(2, size >> 1, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    var channel1 = audioBuf.getChannelData(1);
                    for (var i = 0; i < size >> 1; ++i) {
                        channel0[i] = HEAPU8[pData++] * 0.0078125 - 1;
                        channel1[i] = HEAPU8[pData++] * 0.0078125 - 1;
                    }
                }
                buf.bytesPerSample = 1;
                buf.channels = 2;
                buf.length = size >> 1;
                break;
            case 4355:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(2, size >> 2, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    var channel1 = audioBuf.getChannelData(1);
                    pData >>= 1;
                    for (var i = 0; i < size >> 2; ++i) {
                        channel0[i] = HEAP16[pData++] * 30517578125e-15;
                        channel1[i] = HEAP16[pData++] * 30517578125e-15;
                    }
                }
                buf.bytesPerSample = 2;
                buf.channels = 2;
                buf.length = size >> 2;
                break;
            case 65552:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(1, size >> 2, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    pData >>= 2;
                    for (var i = 0; i < size >> 2; ++i) {
                        channel0[i] = HEAPF32[pData++];
                    }
                }
                buf.bytesPerSample = 4;
                buf.channels = 1;
                buf.length = size >> 2;
                break;
            case 65553:
                if (size > 0) {
                    audioBuf = AL.currentCtx.audioCtx.createBuffer(2, size >> 3, freq);
                    var channel0 = audioBuf.getChannelData(0);
                    var channel1 = audioBuf.getChannelData(1);
                    pData >>= 2;
                    for (var i = 0; i < size >> 3; ++i) {
                        channel0[i] = HEAPF32[pData++];
                        channel1[i] = HEAPF32[pData++];
                    }
                }
                buf.bytesPerSample = 4;
                buf.channels = 2;
                buf.length = size >> 3;
                break;
            default:
                AL.currentCtx.err = 40963;
                return;
        }
        buf.frequency = freq;
        buf.audioBuf = audioBuf;
    } catch (e) {
        AL.currentCtx.err = 40963;
        return;
    }
};
var _alDeleteBuffers = (count, pBufferIds) => {
    if (!AL.currentCtx) {
        return;
    }
    for (var i = 0; i < count; ++i) {
        var bufId = HEAP32[(pBufferIds + i * 4) >> 2];
        if (bufId === 0) {
            continue;
        }
        if (!AL.buffers[bufId]) {
            AL.currentCtx.err = 40961;
            return;
        }
        if (AL.buffers[bufId].refCount) {
            AL.currentCtx.err = 40964;
            return;
        }
    }
    for (var i = 0; i < count; ++i) {
        var bufId = HEAP32[(pBufferIds + i * 4) >> 2];
        if (bufId === 0) {
            continue;
        }
        AL.deviceRefCounts[AL.buffers[bufId].deviceId]--;
        delete AL.buffers[bufId];
        AL.freeIds.push(bufId);
    }
};
var _alSourcei = (sourceId, param, value) => {
    switch (param) {
        case 514:
        case 4097:
        case 4098:
        case 4103:
        case 4105:
        case 4128:
        case 4129:
        case 4131:
        case 4132:
        case 4133:
        case 4134:
        case 4628:
        case 8201:
        case 8202:
        case 53248:
            AL.setSourceParam("alSourcei", sourceId, param, value);
            break;
        default:
            AL.setSourceParam("alSourcei", sourceId, param, null);
            break;
    }
};
var _alDeleteSources = (count, pSourceIds) => {
    if (!AL.currentCtx) {
        return;
    }
    for (var i = 0; i < count; ++i) {
        var srcId = HEAP32[(pSourceIds + i * 4) >> 2];
        if (!AL.currentCtx.sources[srcId]) {
            AL.currentCtx.err = 40961;
            return;
        }
    }
    for (var i = 0; i < count; ++i) {
        var srcId = HEAP32[(pSourceIds + i * 4) >> 2];
        AL.setSourceState(AL.currentCtx.sources[srcId], 4116);
        _alSourcei(srcId, 4105, 0);
        delete AL.currentCtx.sources[srcId];
        AL.freeIds.push(srcId);
    }
};
var _alDistanceModel = (model) => {
    AL.setGlobalParam("alDistanceModel", 53248, model);
};
var _alGenBuffers = (count, pBufferIds) => {
    if (!AL.currentCtx) {
        return;
    }
    for (var i = 0; i < count; ++i) {
        var buf = {
            deviceId: AL.currentCtx.deviceId,
            id: AL.newId(),
            refCount: 0,
            audioBuf: null,
            frequency: 0,
            bytesPerSample: 2,
            channels: 1,
            length: 0,
        };
        AL.deviceRefCounts[buf.deviceId]++;
        AL.buffers[buf.id] = buf;
        HEAP32[(pBufferIds + i * 4) >> 2] = buf.id;
    }
};
var _alGenSources = (count, pSourceIds) => {
    if (!AL.currentCtx) {
        return;
    }
    for (var i = 0; i < count; ++i) {
        var gain = AL.currentCtx.audioCtx.createGain();
        gain.connect(AL.currentCtx.gain);
        var src = {
            context: AL.currentCtx,
            id: AL.newId(),
            type: 4144,
            state: 4113,
            bufQueue: [AL.buffers[0]],
            audioQueue: [],
            looping: false,
            pitch: 1,
            dopplerShift: 1,
            gain,
            minGain: 0,
            maxGain: 1,
            panner: null,
            bufsProcessed: 0,
            bufStartTime: Number.NEGATIVE_INFINITY,
            bufOffset: 0,
            relative: false,
            refDistance: 1,
            maxDistance: 340282e33,
            rolloffFactor: 1,
            position: [0, 0, 0],
            velocity: [0, 0, 0],
            direction: [0, 0, 0],
            coneOuterGain: 0,
            coneInnerAngle: 360,
            coneOuterAngle: 360,
            distanceModel: 53250,
            spatialize: 2,
            get playbackRate() {
                return this.pitch * this.dopplerShift;
            },
        };
        AL.currentCtx.sources[src.id] = src;
        HEAP32[(pSourceIds + i * 4) >> 2] = src.id;
    }
};
var _alGetError = () => {
    if (!AL.currentCtx) {
        return 40964;
    }
    var err = AL.currentCtx.err;
    AL.currentCtx.err = 0;
    return err;
};
var _alGetSourcei = (sourceId, param, pValue) => {
    var val = AL.getSourceParam("alGetSourcei", sourceId, param);
    if (val === null) {
        return;
    }
    if (!pValue) {
        AL.currentCtx.err = 40963;
        return;
    }
    switch (param) {
        case 514:
        case 4097:
        case 4098:
        case 4103:
        case 4105:
        case 4112:
        case 4117:
        case 4118:
        case 4128:
        case 4129:
        case 4131:
        case 4132:
        case 4133:
        case 4134:
        case 4135:
        case 4628:
        case 8201:
        case 8202:
        case 53248:
            HEAP32[pValue >> 2] = val;
            break;
        default:
            AL.currentCtx.err = 40962;
            return;
    }
};
var _alListenerf = (param, value) => {
    switch (param) {
        case 4106:
            AL.setListenerParam("alListenerf", param, value);
            break;
        default:
            AL.setListenerParam("alListenerf", param, null);
            break;
    }
};
var _alListenerfv = (param, pValues) => {
    if (!AL.currentCtx) {
        return;
    }
    if (!pValues) {
        AL.currentCtx.err = 40963;
        return;
    }
    switch (param) {
        case 4100:
        case 4102:
            AL.paramArray[0] = HEAPF32[pValues >> 2];
            AL.paramArray[1] = HEAPF32[(pValues + 4) >> 2];
            AL.paramArray[2] = HEAPF32[(pValues + 8) >> 2];
            AL.setListenerParam("alListenerfv", param, AL.paramArray);
            break;
        case 4111:
            AL.paramArray[0] = HEAPF32[pValues >> 2];
            AL.paramArray[1] = HEAPF32[(pValues + 4) >> 2];
            AL.paramArray[2] = HEAPF32[(pValues + 8) >> 2];
            AL.paramArray[3] = HEAPF32[(pValues + 12) >> 2];
            AL.paramArray[4] = HEAPF32[(pValues + 16) >> 2];
            AL.paramArray[5] = HEAPF32[(pValues + 20) >> 2];
            AL.setListenerParam("alListenerfv", param, AL.paramArray);
            break;
        default:
            AL.setListenerParam("alListenerfv", param, null);
            break;
    }
};
var _alSource3f = (sourceId, param, value0, value1, value2) => {
    switch (param) {
        case 4100:
        case 4101:
        case 4102:
            AL.paramArray[0] = value0;
            AL.paramArray[1] = value1;
            AL.paramArray[2] = value2;
            AL.setSourceParam("alSource3f", sourceId, param, AL.paramArray);
            break;
        default:
            AL.setSourceParam("alSource3f", sourceId, param, null);
            break;
    }
};
var _alSourcePlay = (sourceId) => {
    if (!AL.currentCtx) {
        return;
    }
    var src = AL.currentCtx.sources[sourceId];
    if (!src) {
        AL.currentCtx.err = 40961;
        return;
    }
    AL.setSourceState(src, 4114);
};
var _alSourcef = (sourceId, param, value) => {
    switch (param) {
        case 4097:
        case 4098:
        case 4099:
        case 4106:
        case 4109:
        case 4110:
        case 4128:
        case 4129:
        case 4130:
        case 4131:
        case 4132:
        case 4133:
        case 4134:
        case 8203:
            AL.setSourceParam("alSourcef", sourceId, param, value);
            break;
        default:
            AL.setSourceParam("alSourcef", sourceId, param, null);
            break;
    }
};
var _alcCloseDevice = (deviceId) => {
    if (!(deviceId in AL.deviceRefCounts) || AL.deviceRefCounts[deviceId] > 0) {
        return 0;
    }
    delete AL.deviceRefCounts[deviceId];
    AL.freeIds.push(deviceId);
    return 1;
};
var autoResumeAudioContext = (ctx) => {
    for (var event of ["keydown", "mousedown", "touchstart"]) {
        for (var element of [document, document.getElementById("canvas")]) {
            element?.addEventListener(
                event,
                () => {
                    if (ctx.state === "suspended") ctx.resume();
                },
                { once: true }
            );
        }
    }
};
var _alcCreateContext = (deviceId, pAttrList) => {
    if (!(deviceId in AL.deviceRefCounts)) {
        AL.alcErr = 40961;
        return 0;
    }
    var options = null;
    var attrs = [];
    var hrtf = null;
    pAttrList >>= 2;
    if (pAttrList) {
        var attr = 0;
        var val = 0;
        while (true) {
            attr = HEAP32[pAttrList++];
            attrs.push(attr);
            if (attr === 0) {
                break;
            }
            val = HEAP32[pAttrList++];
            attrs.push(val);
            switch (attr) {
                case 4103:
                    if (!options) {
                        options = {};
                    }
                    options.sampleRate = val;
                    break;
                case 4112:
                case 4113:
                    break;
                case 6546:
                    switch (val) {
                        case 0:
                            hrtf = false;
                            break;
                        case 1:
                            hrtf = true;
                            break;
                        case 2:
                            break;
                        default:
                            AL.alcErr = 40964;
                            return 0;
                    }
                    break;
                case 6550:
                    if (val !== 0) {
                        AL.alcErr = 40964;
                        return 0;
                    }
                    break;
                default:
                    AL.alcErr = 40964;
                    return 0;
            }
        }
    }
    var AudioContext = window.AudioContext || window.webkitAudioContext;
    var ac = null;
    try {
        if (options) {
            ac = new AudioContext(options);
        } else {
            ac = new AudioContext();
        }
    } catch (e) {
        if (e.name === "NotSupportedError") {
            AL.alcErr = 40964;
        } else {
            AL.alcErr = 40961;
        }
        return 0;
    }
    autoResumeAudioContext(ac);
    if (typeof ac.createGain == "undefined") {
        ac.createGain = ac.createGainNode;
    }
    var gain = ac.createGain();
    gain.connect(ac.destination);
    var ctx = {
        deviceId,
        id: AL.newId(),
        attrs,
        audioCtx: ac,
        listener: { position: [0, 0, 0], velocity: [0, 0, 0], direction: [0, 0, 0], up: [0, 0, 0] },
        sources: [],
        interval: setInterval(() => AL.scheduleContextAudio(ctx), AL.QUEUE_INTERVAL),
        gain,
        distanceModel: 53250,
        speedOfSound: 343.3,
        dopplerFactor: 1,
        sourceDistanceModel: false,
        hrtf: hrtf || false,
        _err: 0,
        get err() {
            return this._err;
        },
        set err(val) {
            if (this._err === 0 || val === 0) {
                this._err = val;
            }
        },
    };
    AL.deviceRefCounts[deviceId]++;
    AL.contexts[ctx.id] = ctx;
    if (hrtf !== null) {
        for (var ctxId in AL.contexts) {
            var c = AL.contexts[ctxId];
            if (c.deviceId === deviceId) {
                c.hrtf = hrtf;
                AL.updateContextGlobal(c);
            }
        }
    }
    return ctx.id;
};
var _alcDestroyContext = (contextId) => {
    var ctx = AL.contexts[contextId];
    if (AL.currentCtx === ctx) {
        AL.alcErr = 40962;
        return;
    }
    if (AL.contexts[contextId].interval) {
        clearInterval(AL.contexts[contextId].interval);
    }
    AL.deviceRefCounts[ctx.deviceId]--;
    delete AL.contexts[contextId];
    AL.freeIds.push(contextId);
};
var _alcMakeContextCurrent = (contextId) => {
    if (contextId === 0) {
        AL.currentCtx = null;
    } else {
        AL.currentCtx = AL.contexts[contextId];
    }
    return 1;
};
var _alcOpenDevice = (pDeviceName) => {
    if (pDeviceName) {
        var name = UTF8ToString(pDeviceName);
        if (name !== AL.DEVICE_NAME) {
            return 0;
        }
    }
    if (globalThis.AudioContext || globalThis.webkitAudioContext) {
        var deviceId = AL.newId();
        AL.deviceRefCounts[deviceId] = 0;
        return deviceId;
    }
    return 0;
};
var webgl_enable_ANGLE_instanced_arrays = (ctx) => {
    var ext = ctx.getExtension("ANGLE_instanced_arrays");
    if (ext) {
        ctx["vertexAttribDivisor"] = (index, divisor) => ext["vertexAttribDivisorANGLE"](index, divisor);
        ctx["drawArraysInstanced"] = (mode, first, count, primcount) =>
            ext["drawArraysInstancedANGLE"](mode, first, count, primcount);
        ctx["drawElementsInstanced"] = (mode, count, type, indices, primcount) =>
            ext["drawElementsInstancedANGLE"](mode, count, type, indices, primcount);
        return 1;
    }
};
var webgl_enable_OES_vertex_array_object = (ctx) => {
    var ext = ctx.getExtension("OES_vertex_array_object");
    if (ext) {
        ctx["createVertexArray"] = () => ext["createVertexArrayOES"]();
        ctx["deleteVertexArray"] = (vao) => ext["deleteVertexArrayOES"](vao);
        ctx["bindVertexArray"] = (vao) => ext["bindVertexArrayOES"](vao);
        ctx["isVertexArray"] = (vao) => ext["isVertexArrayOES"](vao);
        return 1;
    }
};
var webgl_enable_WEBGL_draw_buffers = (ctx) => {
    var ext = ctx.getExtension("WEBGL_draw_buffers");
    if (ext) {
        ctx["drawBuffers"] = (n, bufs) => ext["drawBuffersWEBGL"](n, bufs);
        return 1;
    }
};
var webgl_enable_EXT_polygon_offset_clamp = (ctx) =>
    !!(ctx.extPolygonOffsetClamp = ctx.getExtension("EXT_polygon_offset_clamp"));
var webgl_enable_EXT_clip_control = (ctx) => !!(ctx.extClipControl = ctx.getExtension("EXT_clip_control"));
var webgl_enable_WEBGL_polygon_mode = (ctx) => !!(ctx.webglPolygonMode = ctx.getExtension("WEBGL_polygon_mode"));
var webgl_enable_WEBGL_multi_draw = (ctx) => !!(ctx.multiDrawWebgl = ctx.getExtension("WEBGL_multi_draw"));
var getEmscriptenSupportedExtensions = (ctx) => {
    var supportedExtensions = [
        "ANGLE_instanced_arrays",
        "EXT_blend_minmax",
        "EXT_disjoint_timer_query",
        "EXT_frag_depth",
        "EXT_shader_texture_lod",
        "EXT_sRGB",
        "OES_element_index_uint",
        "OES_fbo_render_mipmap",
        "OES_standard_derivatives",
        "OES_texture_float",
        "OES_texture_half_float",
        "OES_texture_half_float_linear",
        "OES_vertex_array_object",
        "WEBGL_color_buffer_float",
        "WEBGL_depth_texture",
        "WEBGL_draw_buffers",
        "EXT_clip_control",
        "EXT_color_buffer_half_float",
        "EXT_depth_clamp",
        "EXT_float_blend",
        "EXT_polygon_offset_clamp",
        "EXT_texture_compression_bptc",
        "EXT_texture_compression_rgtc",
        "EXT_texture_filter_anisotropic",
        "KHR_parallel_shader_compile",
        "OES_texture_float_linear",
        "WEBGL_blend_func_extended",
        "WEBGL_compressed_texture_astc",
        "WEBGL_compressed_texture_etc",
        "WEBGL_compressed_texture_etc1",
        "WEBGL_compressed_texture_s3tc",
        "WEBGL_compressed_texture_s3tc_srgb",
        "WEBGL_debug_renderer_info",
        "WEBGL_debug_shaders",
        "WEBGL_lose_context",
        "WEBGL_multi_draw",
        "WEBGL_polygon_mode",
    ];
    return (ctx.getSupportedExtensions() || []).filter((ext) => supportedExtensions.includes(ext));
};
var registerPreMainLoop = (f) => {
    typeof MainLoop != "undefined" && MainLoop.preMainLoop.push(f);
};
var GL = {
    counter: 1,
    buffers: [],
    programs: [],
    framebuffers: [],
    renderbuffers: [],
    textures: [],
    shaders: [],
    vaos: [],
    contexts: [],
    offscreenCanvases: {},
    queries: [],
    byteSizeByTypeRoot: 5120,
    byteSizeByType: [1, 1, 2, 2, 4, 4, 4, 2, 3, 4, 8],
    stringCache: {},
    unpackAlignment: 4,
    unpackRowLength: 0,
    recordError: (errorCode) => {
        if (!GL.lastError) {
            GL.lastError = errorCode;
        }
    },
    getNewId: (table) => {
        var ret = GL.counter++;
        for (var i = table.length; i < ret; i++) {
            table[i] = null;
        }
        return ret;
    },
    genObject: (n, buffers, createFunction, objectTable) => {
        for (var i = 0; i < n; i++) {
            var buffer = GLctx[createFunction]();
            var id = buffer && GL.getNewId(objectTable);
            if (buffer) {
                buffer.name = id;
                objectTable[id] = buffer;
            } else {
                GL.recordError(1282);
            }
            HEAP32[(buffers + i * 4) >> 2] = id;
        }
    },
    MAX_TEMP_BUFFER_SIZE: 2097152,
    numTempVertexBuffersPerSize: 64,
    log2ceilLookup: (i) => 32 - Math.clz32(i === 0 ? 0 : i - 1),
    generateTempBuffers: (quads, context) => {
        var largestIndex = GL.log2ceilLookup(GL.MAX_TEMP_BUFFER_SIZE);
        context.tempVertexBufferCounters1 = [];
        context.tempVertexBufferCounters2 = [];
        context.tempVertexBufferCounters1.length = context.tempVertexBufferCounters2.length = largestIndex + 1;
        context.tempVertexBuffers1 = [];
        context.tempVertexBuffers2 = [];
        context.tempVertexBuffers1.length = context.tempVertexBuffers2.length = largestIndex + 1;
        context.tempIndexBuffers = [];
        context.tempIndexBuffers.length = largestIndex + 1;
        for (var i = 0; i <= largestIndex; ++i) {
            context.tempIndexBuffers[i] = null;
            context.tempVertexBufferCounters1[i] = context.tempVertexBufferCounters2[i] = 0;
            var ringbufferLength = GL.numTempVertexBuffersPerSize;
            context.tempVertexBuffers1[i] = [];
            context.tempVertexBuffers2[i] = [];
            var ringbuffer1 = context.tempVertexBuffers1[i];
            var ringbuffer2 = context.tempVertexBuffers2[i];
            ringbuffer1.length = ringbuffer2.length = ringbufferLength;
            for (var j = 0; j < ringbufferLength; ++j) {
                ringbuffer1[j] = ringbuffer2[j] = null;
            }
        }
        if (quads) {
            context.tempQuadIndexBuffer = GLctx.createBuffer();
            context.GLctx.bindBuffer(34963, context.tempQuadIndexBuffer);
            var numIndexes = GL.MAX_TEMP_BUFFER_SIZE >> 1;
            var quadIndexes = new Uint16Array(numIndexes);
            var i = 0,
                v = 0;
            while (1) {
                quadIndexes[i++] = v;
                if (i >= numIndexes) break;
                quadIndexes[i++] = v + 1;
                if (i >= numIndexes) break;
                quadIndexes[i++] = v + 2;
                if (i >= numIndexes) break;
                quadIndexes[i++] = v;
                if (i >= numIndexes) break;
                quadIndexes[i++] = v + 2;
                if (i >= numIndexes) break;
                quadIndexes[i++] = v + 3;
                if (i >= numIndexes) break;
                v += 4;
            }
            context.GLctx.bufferData(34963, quadIndexes, 35044);
            context.GLctx.bindBuffer(34963, null);
        }
    },
    getTempVertexBuffer: (sizeBytes) => {
        var idx = GL.log2ceilLookup(sizeBytes);
        var ringbuffer = GL.currentContext.tempVertexBuffers1[idx];
        var nextFreeBufferIndex = GL.currentContext.tempVertexBufferCounters1[idx];
        GL.currentContext.tempVertexBufferCounters1[idx] =
            (GL.currentContext.tempVertexBufferCounters1[idx] + 1) & (GL.numTempVertexBuffersPerSize - 1);
        var vbo = ringbuffer[nextFreeBufferIndex];
        if (vbo) {
            return vbo;
        }
        var prevVBO = GLctx.getParameter(34964);
        ringbuffer[nextFreeBufferIndex] = GLctx.createBuffer();
        GLctx.bindBuffer(34962, ringbuffer[nextFreeBufferIndex]);
        GLctx.bufferData(34962, 1 << idx, 35048);
        GLctx.bindBuffer(34962, prevVBO);
        return ringbuffer[nextFreeBufferIndex];
    },
    getTempIndexBuffer: (sizeBytes) => {
        var idx = GL.log2ceilLookup(sizeBytes);
        var ibo = GL.currentContext.tempIndexBuffers[idx];
        if (ibo) {
            return ibo;
        }
        var prevIBO = GLctx.getParameter(34965);
        GL.currentContext.tempIndexBuffers[idx] = GLctx.createBuffer();
        GLctx.bindBuffer(34963, GL.currentContext.tempIndexBuffers[idx]);
        GLctx.bufferData(34963, 1 << idx, 35048);
        GLctx.bindBuffer(34963, prevIBO);
        return GL.currentContext.tempIndexBuffers[idx];
    },
    newRenderingFrameStarted: () => {
        if (!GL.currentContext) {
            return;
        }
        var vb = GL.currentContext.tempVertexBuffers1;
        GL.currentContext.tempVertexBuffers1 = GL.currentContext.tempVertexBuffers2;
        GL.currentContext.tempVertexBuffers2 = vb;
        vb = GL.currentContext.tempVertexBufferCounters1;
        GL.currentContext.tempVertexBufferCounters1 = GL.currentContext.tempVertexBufferCounters2;
        GL.currentContext.tempVertexBufferCounters2 = vb;
        var largestIndex = GL.log2ceilLookup(GL.MAX_TEMP_BUFFER_SIZE);
        for (var i = 0; i <= largestIndex; ++i) {
            GL.currentContext.tempVertexBufferCounters1[i] = 0;
        }
    },
    getSource: (shader, count, string, length) => {
        var source = "";
        for (var i = 0; i < count; ++i) {
            var len = length ? HEAPU32[(length + i * 4) >> 2] : undefined;
            source += UTF8ToString(HEAPU32[(string + i * 4) >> 2], len);
        }
        var type = GLctx.getShaderParameter(GL.shaders[shader], 35663);
        if (type == 35632) {
            if (
                GLEmulation.findToken(source, "dFdx") ||
                GLEmulation.findToken(source, "dFdy") ||
                GLEmulation.findToken(source, "fwidth")
            ) {
                source = "#extension GL_OES_standard_derivatives : enable\n" + source;
                var extension = GLctx.getExtension("OES_standard_derivatives");
            }
        }
        return source;
    },
    createContext: (canvas, webGLContextAttributes) => {
        if (!canvas.getContextSafariWebGL2Fixed) {
            canvas.getContextSafariWebGL2Fixed = canvas.getContext;
            function fixedGetContext(ver, attrs) {
                var gl = canvas.getContextSafariWebGL2Fixed(ver, attrs);
                return (ver == "webgl") == gl instanceof WebGLRenderingContext ? gl : null;
            }
            canvas.getContext = fixedGetContext;
        }
        var ctx = canvas.getContext("webgl", webGLContextAttributes);
        if (!ctx) return 0;
        var handle = GL.registerContext(ctx, webGLContextAttributes);
        return handle;
    },
    registerContext: (ctx, webGLContextAttributes) => {
        var handle = GL.getNewId(GL.contexts);
        var context = {
            handle,
            attributes: webGLContextAttributes,
            version: webGLContextAttributes.majorVersion,
            GLctx: ctx,
        };
        if (ctx.canvas) ctx.canvas.GLctxObject = context;
        GL.contexts[handle] = context;
        if (
            typeof webGLContextAttributes.enableExtensionsByDefault == "undefined" ||
            webGLContextAttributes.enableExtensionsByDefault
        ) {
            GL.initExtensions(context);
        }
        return handle;
    },
    makeContextCurrent: (contextHandle) => {
        GL.currentContext = GL.contexts[contextHandle];
        Module["ctx"] = GLctx = GL.currentContext?.GLctx;
        return !(contextHandle && !GLctx);
    },
    getContext: (contextHandle) => GL.contexts[contextHandle],
    deleteContext: (contextHandle) => {
        if (GL.currentContext === GL.contexts[contextHandle]) {
            GL.currentContext = null;
        }
        if (typeof JSEvents == "object") {
            JSEvents.removeAllHandlersOnTarget(GL.contexts[contextHandle].GLctx.canvas);
        }
        if (GL.contexts[contextHandle]?.GLctx.canvas) {
            GL.contexts[contextHandle].GLctx.canvas.GLctxObject = undefined;
        }
        GL.contexts[contextHandle] = null;
    },
    initExtensions: (context) => {
        context ||= GL.currentContext;
        if (context.initExtensionsDone) return;
        context.initExtensionsDone = true;
        var GLctx = context.GLctx;
        context.compressionExt = GLctx.getExtension("WEBGL_compressed_texture_s3tc");
        context.anisotropicExt = GLctx.getExtension("EXT_texture_filter_anisotropic");
        webgl_enable_WEBGL_multi_draw(GLctx);
        webgl_enable_EXT_polygon_offset_clamp(GLctx);
        webgl_enable_EXT_clip_control(GLctx);
        webgl_enable_WEBGL_polygon_mode(GLctx);
        webgl_enable_ANGLE_instanced_arrays(GLctx);
        webgl_enable_OES_vertex_array_object(GLctx);
        webgl_enable_WEBGL_draw_buffers(GLctx);
        {
            GLctx.disjointTimerQueryExt = GLctx.getExtension("EXT_disjoint_timer_query");
        }
        for (var ext of getEmscriptenSupportedExtensions(GLctx)) {
            if (!ext.includes("lose_context") && !ext.includes("debug")) {
                GLctx.getExtension(ext);
            }
        }
    },
};
var GLctx;
function getFullscreenElement() {
    return (
        document.fullscreenElement ||
        document.mozFullScreenElement ||
        document.webkitFullscreenElement ||
        document.webkitCurrentFullScreenElement ||
        document.msFullscreenElement
    );
}
var safeSetTimeout = (func, timeout) =>
    setTimeout(() => {
        callUserCallback(func);
    }, timeout);
var warnOnce = (text) => {
    warnOnce.shown ||= {};
    if (!warnOnce.shown[text]) {
        warnOnce.shown[text] = 1;
        if (ENVIRONMENT_IS_NODE) text = "warning: " + text;
        err(text);
    }
};
var Browser = {
    useWebGL: false,
    isFullscreen: false,
    pointerLock: false,
    moduleContextCreatedCallbacks: [],
    workers: [],
    preloadedImages: {},
    preloadedAudios: {},
    getCanvas: () => Module["canvas"],
    init() {
        if (Browser.initted) return;
        Browser.initted = true;
        var imagePlugin = {};
        imagePlugin["canHandle"] = (name) => !Module["noImageDecoding"] && /\.(jpg|jpeg|png|bmp|webp)$/i.test(name);
        imagePlugin["handle"] = async (byteArray, name) => {
            var b = new Blob([byteArray], { type: Browser.getMimetype(name) });
            if (b.size !== byteArray.length) {
                b = new Blob([new Uint8Array(byteArray).buffer], { type: Browser.getMimetype(name) });
            }
            var url = URL.createObjectURL(b);
            return new Promise((resolve, reject) => {
                var img = new Image();
                img.onload = () => {
                    var canvas = document.createElement("canvas");
                    canvas.width = img.width;
                    canvas.height = img.height;
                    var ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0);
                    Browser.preloadedImages[name] = canvas;
                    URL.revokeObjectURL(url);
                    resolve(byteArray);
                };
                img.onerror = (event) => {
                    err(`Image ${url} could not be decoded`);
                    reject();
                };
                img.src = url;
            });
        };
        preloadPlugins.push(imagePlugin);
        var audioPlugin = {};
        audioPlugin["canHandle"] = (name) =>
            !Module["noAudioDecoding"] && name.slice(-4) in { ".ogg": 1, ".wav": 1, ".mp3": 1 };
        audioPlugin["handle"] = async (byteArray, name) =>
            new Promise((resolve, reject) => {
                var done = false;
                function finish(audio) {
                    if (done) return;
                    done = true;
                    Browser.preloadedAudios[name] = audio;
                    resolve(byteArray);
                }
                var b = new Blob([byteArray], { type: Browser.getMimetype(name) });
                var url = URL.createObjectURL(b);
                var audio = new Audio();
                audio.addEventListener("canplaythrough", () => finish(audio), false);
                audio.onerror = (event) => {
                    if (done) return;
                    err(`warning: browser could not fully decode audio ${name}, trying slower base64 approach`);
                    function encode64(data) {
                        var BASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                        var PAD = "=";
                        var ret = "";
                        var leftchar = 0;
                        var leftbits = 0;
                        for (var i = 0; i < data.length; i++) {
                            leftchar = (leftchar << 8) | data[i];
                            leftbits += 8;
                            while (leftbits >= 6) {
                                var curr = (leftchar >> (leftbits - 6)) & 63;
                                leftbits -= 6;
                                ret += BASE[curr];
                            }
                        }
                        if (leftbits == 2) {
                            ret += BASE[(leftchar & 3) << 4];
                            ret += PAD + PAD;
                        } else if (leftbits == 4) {
                            ret += BASE[(leftchar & 15) << 2];
                            ret += PAD;
                        }
                        return ret;
                    }
                    audio.src = "data:audio/x-" + name.slice(-3) + ";base64," + encode64(byteArray);
                    finish(audio);
                };
                audio.src = url;
                safeSetTimeout(() => {
                    finish(audio);
                }, 1e4);
            });
        preloadPlugins.push(audioPlugin);
        function pointerLockChange() {
            var canvas = Browser.getCanvas();
            Browser.pointerLock = document.pointerLockElement === canvas;
        }
        var canvas = Browser.getCanvas();
        if (canvas) {
            document.addEventListener("pointerlockchange", pointerLockChange, false);
            if (Module["elementPointerLock"]) {
                canvas.addEventListener(
                    "click",
                    (ev) => {
                        if (!Browser.pointerLock && Browser.getCanvas().requestPointerLock) {
                            Browser.getCanvas().requestPointerLock();
                            ev.preventDefault();
                        }
                    },
                    false
                );
            }
        }
    },
    createContext(canvas, useWebGL, setInModule, webGLContextAttributes) {
        if (useWebGL && Module["ctx"] && canvas == Browser.getCanvas()) return Module["ctx"];
        var ctx;
        var contextHandle;
        if (useWebGL) {
            var contextAttributes = { antialias: false, alpha: false, majorVersion: 1 };
            if (webGLContextAttributes) {
                for (var attribute in webGLContextAttributes) {
                    contextAttributes[attribute] = webGLContextAttributes[attribute];
                }
            }
            if (typeof GL != "undefined") {
                contextHandle = GL.createContext(canvas, contextAttributes);
                if (contextHandle) {
                    ctx = GL.getContext(contextHandle).GLctx;
                }
            }
        } else {
            ctx = canvas.getContext("2d");
        }
        if (!ctx) return null;
        if (setInModule) {
            Module["ctx"] = ctx;
            if (useWebGL) GL.makeContextCurrent(contextHandle);
            Browser.useWebGL = useWebGL;
            Browser.moduleContextCreatedCallbacks.forEach((callback) => callback());
            Browser.init();
        }
        return ctx;
    },
    fullscreenHandlersInstalled: false,
    lockPointer: undefined,
    resizeCanvas: undefined,
    requestFullscreen(lockPointer, resizeCanvas) {
        Browser.lockPointer = lockPointer;
        Browser.resizeCanvas = resizeCanvas;
        if (typeof Browser.lockPointer == "undefined") Browser.lockPointer = true;
        if (typeof Browser.resizeCanvas == "undefined") Browser.resizeCanvas = false;
        var canvas = Browser.getCanvas();
        function fullscreenChange() {
            Browser.isFullscreen = false;
            var canvasContainer = canvas.parentNode;
            if (getFullscreenElement() === canvasContainer) {
                canvas.exitFullscreen = Browser.exitFullscreen;
                if (Browser.lockPointer) canvas.requestPointerLock();
                Browser.isFullscreen = true;
                if (Browser.resizeCanvas) {
                    Browser.setFullscreenCanvasSize();
                } else {
                    Browser.updateCanvasDimensions(canvas);
                }
            } else {
                canvasContainer.parentNode.insertBefore(canvas, canvasContainer);
                canvasContainer.parentNode.removeChild(canvasContainer);
                if (Browser.resizeCanvas) {
                    Browser.setWindowedCanvasSize();
                } else {
                    Browser.updateCanvasDimensions(canvas);
                }
            }
            Module["onFullScreen"]?.(Browser.isFullscreen);
            Module["onFullscreen"]?.(Browser.isFullscreen);
        }
        if (!Browser.fullscreenHandlersInstalled) {
            Browser.fullscreenHandlersInstalled = true;
            document.addEventListener("fullscreenchange", fullscreenChange, false);
            document.addEventListener("mozfullscreenchange", fullscreenChange, false);
            document.addEventListener("webkitfullscreenchange", fullscreenChange, false);
            document.addEventListener("MSFullscreenChange", fullscreenChange, false);
        }
        var canvasContainer = document.createElement("div");
        canvas.parentNode.insertBefore(canvasContainer, canvas);
        canvasContainer.appendChild(canvas);
        canvasContainer.requestFullscreen =
            canvasContainer["requestFullscreen"] ||
            canvasContainer["mozRequestFullScreen"] ||
            canvasContainer["msRequestFullscreen"] ||
            (canvasContainer["webkitRequestFullscreen"]
                ? () => canvasContainer["webkitRequestFullscreen"](Element["ALLOW_KEYBOARD_INPUT"])
                : null) ||
            (canvasContainer["webkitRequestFullScreen"]
                ? () => canvasContainer["webkitRequestFullScreen"](Element["ALLOW_KEYBOARD_INPUT"])
                : null);
        canvasContainer.requestFullscreen();
    },
    exitFullscreen() {
        if (!Browser.isFullscreen) {
            return false;
        }
        var CFS =
            document["exitFullscreen"] ||
            document["cancelFullScreen"] ||
            document["mozCancelFullScreen"] ||
            document["msExitFullscreen"] ||
            document["webkitCancelFullScreen"] ||
            (() => {});
        CFS.apply(document, []);
        return true;
    },
    safeSetTimeout(func, timeout) {
        return safeSetTimeout(func, timeout);
    },
    getMimetype(name) {
        return {
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            bmp: "image/bmp",
            ogg: "audio/ogg",
            wav: "audio/wav",
            mp3: "audio/mpeg",
        }[name.slice(name.lastIndexOf(".") + 1)];
    },
    getUserMedia(func) {
        window.getUserMedia ||= navigator["getUserMedia"] || navigator["mozGetUserMedia"];
        window.getUserMedia(func);
    },
    getMovementX(event) {
        return event["movementX"] || event["mozMovementX"] || event["webkitMovementX"] || 0;
    },
    getMovementY(event) {
        return event["movementY"] || event["mozMovementY"] || event["webkitMovementY"] || 0;
    },
    getMouseWheelDelta(event) {
        var delta = 0;
        switch (event.type) {
            case "DOMMouseScroll":
                delta = event.detail / 3;
                break;
            case "mousewheel":
                delta = event.wheelDelta / 120;
                break;
            case "wheel":
                delta = event.deltaY;
                switch (event.deltaMode) {
                    case 0:
                        delta /= 100;
                        break;
                    case 1:
                        delta /= 3;
                        break;
                    case 2:
                        delta *= 80;
                        break;
                    default:
                        abort("unrecognized mouse wheel delta mode: " + event.deltaMode);
                }
                break;
            default:
                abort("unrecognized mouse wheel event: " + event.type);
        }
        return delta;
    },
    mouseX: 0,
    mouseY: 0,
    mouseMovementX: 0,
    mouseMovementY: 0,
    touches: {},
    lastTouches: {},
    calculateMouseCoords(pageX, pageY) {
        var canvas = Browser.getCanvas();
        var rect = canvas.getBoundingClientRect();
        var scrollX = typeof window.scrollX != "undefined" ? window.scrollX : window.pageXOffset;
        var scrollY = typeof window.scrollY != "undefined" ? window.scrollY : window.pageYOffset;
        var adjustedX = pageX - (scrollX + rect.left);
        var adjustedY = pageY - (scrollY + rect.top);
        adjustedX = adjustedX * (canvas.width / rect.width);
        adjustedY = adjustedY * (canvas.height / rect.height);
        return { x: adjustedX, y: adjustedY };
    },
    setMouseCoords(pageX, pageY) {
        const { x, y } = Browser.calculateMouseCoords(pageX, pageY);
        Browser.mouseMovementX = x - Browser.mouseX;
        Browser.mouseMovementY = y - Browser.mouseY;
        Browser.mouseX = x;
        Browser.mouseY = y;
    },
    calculateMouseEvent(event) {
        if (Browser.pointerLock) {
            if (event.type != "mousemove" && "mozMovementX" in event) {
                Browser.mouseMovementX = Browser.mouseMovementY = 0;
            } else {
                Browser.mouseMovementX = Browser.getMovementX(event);
                Browser.mouseMovementY = Browser.getMovementY(event);
            }
            Browser.mouseX += Browser.mouseMovementX;
            Browser.mouseY += Browser.mouseMovementY;
        } else {
            if (event.type === "touchstart" || event.type === "touchend" || event.type === "touchmove") {
                var touch = event.touch;
                if (touch === undefined) {
                    return;
                }
                var coords = Browser.calculateMouseCoords(touch.pageX, touch.pageY);
                if (event.type === "touchstart") {
                    Browser.lastTouches[touch.identifier] = coords;
                    Browser.touches[touch.identifier] = coords;
                } else if (event.type === "touchend" || event.type === "touchmove") {
                    var last = Browser.touches[touch.identifier];
                    last ||= coords;
                    Browser.lastTouches[touch.identifier] = last;
                    Browser.touches[touch.identifier] = coords;
                }
                return;
            }
            Browser.setMouseCoords(event.pageX, event.pageY);
        }
    },
    resizeListeners: [],
    updateResizeListeners() {
        var canvas = Browser.getCanvas();
        Browser.resizeListeners.forEach((listener) => listener(canvas.width, canvas.height));
    },
    setCanvasSize(width, height, noUpdates) {
        var canvas = Browser.getCanvas();
        Browser.updateCanvasDimensions(canvas, width, height);
        if (!noUpdates) Browser.updateResizeListeners();
    },
    windowedWidth: 0,
    windowedHeight: 0,
    setFullscreenCanvasSize() {
        if (typeof SDL != "undefined") {
            var flags = HEAPU32[SDL.screen >> 2];
            flags = flags | 8388608;
            HEAP32[SDL.screen >> 2] = flags;
        }
        Browser.updateCanvasDimensions(Browser.getCanvas());
        Browser.updateResizeListeners();
    },
    setWindowedCanvasSize() {
        if (typeof SDL != "undefined") {
            var flags = HEAPU32[SDL.screen >> 2];
            flags = flags & ~8388608;
            HEAP32[SDL.screen >> 2] = flags;
        }
        Browser.updateCanvasDimensions(Browser.getCanvas());
        Browser.updateResizeListeners();
    },
    updateCanvasDimensions(canvas, wNative, hNative) {
        if (wNative && hNative) {
            canvas.widthNative = wNative;
            canvas.heightNative = hNative;
        } else {
            wNative = canvas.widthNative;
            hNative = canvas.heightNative;
        }
        var w = wNative;
        var h = hNative;
        if (Module["forcedAspectRatio"] > 0) {
            if (w / h < Module["forcedAspectRatio"]) {
                w = Math.round(h * Module["forcedAspectRatio"]);
            } else {
                h = Math.round(w / Module["forcedAspectRatio"]);
            }
        }
        if (getFullscreenElement() === canvas.parentNode && typeof screen != "undefined") {
            var factor = Math.min(screen.width / w, screen.height / h);
            w = Math.round(w * factor);
            h = Math.round(h * factor);
        }
        if (Browser.resizeCanvas) {
            if (canvas.width != w) canvas.width = w;
            if (canvas.height != h) canvas.height = h;
            if (typeof canvas.style != "undefined") {
                canvas.style.removeProperty("width");
                canvas.style.removeProperty("height");
            }
        } else {
            if (canvas.width != wNative) canvas.width = wNative;
            if (canvas.height != hNative) canvas.height = hNative;
            if (typeof canvas.style != "undefined") {
                if (w != wNative || h != hNative) {
                    canvas.style.setProperty("width", w + "px", "important");
                    canvas.style.setProperty("height", h + "px", "important");
                } else {
                    canvas.style.removeProperty("width");
                    canvas.style.removeProperty("height");
                }
            }
        }
    },
};
var EGL = {
    errorCode: 12288,
    defaultDisplayInitialized: false,
    currentContext: 0,
    currentReadSurface: 0,
    currentDrawSurface: 0,
    contextAttributes: { alpha: false, depth: false, stencil: false, antialias: false },
    stringCache: {},
    setErrorCode(code) {
        EGL.errorCode = code;
    },
    chooseConfig(display, attribList, config, config_size, numConfigs) {
        if (display != 62e3) {
            EGL.setErrorCode(12296);
            return 0;
        }
        if (attribList) {
            for (;;) {
                var param = HEAP32[attribList >> 2];
                if (param == 12321) {
                    var alphaSize = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.alpha = alphaSize > 0;
                } else if (param == 12325) {
                    var depthSize = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.depth = depthSize > 0;
                } else if (param == 12326) {
                    var stencilSize = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.stencil = stencilSize > 0;
                } else if (param == 12337) {
                    var samples = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.antialias = samples > 0;
                } else if (param == 12338) {
                    var samples = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.antialias = samples == 1;
                } else if (param == 12544) {
                    var requestedPriority = HEAP32[(attribList + 4) >> 2];
                    EGL.contextAttributes.lowLatency = requestedPriority != 12547;
                } else if (param == 12344) {
                    break;
                }
                attribList += 8;
            }
        }
        if ((!config || !config_size) && !numConfigs) {
            EGL.setErrorCode(12300);
            return 0;
        }
        if (numConfigs) {
            HEAP32[numConfigs >> 2] = 1;
        }
        if (config && config_size > 0) {
            HEAPU32[config >> 2] = 62002;
        }
        EGL.setErrorCode(12288);
        return 1;
    },
};
var _eglSwapBuffers = (dpy, surface) => {
    if (!EGL.defaultDisplayInitialized) {
        EGL.setErrorCode(12289);
    } else if (!GLctx) {
        EGL.setErrorCode(12290);
    } else if (GLctx.isContextLost()) {
        EGL.setErrorCode(12302);
    } else {
        EGL.setErrorCode(12288);
        return 1;
    }
    return 0;
};
var readEmAsmArgsArray = [];
var readEmAsmArgs = (sigPtr, buf) => {
    readEmAsmArgsArray.length = 0;
    var ch;
    while ((ch = HEAPU8[sigPtr++])) {
        var wide = ch != 105;
        wide &= ch != 112;
        buf += wide && buf % 8 ? 4 : 0;
        readEmAsmArgsArray.push(
            ch == 112
                ? HEAPU32[buf >> 2]
                : ch == 106
                  ? HEAP64[buf >> 3]
                  : ch == 105
                    ? HEAP32[buf >> 2]
                    : HEAPF64[buf >> 3]
        );
        buf += wide ? 8 : 4;
    }
    return readEmAsmArgsArray;
};
var runMainThreadEmAsm = (emAsmAddr, sigPtr, argbuf, sync) => {
    var args = readEmAsmArgs(sigPtr, argbuf);
    return ASM_CONSTS[emAsmAddr](...args);
};
var _emscripten_asm_const_async_on_main_thread = (emAsmAddr, sigPtr, argbuf) =>
    runMainThreadEmAsm(emAsmAddr, sigPtr, argbuf, 0);
var runEmAsmFunction = (code, sigPtr, argbuf) => {
    var args = readEmAsmArgs(sigPtr, argbuf);
    return ASM_CONSTS[code](...args);
};
var _emscripten_asm_const_double = (code, sigPtr, argbuf) => runEmAsmFunction(code, sigPtr, argbuf);
var _emscripten_asm_const_int = (code, sigPtr, argbuf) => runEmAsmFunction(code, sigPtr, argbuf);
var _emscripten_date_now = () => Date.now();
var getHeapMax = () => 2147483648;
var alignMemory = (size, alignment) => Math.ceil(size / alignment) * alignment;
var growMemory = (size) => {
    var oldHeapSize = wasmMemory.buffer.byteLength;
    var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
    try {
        wasmMemory.grow(pages);
        updateMemoryViews();
        return 1;
    } catch (e) {}
};
var _emscripten_resize_heap = (requestedSize) => {
    var oldSize = HEAPU8.length;
    requestedSize >>>= 0;
    var maxHeapSize = getHeapMax();
    if (requestedSize > maxHeapSize) {
        return false;
    }
    for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
        var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
        var replacement = growMemory(newSize);
        if (replacement) {
            return true;
        }
    }
    return false;
};
var _emscripten_set_main_loop = (func, fps, simulateInfiniteLoop) => {
    var iterFunc = () => dynCall_v(func);
    setMainLoop(iterFunc, fps, simulateInfiniteLoop);
};
var JSEvents = {
    removeAllEventListeners() {
        while (JSEvents.eventHandlers.length) {
            JSEvents._removeHandler(JSEvents.eventHandlers.length - 1);
        }
        JSEvents.deferredCalls = [];
    },
    inEventHandler: 0,
    deferredCalls: [],
    deferCall(targetFunction, precedence, argsList) {
        function arraysHaveEqualContent(arrA, arrB) {
            if (arrA.length != arrB.length) return false;
            for (var i in arrA) {
                if (arrA[i] != arrB[i]) return false;
            }
            return true;
        }
        for (var call of JSEvents.deferredCalls) {
            if (call.targetFunction == targetFunction && arraysHaveEqualContent(call.argsList, argsList)) {
                return;
            }
        }
        JSEvents.deferredCalls.push({ targetFunction, precedence, argsList });
        JSEvents.deferredCalls.sort((x, y) => x.precedence < y.precedence);
    },
    removeDeferredCalls(targetFunction) {
        JSEvents.deferredCalls = JSEvents.deferredCalls.filter((call) => call.targetFunction != targetFunction);
    },
    canPerformEventHandlerRequests() {
        if (navigator.userActivation) {
            return navigator.userActivation.isActive;
        }
        return JSEvents.inEventHandler && JSEvents.currentEventHandler.allowsDeferredCalls;
    },
    runDeferredCalls() {
        if (!JSEvents.canPerformEventHandlerRequests()) {
            return;
        }
        var deferredCalls = JSEvents.deferredCalls;
        JSEvents.deferredCalls = [];
        for (var call of deferredCalls) {
            call.targetFunction(...call.argsList);
        }
    },
    eventHandlers: [],
    removeAllHandlersOnTarget: (target, eventTypeString) => {
        for (var i = 0; i < JSEvents.eventHandlers.length; ++i) {
            if (
                JSEvents.eventHandlers[i].target == target &&
                (!eventTypeString || eventTypeString == JSEvents.eventHandlers[i].eventTypeString)
            ) {
                JSEvents._removeHandler(i--);
            }
        }
    },
    _removeHandler(i) {
        var h = JSEvents.eventHandlers[i];
        h.target.removeEventListener(h.eventTypeString, h.eventListenerFunc, h.useCapture);
        JSEvents.eventHandlers.splice(i, 1);
    },
    registerOrRemoveHandler(eventHandler) {
        if (!eventHandler.target) {
            return -4;
        }
        if (eventHandler.callbackfunc) {
            eventHandler.eventListenerFunc = function (event) {
                ++JSEvents.inEventHandler;
                JSEvents.currentEventHandler = eventHandler;
                JSEvents.runDeferredCalls();
                eventHandler.handlerFunc(event);
                JSEvents.runDeferredCalls();
                --JSEvents.inEventHandler;
            };
            eventHandler.target.addEventListener(
                eventHandler.eventTypeString,
                eventHandler.eventListenerFunc,
                eventHandler.useCapture
            );
            JSEvents.eventHandlers.push(eventHandler);
        } else {
            for (var i = 0; i < JSEvents.eventHandlers.length; ++i) {
                if (
                    JSEvents.eventHandlers[i].target == eventHandler.target &&
                    JSEvents.eventHandlers[i].eventTypeString == eventHandler.eventTypeString
                ) {
                    JSEvents._removeHandler(i--);
                }
            }
        }
        return 0;
    },
    removeSingleHandler(eventHandler) {
        let success = false;
        for (let i = 0; i < JSEvents.eventHandlers.length; ++i) {
            const handler = JSEvents.eventHandlers[i];
            if (
                handler.target === eventHandler.target &&
                handler.eventTypeId === eventHandler.eventTypeId &&
                handler.callbackfunc === eventHandler.callbackfunc &&
                handler.userData === eventHandler.userData
            ) {
                JSEvents._removeHandler(i--);
                success = true;
            }
        }
        return success ? 0 : -5;
    },
    getNodeNameForTarget(target) {
        if (!target) return "";
        if (target == window) return "#window";
        if (target == screen) return "#screen";
        return target?.nodeName || "";
    },
    fullscreenEnabled() {
        return document.fullscreenEnabled || document.webkitFullscreenEnabled;
    },
};
var specialHTMLTargets = [0, globalThis.document ?? 0, globalThis.window ?? 0];
var getBoundingClientRect = (e) =>
    specialHTMLTargets.indexOf(e) < 0 ? e.getBoundingClientRect() : { left: 0, top: 0 };
var fillMouseEventData = (eventStruct, e, target) => {
    HEAPF64[eventStruct >> 3] = e.timeStamp;
    var idx = eventStruct >> 2;
    HEAP32[idx + 2] = e.screenX;
    HEAP32[idx + 3] = e.screenY;
    HEAP32[idx + 4] = e.clientX;
    HEAP32[idx + 5] = e.clientY;
    HEAP8[eventStruct + 24] = e.ctrlKey;
    HEAP8[eventStruct + 25] = e.shiftKey;
    HEAP8[eventStruct + 26] = e.altKey;
    HEAP8[eventStruct + 27] = e.metaKey;
    HEAP16[idx * 2 + 14] = e.button;
    HEAP16[idx * 2 + 15] = e.buttons;
    HEAP32[idx + 8] = e["movementX"];
    HEAP32[idx + 9] = e["movementY"];
    var rect = getBoundingClientRect(target);
    HEAP32[idx + 10] = e.clientX - (rect.left | 0);
    HEAP32[idx + 11] = e.clientY - (rect.top | 0);
};
var maybeCStringToJsString = (cString) => (cString > 2 ? UTF8ToString(cString) : cString);
var findEventTarget = (target) => {
    target = maybeCStringToJsString(target);
    var domElement = specialHTMLTargets[target] || globalThis.document?.querySelector(target);
    return domElement;
};
var registerMouseEventCallback = (
    target,
    userData,
    useCapture,
    callbackfunc,
    eventTypeId,
    eventTypeString,
    targetThread
) => {
    var eventSize = 64;
    JSEvents.mouseEvent ||= _malloc(eventSize);
    target = findEventTarget(target);
    var mouseEventHandlerFunc = (e) => {
        fillMouseEventData(JSEvents.mouseEvent, e, target);
        if (((a1, a2, a3) => dynCall_iiii(callbackfunc, a1, a2, a3))(eventTypeId, JSEvents.mouseEvent, userData))
            e.preventDefault();
    };
    var eventHandler = {
        target,
        allowsDeferredCalls:
            eventTypeString != "mousemove" && eventTypeString != "mouseenter" && eventTypeString != "mouseleave",
        eventTypeString,
        eventTypeId,
        userData,
        callbackfunc,
        handlerFunc: mouseEventHandlerFunc,
        useCapture,
    };
    return JSEvents.registerOrRemoveHandler(eventHandler);
};
var _emscripten_set_mousemove_callback_on_thread = (target, userData, useCapture, callbackfunc, targetThread) =>
    registerMouseEventCallback(target, userData, useCapture, callbackfunc, 8, "mousemove", targetThread);
var registerWheelEventCallback = (
    target,
    userData,
    useCapture,
    callbackfunc,
    eventTypeId,
    eventTypeString,
    targetThread
) => {
    var eventSize = 96;
    JSEvents.wheelEvent ||= _malloc(eventSize);
    var wheelHandlerFunc = (e) => {
        var wheelEvent = JSEvents.wheelEvent;
        fillMouseEventData(wheelEvent, e, target);
        HEAPF64[(wheelEvent + 64) >> 3] = e["deltaX"];
        HEAPF64[(wheelEvent + 72) >> 3] = e["deltaY"];
        HEAPF64[(wheelEvent + 80) >> 3] = e["deltaZ"];
        HEAP32[(wheelEvent + 88) >> 2] = e["deltaMode"];
        if (((a1, a2, a3) => dynCall_iiii(callbackfunc, a1, a2, a3))(eventTypeId, wheelEvent, userData))
            e.preventDefault();
    };
    var eventHandler = {
        target,
        allowsDeferredCalls: true,
        eventTypeString,
        eventTypeId,
        userData,
        callbackfunc,
        handlerFunc: wheelHandlerFunc,
        useCapture,
    };
    return JSEvents.registerOrRemoveHandler(eventHandler);
};
var _emscripten_set_wheel_callback_on_thread = (target, userData, useCapture, callbackfunc, targetThread) => {
    target = findEventTarget(target);
    if (!target) return -4;
    if (typeof target.onwheel != "undefined") {
        return registerWheelEventCallback(target, userData, useCapture, callbackfunc, 9, "wheel", targetThread);
    } else {
        return -1;
    }
};
var _emscripten_sleep = () => {
    abort(
        "Please compile your program with async support in order to use asynchronous operations like emscripten_sleep"
    );
};
var ENV = {};
var getExecutableName = () => thisProgram || "./this.program";
var getEnvStrings = () => {
    if (!getEnvStrings.strings) {
        var lang = (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8";
        var env = {
            USER: "web_user",
            LOGNAME: "web_user",
            PATH: "/",
            PWD: "/",
            HOME: "/home/web_user",
            LANG: lang,
            _: getExecutableName(),
        };
        for (var x in ENV) {
            if (ENV[x] === undefined) delete env[x];
            else env[x] = ENV[x];
        }
        var strings = [];
        for (var x in env) {
            strings.push(`${x}=${env[x]}`);
        }
        getEnvStrings.strings = strings;
    }
    return getEnvStrings.strings;
};
var _environ_get = (__environ, environ_buf) => {
    var bufSize = 0;
    var envp = 0;
    for (var string of getEnvStrings()) {
        var ptr = environ_buf + bufSize;
        HEAPU32[(__environ + envp) >> 2] = ptr;
        bufSize += stringToUTF8(string, ptr, Infinity) + 1;
        envp += 4;
    }
    return 0;
};
var _environ_sizes_get = (penviron_count, penviron_buf_size) => {
    var strings = getEnvStrings();
    HEAPU32[penviron_count >> 2] = strings.length;
    var bufSize = 0;
    for (var string of strings) {
        bufSize += lengthBytesUTF8(string) + 1;
    }
    HEAPU32[penviron_buf_size >> 2] = bufSize;
    return 0;
};
function _fd_close(fd) {
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        FS.close(stream);
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return e.errno;
    }
}
var doReadv = (stream, iov, iovcnt, offset) => {
    var ret = 0;
    for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[iov >> 2];
        var len = HEAPU32[(iov + 4) >> 2];
        iov += 8;
        var curr = FS.read(stream, HEAP8, ptr, len, offset);
        if (curr < 0) return -1;
        ret += curr;
        if (curr < len) break;
        if (typeof offset != "undefined") {
            offset += curr;
        }
    }
    return ret;
};
function _fd_read(fd, iov, iovcnt, pnum) {
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        var num = doReadv(stream, iov, iovcnt);
        HEAPU32[pnum >> 2] = num;
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return e.errno;
    }
}
function _fd_seek(fd, offset, whence, newOffset) {
    offset = bigintToI53Checked(offset);
    try {
        if (isNaN(offset)) return 61;
        var stream = SYSCALLS.getStreamFromFD(fd);
        FS.llseek(stream, offset, whence);
        HEAP64[newOffset >> 3] = BigInt(stream.position);
        if (stream.getdents && offset === 0 && whence === 0) stream.getdents = null;
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return e.errno;
    }
}
function _fd_sync(fd) {
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        var rtn = stream.stream_ops?.fsync?.(stream);
        return rtn;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return e.errno;
    }
}
var doWritev = (stream, iov, iovcnt, offset) => {
    var ret = 0;
    for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[iov >> 2];
        var len = HEAPU32[(iov + 4) >> 2];
        iov += 8;
        var curr = FS.write(stream, HEAP8, ptr, len, offset);
        if (curr < 0) return -1;
        ret += curr;
        if (curr < len) {
            break;
        }
        if (typeof offset != "undefined") {
            offset += curr;
        }
    }
    return ret;
};
function _fd_write(fd, iov, iovcnt, pnum) {
    try {
        var stream = SYSCALLS.getStreamFromFD(fd);
        var num = doWritev(stream, iov, iovcnt);
        HEAPU32[pnum >> 2] = num;
        return 0;
    } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
        return e.errno;
    }
}
var _emscripten_glActiveTexture = (x0) => GLctx.activeTexture(x0);
var _glActiveTexture = _emscripten_glActiveTexture;
var _emscripten_glAlphaFunc = (func, ref) => {
    switch (func) {
        case 512:
        case 513:
        case 514:
        case 515:
        case 516:
        case 517:
        case 518:
        case 519:
            GLEmulation.alphaTestRef = ref;
            if (GLEmulation.alphaTestFunc != func) {
                GLEmulation.alphaTestFunc = func;
                GLImmediate.currentRenderer = null;
            }
            break;
        default:
            break;
    }
};
var _glAlphaFunc = _emscripten_glAlphaFunc;
var _emscripten_glBindBuffer = (target, buffer) => {
    if (target == 34962) {
        GLctx.currentArrayBufferBinding = buffer;
        GLImmediate.lastArrayBuffer = buffer;
    } else if (target == 34963) {
        GLctx.currentElementArrayBufferBinding = buffer;
    }
    GLctx.bindBuffer(target, GL.buffers[buffer]);
};
var _glBindBuffer = _emscripten_glBindBuffer;
var _emscripten_glBindTexture = (target, texture) => {
    GLctx.bindTexture(target, GL.textures[texture]);
};
var _glBindTexture = _emscripten_glBindTexture;
var _emscripten_glBlendFunc = (x0, x1) => GLctx.blendFunc(x0, x1);
var _glBlendFunc = _emscripten_glBlendFunc;
var _emscripten_glBufferData = (target, size, data, usage) => {
    switch (usage) {
        case 35041:
        case 35042:
            usage = 35040;
            break;
        case 35045:
        case 35046:
            usage = 35044;
            break;
        case 35049:
        case 35050:
            usage = 35048;
            break;
    }
    GLctx.bufferData(target, data ? HEAPU8.subarray(data, data + size) : size, usage);
};
var _glBufferData = _emscripten_glBufferData;
var _emscripten_glClear = (x0) => GLctx.clear(x0);
var _glClear = _emscripten_glClear;
var _emscripten_glClearColor = (x0, x1, x2, x3) => GLctx.clearColor(x0, x1, x2, x3);
var _glClearColor = _emscripten_glClearColor;
var _emscripten_glClientActiveTexture = (texture) => {
    GLImmediate.clientActiveTexture = texture - 33984;
};
var _glClientActiveTexture = _emscripten_glClientActiveTexture;
var _emscripten_glColor4f = (r, g, b, a) => {
    r = Math.max(Math.min(r, 1), 0);
    g = Math.max(Math.min(g, 1), 0);
    b = Math.max(Math.min(b, 1), 0);
    a = Math.max(Math.min(a, 1), 0);
    if (GLImmediate.mode >= 0) {
        var start = GLImmediate.vertexCounter << 2;
        GLImmediate.vertexDataU8[start + 0] = r * 255;
        GLImmediate.vertexDataU8[start + 1] = g * 255;
        GLImmediate.vertexDataU8[start + 2] = b * 255;
        GLImmediate.vertexDataU8[start + 3] = a * 255;
        GLImmediate.vertexCounter++;
        GLImmediate.addRendererComponent(GLImmediate.COLOR, 4, GLctx.UNSIGNED_BYTE);
    } else {
        GLImmediate.clientColor[0] = r;
        GLImmediate.clientColor[1] = g;
        GLImmediate.clientColor[2] = b;
        GLImmediate.clientColor[3] = a;
    }
};
var _glColor4f = _emscripten_glColor4f;
var _emscripten_glColorMask = (red, green, blue, alpha) => {
    GLctx.colorMask(!!red, !!green, !!blue, !!alpha);
};
var _glColorMask = _emscripten_glColorMask;
var _emscripten_glColorPointer = (size, type, stride, pointer) => {
    GLImmediate.setClientAttribute(GLImmediate.COLOR, size, type, stride, pointer);
};
var _glColorPointer = _emscripten_glColorPointer;
var _emscripten_glCullFace = (x0) => GLctx.cullFace(x0);
var _glCullFace = _emscripten_glCullFace;
var _emscripten_glDeleteBuffers = (n, buffers) => {
    for (var i = 0; i < n; i++) {
        var id = HEAP32[(buffers + i * 4) >> 2];
        var buffer = GL.buffers[id];
        if (!buffer) continue;
        GLctx.deleteBuffer(buffer);
        buffer.name = 0;
        GL.buffers[id] = null;
        if (id == GLctx.currentArrayBufferBinding) GLctx.currentArrayBufferBinding = 0;
        if (id == GLctx.currentElementArrayBufferBinding) GLctx.currentElementArrayBufferBinding = 0;
    }
};
var _glDeleteBuffers = _emscripten_glDeleteBuffers;
var _emscripten_glDeleteTextures = (n, textures) => {
    for (var i = 0; i < n; i++) {
        var id = HEAP32[(textures + i * 4) >> 2];
        var texture = GL.textures[id];
        if (!texture) continue;
        GLctx.deleteTexture(texture);
        texture.name = 0;
        GL.textures[id] = null;
    }
};
var _glDeleteTextures = _emscripten_glDeleteTextures;
var _emscripten_glDepthFunc = (x0) => GLctx.depthFunc(x0);
var _glDepthFunc = _emscripten_glDepthFunc;
var _emscripten_glDepthMask = (flag) => {
    GLctx.depthMask(!!flag);
};
var _glDepthMask = _emscripten_glDepthMask;
var _emscripten_glDepthRangef = (x0, x1) => GLctx.depthRange(x0, x1);
var _glDepthRangef = _emscripten_glDepthRangef;
var _emscripten_glDisable = (x0) => GLctx.disable(x0);
var _glDisable = _emscripten_glDisable;
var _emscripten_glDisableClientState = (cap) => {
    var attrib = GLEmulation.getAttributeFromCapability(cap);
    if (attrib === null) {
        return;
    }
    if (GLImmediate.enabledClientAttributes[attrib]) {
        GLImmediate.enabledClientAttributes[attrib] = false;
        GLImmediate.totalEnabledClientAttributes--;
        GLImmediate.currentRenderer = null;
        if (GLEmulation.currentVao) delete GLEmulation.currentVao.enabledClientStates[cap];
        GLImmediate.modifiedClientAttributes = true;
    }
};
var _glDisableClientState = _emscripten_glDisableClientState;
var _emscripten_glDrawArrays = (mode, first, count) => {
    if (GLImmediate.totalEnabledClientAttributes == 0 && mode <= 6) {
        GLctx.drawArrays(mode, first, count);
        return;
    }
    GLImmediate.prepareClientAttributes(count, false);
    GLImmediate.mode = mode;
    if (!GLctx.currentArrayBufferBinding) {
        GLImmediate.vertexData = HEAPF32.subarray(
            GLImmediate.vertexPointer >> 2,
            (GLImmediate.vertexPointer + (first + count) * GLImmediate.stride) >> 2
        );
        GLImmediate.firstVertex = first;
        GLImmediate.lastVertex = first + count;
    }
    GLImmediate.flush(null, first);
    GLImmediate.mode = -1;
};
var _glDrawArrays = _emscripten_glDrawArrays;
var _emscripten_glEnable = (x0) => GLctx.enable(x0);
var _glEnable = _emscripten_glEnable;
var _emscripten_glEnableClientState = (cap) => {
    var attrib = GLEmulation.getAttributeFromCapability(cap);
    if (attrib === null) {
        return;
    }
    if (!GLImmediate.enabledClientAttributes[attrib]) {
        GLImmediate.enabledClientAttributes[attrib] = true;
        GLImmediate.totalEnabledClientAttributes++;
        GLImmediate.currentRenderer = null;
        if (GLEmulation.currentVao) GLEmulation.currentVao.enabledClientStates[cap] = 1;
        GLImmediate.modifiedClientAttributes = true;
    }
};
var _glEnableClientState = _emscripten_glEnableClientState;
var _emscripten_glFinish = () => GLctx.finish();
var _glFinish = _emscripten_glFinish;
var _emscripten_glFogf = (pname, param) => {
    switch (pname) {
        case 2915:
            GLEmulation.fogStart = param;
            break;
        case 2916:
            GLEmulation.fogEnd = param;
            break;
        case 2914:
            GLEmulation.fogDensity = param;
            break;
        case 2917:
            switch (param) {
                case 2049:
                case 9729:
                    if (GLEmulation.fogMode != param) {
                        GLImmediate.currentRenderer = null;
                        GLEmulation.fogMode = param;
                    }
                    break;
                default:
                    if (GLEmulation.fogMode != 2048) {
                        GLImmediate.currentRenderer = null;
                        GLEmulation.fogMode = 2048;
                    }
                    break;
            }
            break;
    }
};
var _glFogf = _emscripten_glFogf;
var _emscripten_glFogfv = (pname, param) => {
    switch (pname) {
        case 2918:
            GLEmulation.fogColor[0] = HEAPF32[param >> 2];
            GLEmulation.fogColor[1] = HEAPF32[(param + 4) >> 2];
            GLEmulation.fogColor[2] = HEAPF32[(param + 8) >> 2];
            GLEmulation.fogColor[3] = HEAPF32[(param + 12) >> 2];
            break;
        case 2915:
        case 2916:
            _glFogf(pname, HEAPF32[param >> 2]);
            break;
    }
};
var _glFogfv = _emscripten_glFogfv;
var _emscripten_glFogi = (pname, param) => _glFogf(pname, param);
var _glFogi = _emscripten_glFogi;
var _emscripten_glFogx = _glFogi;
var _glFogx = _emscripten_glFogx;
var _emscripten_glGenBuffers = (n, buffers) => {
    GL.genObject(n, buffers, "createBuffer", GL.buffers);
};
var _glGenBuffers = _emscripten_glGenBuffers;
var _emscripten_glGenTextures = (n, textures) => {
    GL.genObject(n, textures, "createTexture", GL.textures);
};
var _glGenTextures = _emscripten_glGenTextures;
var _emscripten_glGenerateMipmap = (x0) => GLctx.generateMipmap(x0);
var _glGenerateMipmap = _emscripten_glGenerateMipmap;
var writeI53ToI64 = (ptr, num) => {
    HEAPU32[ptr >> 2] = num;
    var lower = HEAPU32[ptr >> 2];
    HEAPU32[(ptr + 4) >> 2] = (num - lower) / 4294967296;
};
var emscriptenWebGLGet = (name_, p, type) => {
    if (!p) {
        GL.recordError(1281);
        return;
    }
    var ret = undefined;
    switch (name_) {
        case 36346:
            ret = 1;
            break;
        case 36344:
            if (type != 0 && type != 1) {
                GL.recordError(1280);
            }
            return;
        case 36345:
            ret = 0;
            break;
        case 34466:
            var formats = GLctx.getParameter(34467);
            ret = formats ? formats.length : 0;
            break;
    }
    if (ret === undefined) {
        var result = GLctx.getParameter(name_);
        switch (typeof result) {
            case "number":
                ret = result;
                break;
            case "boolean":
                ret = result ? 1 : 0;
                break;
            case "string":
                GL.recordError(1280);
                return;
            case "object":
                if (result === null) {
                    switch (name_) {
                        case 34964:
                        case 35725:
                        case 34965:
                        case 36006:
                        case 36007:
                        case 32873:
                        case 34229:
                        case 34068: {
                            ret = 0;
                            break;
                        }
                        default: {
                            GL.recordError(1280);
                            return;
                        }
                    }
                } else if (
                    result instanceof Float32Array ||
                    result instanceof Uint32Array ||
                    result instanceof Int32Array ||
                    result instanceof Array
                ) {
                    for (var i = 0; i < result.length; ++i) {
                        switch (type) {
                            case 0:
                                HEAP32[(p + i * 4) >> 2] = result[i];
                                break;
                            case 2:
                                HEAPF32[(p + i * 4) >> 2] = result[i];
                                break;
                            case 4:
                                HEAP8[p + i] = result[i] ? 1 : 0;
                                break;
                        }
                    }
                    return;
                } else {
                    try {
                        ret = result.name | 0;
                    } catch (e) {
                        GL.recordError(1280);
                        err(
                            `GL_INVALID_ENUM in glGet${type}v: Unknown object returned from WebGL getParameter(${name_})! (error: ${e})`
                        );
                        return;
                    }
                }
                break;
            default:
                GL.recordError(1280);
                err(
                    `GL_INVALID_ENUM in glGet${type}v: Native code calling glGet${type}v(${name_}) and it returns ${result} of type ${typeof result}!`
                );
                return;
        }
    }
    switch (type) {
        case 1:
            writeI53ToI64(p, ret);
            break;
        case 0:
            HEAP32[p >> 2] = ret;
            break;
        case 2:
            HEAPF32[p >> 2] = ret;
            break;
        case 4:
            HEAP8[p] = ret ? 1 : 0;
            break;
    }
};
var _emscripten_glGetFloatv = (name_, p) => emscriptenWebGLGet(name_, p, 2);
var _glGetFloatv = _emscripten_glGetFloatv;
var stringToNewUTF8 = (str) => {
    var size = lengthBytesUTF8(str) + 1;
    var ret = _malloc(size);
    if (ret) stringToUTF8(str, ret, size);
    return ret;
};
var webglGetExtensions = () => {
    var exts = getEmscriptenSupportedExtensions(GLctx);
    exts = exts.concat(exts.map((e) => "GL_" + e));
    return exts;
};
var _emscripten_glGetString = (name_) => {
    var ret = GL.stringCache[name_];
    if (!ret) {
        switch (name_) {
            case 7939:
                ret = stringToNewUTF8(webglGetExtensions().join(" "));
                break;
            case 7936:
            case 7937:
            case 37445:
            case 37446:
                var s = GLctx.getParameter(name_);
                if (!s) {
                    GL.recordError(1280);
                }
                ret = s ? stringToNewUTF8(s) : 0;
                break;
            case 7938:
                var webGLVersion = GLctx.getParameter(7938);
                var glVersion = `OpenGL ES 2.0 (${webGLVersion})`;
                ret = stringToNewUTF8(glVersion);
                break;
            case 35724:
                var glslVersion = GLctx.getParameter(35724);
                var ver_re = /^WebGL GLSL ES ([0-9]\.[0-9][0-9]?)(?:$| .*)/;
                var ver_num = glslVersion.match(ver_re);
                if (ver_num !== null) {
                    if (ver_num[1].length == 3) ver_num[1] = ver_num[1] + "0";
                    glslVersion = `OpenGL ES GLSL ES ${ver_num[1]} (${glslVersion})`;
                }
                ret = stringToNewUTF8(glslVersion);
                break;
            default:
                GL.recordError(1280);
        }
        GL.stringCache[name_] = ret;
    }
    return ret;
};
var _glGetString = _emscripten_glGetString;
var _emscripten_glIsEnabled = (x0) => GLctx.isEnabled(x0);
var _glIsEnabled = _emscripten_glIsEnabled;
var _emscripten_glLineWidth = (x0) => GLctx.lineWidth(x0);
var _glLineWidth = _emscripten_glLineWidth;
var _emscripten_glGetBooleanv = (name_, p) => emscriptenWebGLGet(name_, p, 4);
var _glGetBooleanv = _emscripten_glGetBooleanv;
var _emscripten_glGetIntegerv = (name_, p) => emscriptenWebGLGet(name_, p, 0);
var _glGetIntegerv = _emscripten_glGetIntegerv;
var _emscripten_glCreateShader = (shaderType) => {
    var id = GL.getNewId(GL.shaders);
    GL.shaders[id] = GLctx.createShader(shaderType);
    return id;
};
var _glCreateShader = _emscripten_glCreateShader;
var _emscripten_glShaderSource = (shader, count, string, length) => {
    var source = GL.getSource(shader, count, string, length);
    GLctx.shaderSource(GL.shaders[shader], source);
};
var _glShaderSource = _emscripten_glShaderSource;
var _emscripten_glCompileShader = (shader) => {
    GLctx.compileShader(GL.shaders[shader]);
};
var _glCompileShader = _emscripten_glCompileShader;
var _emscripten_glAttachShader = (program, shader) => {
    GLctx.attachShader(GL.programs[program], GL.shaders[shader]);
};
var _glAttachShader = _emscripten_glAttachShader;
var _emscripten_glDetachShader = (program, shader) => {
    GLctx.detachShader(GL.programs[program], GL.shaders[shader]);
};
var _glDetachShader = _emscripten_glDetachShader;
var _emscripten_glUseProgram = (program) => {
    program = GL.programs[program];
    GLctx.useProgram(program);
    GLctx.currentProgram = program;
};
var _glUseProgram = _emscripten_glUseProgram;
var _emscripten_glDeleteProgram = (id) => {
    if (!id) return;
    var program = GL.programs[id];
    if (!program) {
        GL.recordError(1281);
        return;
    }
    GLctx.deleteProgram(program);
    program.name = 0;
    GL.programs[id] = null;
};
var _glDeleteProgram = _emscripten_glDeleteProgram;
var _emscripten_glBindAttribLocation = (program, index, name) => {
    GLctx.bindAttribLocation(GL.programs[program], index, UTF8ToString(name));
};
var _glBindAttribLocation = _emscripten_glBindAttribLocation;
var _emscripten_glLinkProgram = (program) => {
    program = GL.programs[program];
    GLctx.linkProgram(program);
    program.uniformLocsById = 0;
    program.uniformSizeAndIdsByName = {};
};
var _glLinkProgram = _emscripten_glLinkProgram;
var _emscripten_glHint = (x0, x1) => GLctx.hint(x0, x1);
var _glHint = _emscripten_glHint;
var _emscripten_glEnableVertexAttribArray = (index) => {
    GLctx.enableVertexAttribArray(index);
};
var _glEnableVertexAttribArray = _emscripten_glEnableVertexAttribArray;
var _emscripten_glDisableVertexAttribArray = (index) => {
    GLctx.disableVertexAttribArray(index);
};
var _glDisableVertexAttribArray = _emscripten_glDisableVertexAttribArray;
var _emscripten_glVertexAttribPointer = (index, size, type, normalized, stride, ptr) => {
    GLctx.vertexAttribPointer(index, size, type, !!normalized, stride, ptr);
};
var _glVertexAttribPointer = _emscripten_glVertexAttribPointer;
var ptrToString = (ptr) => {
    ptr >>>= 0;
    return "0x" + ptr.toString(16).padStart(8, "0");
};
var GLEmulation = {
    fogStart: 0,
    fogEnd: 1,
    fogDensity: 1,
    fogColor: null,
    fogMode: 2048,
    fogEnabled: false,
    MAX_CLIP_PLANES: 6,
    clipPlaneEnabled: [false, false, false, false, false, false],
    clipPlaneEquation: [],
    lightingEnabled: false,
    lightModelAmbient: null,
    lightModelLocalViewer: false,
    lightModelTwoSide: false,
    materialAmbient: null,
    materialDiffuse: null,
    materialSpecular: null,
    materialShininess: null,
    materialEmission: null,
    MAX_LIGHTS: 8,
    lightEnabled: [false, false, false, false, false, false, false, false],
    lightAmbient: [],
    lightDiffuse: [],
    lightSpecular: [],
    lightPosition: [],
    alphaTestEnabled: false,
    alphaTestFunc: 519,
    alphaTestRef: 0,
    pointSize: 1,
    vaos: [],
    currentVao: null,
    enabledVertexAttribArrays: {},
    hasRunInit: false,
    findToken(source, token) {
        function isIdentChar(ch) {
            if (ch >= 48 && ch <= 57) return true;
            if (ch >= 65 && ch <= 90) return true;
            if (ch >= 97 && ch <= 122) return true;
            return false;
        }
        var i = -1;
        do {
            i = source.indexOf(token, i + 1);
            if (i < 0) {
                break;
            }
            if (i > 0 && isIdentChar(source[i - 1])) {
                continue;
            }
            i += token.length;
            if (i < source.length - 1 && isIdentChar(source[i + 1])) {
                continue;
            }
            return true;
        } while (true);
        return false;
    },
    init() {
        if (GLEmulation.hasRunInit) {
            return;
        }
        GLEmulation.hasRunInit = true;
        GLEmulation.fogColor = new Float32Array(4);
        for (var clipPlaneId = 0; clipPlaneId < GLEmulation.MAX_CLIP_PLANES; clipPlaneId++) {
            GLEmulation.clipPlaneEquation[clipPlaneId] = new Float32Array(4);
        }
        GLEmulation.lightModelAmbient = new Float32Array([0.2, 0.2, 0.2, 1]);
        GLEmulation.materialAmbient = new Float32Array([0.2, 0.2, 0.2, 1]);
        GLEmulation.materialDiffuse = new Float32Array([0.8, 0.8, 0.8, 1]);
        GLEmulation.materialSpecular = new Float32Array([0, 0, 0, 1]);
        GLEmulation.materialShininess = new Float32Array([0]);
        GLEmulation.materialEmission = new Float32Array([0, 0, 0, 1]);
        for (var lightId = 0; lightId < GLEmulation.MAX_LIGHTS; lightId++) {
            GLEmulation.lightAmbient[lightId] = new Float32Array([0, 0, 0, 1]);
            GLEmulation.lightDiffuse[lightId] = lightId
                ? new Float32Array([0, 0, 0, 1])
                : new Float32Array([1, 1, 1, 1]);
            GLEmulation.lightSpecular[lightId] = lightId
                ? new Float32Array([0, 0, 0, 1])
                : new Float32Array([1, 1, 1, 1]);
            GLEmulation.lightPosition[lightId] = new Float32Array([0, 0, 1, 0]);
        }
        err(
            "WARNING: using emscripten GL emulation. This is a collection of limited workarounds, do not expect it to work."
        );
        var validCapabilities = { 2884: 1, 3042: 1, 3024: 1, 2960: 1, 2929: 1, 3089: 1, 32823: 1, 32926: 1, 32928: 1 };
        var orig_glEnable = _glEnable;
        _glEnable = _emscripten_glEnable = (cap) => {
            GLImmediate.lastRenderer?.cleanup();
            if (cap == 2912) {
                if (GLEmulation.fogEnabled != true) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.fogEnabled = true;
                }
                return;
            } else if (cap >= 12288 && cap < 12294) {
                var clipPlaneId = cap - 12288;
                if (GLEmulation.clipPlaneEnabled[clipPlaneId] != true) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.clipPlaneEnabled[clipPlaneId] = true;
                }
                return;
            } else if (cap >= 16384 && cap < 16392) {
                var lightId = cap - 16384;
                if (GLEmulation.lightEnabled[lightId] != true) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.lightEnabled[lightId] = true;
                }
                return;
            } else if (cap == 2896) {
                if (GLEmulation.lightingEnabled != true) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.lightingEnabled = true;
                }
                return;
            } else if (cap == 3008) {
                if (GLEmulation.alphaTestEnabled != true) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.alphaTestEnabled = true;
                }
                return;
            } else if (cap == 3553) {
                return;
            } else if (!(cap in validCapabilities)) {
                return;
            }
            orig_glEnable(cap);
        };
        var orig_glDisable = _glDisable;
        _glDisable = _emscripten_glDisable = (cap) => {
            GLImmediate.lastRenderer?.cleanup();
            if (cap == 2912) {
                if (GLEmulation.fogEnabled != false) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.fogEnabled = false;
                }
                return;
            } else if (cap >= 12288 && cap < 12294) {
                var clipPlaneId = cap - 12288;
                if (GLEmulation.clipPlaneEnabled[clipPlaneId] != false) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.clipPlaneEnabled[clipPlaneId] = false;
                }
                return;
            } else if (cap >= 16384 && cap < 16392) {
                var lightId = cap - 16384;
                if (GLEmulation.lightEnabled[lightId] != false) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.lightEnabled[lightId] = false;
                }
                return;
            } else if (cap == 2896) {
                if (GLEmulation.lightingEnabled != false) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.lightingEnabled = false;
                }
                return;
            } else if (cap == 3008) {
                if (GLEmulation.alphaTestEnabled != false) {
                    GLImmediate.currentRenderer = null;
                    GLEmulation.alphaTestEnabled = false;
                }
                return;
            } else if (cap == 3553) {
                return;
            } else if (!(cap in validCapabilities)) {
                return;
            }
            orig_glDisable(cap);
        };
        _glIsEnabled = _emscripten_glIsEnabled = (cap) => {
            if (cap == 2912) {
                return GLEmulation.fogEnabled ? 1 : 0;
            } else if (cap >= 12288 && cap < 12294) {
                var clipPlaneId = cap - 12288;
                return GLEmulation.clipPlaneEnabled[clipPlaneId] ? 1 : 0;
            } else if (cap >= 16384 && cap < 16392) {
                var lightId = cap - 16384;
                return GLEmulation.lightEnabled[lightId] ? 1 : 0;
            } else if (cap == 2896) {
                return GLEmulation.lightingEnabled ? 1 : 0;
            } else if (cap == 3008) {
                return GLEmulation.alphaTestEnabled ? 1 : 0;
            } else if (!(cap in validCapabilities)) {
                return 0;
            }
            return GLctx.isEnabled(cap);
        };
        var orig_glGetBooleanv = _glGetBooleanv;
        _glGetBooleanv = _emscripten_glGetBooleanv = (pname, p) => {
            var attrib = GLEmulation.getAttributeFromCapability(pname);
            if (attrib !== null) {
                var result = GLImmediate.enabledClientAttributes[attrib];
                HEAP8[p] = result === true ? 1 : 0;
                return;
            }
            orig_glGetBooleanv(pname, p);
        };
        var orig_glGetIntegerv = _glGetIntegerv;
        _glGetIntegerv = _emscripten_glGetIntegerv = (pname, params) => {
            switch (pname) {
                case 34018:
                    pname = GLctx.MAX_TEXTURE_IMAGE_UNITS;
                    break;
                case 35658: {
                    var result = GLctx.getParameter(GLctx.MAX_VERTEX_UNIFORM_VECTORS);
                    HEAP32[params >> 2] = result * 4;
                    return;
                }
                case 35657: {
                    var result = GLctx.getParameter(GLctx.MAX_FRAGMENT_UNIFORM_VECTORS);
                    HEAP32[params >> 2] = result * 4;
                    return;
                }
                case 35659: {
                    var result = GLctx.getParameter(GLctx.MAX_VARYING_VECTORS);
                    HEAP32[params >> 2] = result * 4;
                    return;
                }
                case 34929:
                    pname = GLctx.MAX_COMBINED_TEXTURE_IMAGE_UNITS;
                    break;
                case 32890: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.VERTEX];
                    HEAP32[params >> 2] = attribute ? attribute.size : 0;
                    return;
                }
                case 32891: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.VERTEX];
                    HEAP32[params >> 2] = attribute ? attribute.type : 0;
                    return;
                }
                case 32892: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.VERTEX];
                    HEAP32[params >> 2] = attribute ? attribute.stride : 0;
                    return;
                }
                case 32897: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.COLOR];
                    HEAP32[params >> 2] = attribute ? attribute.size : 0;
                    return;
                }
                case 32898: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.COLOR];
                    HEAP32[params >> 2] = attribute ? attribute.type : 0;
                    return;
                }
                case 32899: {
                    var attribute = GLImmediate.clientAttributes[GLImmediate.COLOR];
                    HEAP32[params >> 2] = attribute ? attribute.stride : 0;
                    return;
                }
                case 32904: {
                    var attribute =
                        GLImmediate.clientAttributes[GLImmediate.TEXTURE0 + GLImmediate.clientActiveTexture];
                    HEAP32[params >> 2] = attribute ? attribute.size : 0;
                    return;
                }
                case 32905: {
                    var attribute =
                        GLImmediate.clientAttributes[GLImmediate.TEXTURE0 + GLImmediate.clientActiveTexture];
                    HEAP32[params >> 2] = attribute ? attribute.type : 0;
                    return;
                }
                case 32906: {
                    var attribute =
                        GLImmediate.clientAttributes[GLImmediate.TEXTURE0 + GLImmediate.clientActiveTexture];
                    HEAP32[params >> 2] = attribute ? attribute.stride : 0;
                    return;
                }
                case 3378: {
                    HEAP32[params >> 2] = GLEmulation.MAX_CLIP_PLANES;
                    return;
                }
                case 2976: {
                    HEAP32[params >> 2] = GLImmediate.currentMatrix + 5888;
                    return;
                }
                case 3009: {
                    HEAP32[params >> 2] = GLEmulation.alphaTestFunc;
                    return;
                }
            }
            orig_glGetIntegerv(pname, params);
        };
        var orig_glGetString = _glGetString;
        _glGetString = _emscripten_glGetString = (name_) => {
            if (GL.stringCache[name_]) return GL.stringCache[name_];
            switch (name_) {
                case 7939:
                    var ret = stringToNewUTF8(
                        getEmscriptenSupportedExtensions(GLctx).join(" ") +
                            " GL_EXT_texture_env_combine GL_ARB_texture_env_crossbar GL_ATI_texture_env_combine3 GL_NV_texture_env_combine4 GL_EXT_texture_env_dot3 GL_ARB_multitexture GL_ARB_vertex_buffer_object GL_EXT_framebuffer_object GL_ARB_vertex_program GL_ARB_fragment_program GL_ARB_shading_language_100 GL_ARB_shader_objects GL_ARB_vertex_shader GL_ARB_fragment_shader GL_ARB_texture_cube_map GL_EXT_draw_range_elements" +
                            (GL.currentContext.compressionExt
                                ? " GL_ARB_texture_compression GL_EXT_texture_compression_s3tc"
                                : "") +
                            (GL.currentContext.anisotropicExt ? " GL_EXT_texture_filter_anisotropic" : "")
                    );
                    return (GL.stringCache[name_] = ret);
            }
            return orig_glGetString(name_);
        };
        GL.shaderInfos = {};
        var orig_glCreateShader = _glCreateShader;
        _glCreateShader = _emscripten_glCreateShader = (shaderType) => {
            var id = orig_glCreateShader(shaderType);
            GL.shaderInfos[id] = { type: shaderType, ftransform: false };
            return id;
        };
        function ensurePrecision(source) {
            if (!/precision +(low|medium|high)p +float *;/.test(source)) {
                source =
                    "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" +
                    source;
            }
            return source;
        }
        _glShaderSource = _emscripten_glShaderSource = (shader, count, string, length) => {
            var source = GL.getSource(shader, count, string, length);
            if (GL.shaderInfos[shader].type == GLctx.VERTEX_SHADER) {
                var has_pm = source.search(/u_projection/) >= 0;
                var has_mm = source.search(/u_modelView/) >= 0;
                var has_pv = source.search(/a_position/) >= 0;
                var need_pm = 0,
                    need_mm = 0,
                    need_pv = 0;
                var old = source;
                source = source.replace(/ftransform\(\)/g, "(u_projection * u_modelView * a_position)");
                if (old != source) need_pm = need_mm = need_pv = 1;
                old = source;
                source = source.replace(/gl_ProjectionMatrix/g, "u_projection");
                if (old != source) need_pm = 1;
                old = source;
                source = source.replace(
                    /gl_ModelViewMatrixTranspose\[2\]/g,
                    "vec4(u_modelView[0][2], u_modelView[1][2], u_modelView[2][2], u_modelView[3][2])"
                );
                if (old != source) need_mm = 1;
                old = source;
                source = source.replace(/gl_ModelViewMatrix/g, "u_modelView");
                if (old != source) need_mm = 1;
                old = source;
                source = source.replace(/gl_Vertex/g, "a_position");
                if (old != source) need_pv = 1;
                old = source;
                source = source.replace(/gl_ModelViewProjectionMatrix/g, "(u_projection * u_modelView)");
                if (old != source) need_pm = need_mm = 1;
                if (need_pv && !has_pv) source = "attribute vec4 a_position; \n" + source;
                if (need_mm && !has_mm) source = "uniform mat4 u_modelView; \n" + source;
                if (need_pm && !has_pm) source = "uniform mat4 u_projection; \n" + source;
                GL.shaderInfos[shader].ftransform = need_pm || need_mm || need_pv;
                for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                    old = source;
                    var need_vtc = source.search(`v_texCoord${i}`) == -1;
                    source = source
                        .replace(new RegExp(`gl_TexCoord\\[${i}\\]`, "g"), `v_texCoord${i}`)
                        .replace(new RegExp(`gl_MultiTexCoord${i}`, "g"), `a_texCoord${i}`);
                    if (source != old) {
                        source = `attribute vec4 a_texCoord${i}; \n${source}`;
                        if (need_vtc) {
                            source = `varying vec4 v_texCoord${i};   \n${source}`;
                        }
                    }
                    old = source;
                    source = source.replace(new RegExp(`gl_TextureMatrix\\[${i}\\]`, "g"), `u_textureMatrix${i}`);
                    if (source != old) {
                        source = `uniform mat4 u_textureMatrix${i}; \n${source}`;
                    }
                }
                if (source.includes("gl_FrontColor")) {
                    source = "varying vec4 v_color; \n" + source.replace(/gl_FrontColor/g, "v_color");
                }
                if (source.includes("gl_Color")) {
                    source = "attribute vec4 a_color; \n" + source.replace(/gl_Color/g, "a_color");
                }
                if (source.includes("gl_Normal")) {
                    source = "attribute vec3 a_normal; \n" + source.replace(/gl_Normal/g, "a_normal");
                }
                if (source.includes("gl_FogFragCoord")) {
                    source =
                        "varying float v_fogFragCoord;   \n" + source.replace(/gl_FogFragCoord/g, "v_fogFragCoord");
                }
            } else {
                for (i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                    old = source;
                    source = source.replace(new RegExp(`gl_TexCoord\\[${i}\\]`, "g"), `v_texCoord${i}`);
                    if (source != old) {
                        source = "varying vec4 v_texCoord" + i + ";   \n" + source;
                    }
                }
                if (source.includes("gl_Color")) {
                    source = "varying vec4 v_color; \n" + source.replace(/gl_Color/g, "v_color");
                }
                if (source.includes("gl_Fog.color")) {
                    source = "uniform vec4 u_fogColor;   \n" + source.replace(/gl_Fog.color/g, "u_fogColor");
                }
                if (source.includes("gl_Fog.end")) {
                    source = "uniform float u_fogEnd;   \n" + source.replace(/gl_Fog.end/g, "u_fogEnd");
                }
                if (source.includes("gl_Fog.scale")) {
                    source = "uniform float u_fogScale;   \n" + source.replace(/gl_Fog.scale/g, "u_fogScale");
                }
                if (source.includes("gl_Fog.density")) {
                    source = "uniform float u_fogDensity;   \n" + source.replace(/gl_Fog.density/g, "u_fogDensity");
                }
                if (source.includes("gl_FogFragCoord")) {
                    source =
                        "varying float v_fogFragCoord;   \n" + source.replace(/gl_FogFragCoord/g, "v_fogFragCoord");
                }
                source = ensurePrecision(source);
            }
            GLctx.shaderSource(GL.shaders[shader], source);
        };
        _glCompileShader = _emscripten_glCompileShader = (shader) => {
            GLctx.compileShader(GL.shaders[shader]);
        };
        GL.programShaders = {};
        var orig_glAttachShader = _glAttachShader;
        _glAttachShader = _emscripten_glAttachShader = (program, shader) => {
            GL.programShaders[program] ||= [];
            GL.programShaders[program].push(shader);
            orig_glAttachShader(program, shader);
        };
        var orig_glDetachShader = _glDetachShader;
        _glDetachShader = _emscripten_glDetachShader = (program, shader) => {
            var programShader = GL.programShaders[program];
            if (!programShader) {
                err(`WARNING: _glDetachShader received invalid program: ${program}`);
                return;
            }
            var index = programShader.indexOf(shader);
            programShader.splice(index, 1);
            orig_glDetachShader(program, shader);
        };
        var orig_glUseProgram = _glUseProgram;
        _glUseProgram = _emscripten_glUseProgram = (program) => {
            if (GL.currProgram != program) {
                GLImmediate.currentRenderer = null;
                GL.currProgram = program;
                GLImmediate.fixedFunctionProgram = 0;
                orig_glUseProgram(program);
            }
        };
        var orig_glDeleteProgram = _glDeleteProgram;
        _glDeleteProgram = _emscripten_glDeleteProgram = (program) => {
            orig_glDeleteProgram(program);
            if (program == GL.currProgram) {
                GLImmediate.currentRenderer = null;
                GL.currProgram = 0;
            }
        };
        var zeroUsedPrograms = {};
        var orig_glBindAttribLocation = _glBindAttribLocation;
        _glBindAttribLocation = _emscripten_glBindAttribLocation = (program, index, name) => {
            if (index == 0) zeroUsedPrograms[program] = true;
            orig_glBindAttribLocation(program, index, name);
        };
        var orig_glLinkProgram = _glLinkProgram;
        _glLinkProgram = _emscripten_glLinkProgram = (program) => {
            if (!(program in zeroUsedPrograms)) {
                GLctx.bindAttribLocation(GL.programs[program], 0, "a_position");
            }
            orig_glLinkProgram(program);
        };
        var orig_glBindBuffer = _glBindBuffer;
        _glBindBuffer = _emscripten_glBindBuffer = (target, buffer) => {
            orig_glBindBuffer(target, buffer);
            if (target == GLctx.ARRAY_BUFFER) {
                if (GLEmulation.currentVao) {
                    GLEmulation.currentVao.arrayBuffer = buffer;
                }
            } else if (target == GLctx.ELEMENT_ARRAY_BUFFER) {
                if (GLEmulation.currentVao) GLEmulation.currentVao.elementArrayBuffer = buffer;
            }
        };
        var orig_glGetFloatv = _glGetFloatv;
        _glGetFloatv = _emscripten_glGetFloatv = (pname, params) => {
            if (pname == 2982) {
                HEAPF32.set(GLImmediate.matrix[0], params >> 2);
            } else if (pname == 2983) {
                HEAPF32.set(GLImmediate.matrix[1], params >> 2);
            } else if (pname == 2984) {
                HEAPF32.set(GLImmediate.matrix[2 + GLImmediate.clientActiveTexture], params >> 2);
            } else if (pname == 2918) {
                HEAPF32.set(GLEmulation.fogColor, params >> 2);
            } else if (pname == 2915) {
                HEAPF32[params >> 2] = GLEmulation.fogStart;
            } else if (pname == 2916) {
                HEAPF32[params >> 2] = GLEmulation.fogEnd;
            } else if (pname == 2914) {
                HEAPF32[params >> 2] = GLEmulation.fogDensity;
            } else if (pname == 2917) {
                HEAPF32[params >> 2] = GLEmulation.fogMode;
            } else if (pname == 2899) {
                HEAPF32[params >> 2] = GLEmulation.lightModelAmbient[0];
                HEAPF32[(params + 4) >> 2] = GLEmulation.lightModelAmbient[1];
                HEAPF32[(params + 8) >> 2] = GLEmulation.lightModelAmbient[2];
                HEAPF32[(params + 12) >> 2] = GLEmulation.lightModelAmbient[3];
            } else if (pname == 3010) {
                HEAPF32[params >> 2] = GLEmulation.alphaTestRef;
            } else {
                orig_glGetFloatv(pname, params);
            }
        };
        var orig_glHint = _glHint;
        _glHint = _emscripten_glHint = (target, mode) => {
            if (target == 34031) {
                return;
            }
            orig_glHint(target, mode);
        };
        var orig_glEnableVertexAttribArray = _glEnableVertexAttribArray;
        _glEnableVertexAttribArray = _emscripten_glEnableVertexAttribArray = (index) => {
            orig_glEnableVertexAttribArray(index);
            GLEmulation.enabledVertexAttribArrays[index] = 1;
            if (GLEmulation.currentVao) GLEmulation.currentVao.enabledVertexAttribArrays[index] = 1;
        };
        var orig_glDisableVertexAttribArray = _glDisableVertexAttribArray;
        _glDisableVertexAttribArray = _emscripten_glDisableVertexAttribArray = (index) => {
            orig_glDisableVertexAttribArray(index);
            delete GLEmulation.enabledVertexAttribArrays[index];
            if (GLEmulation.currentVao) delete GLEmulation.currentVao.enabledVertexAttribArrays[index];
        };
        var orig_glVertexAttribPointer = _glVertexAttribPointer;
        _glVertexAttribPointer = _emscripten_glVertexAttribPointer = (
            index,
            size,
            type,
            normalized,
            stride,
            pointer
        ) => {
            orig_glVertexAttribPointer(index, size, type, normalized, stride, pointer);
            if (GLEmulation.currentVao) {
                GLEmulation.currentVao.vertexAttribPointers[index] = [index, size, type, normalized, stride, pointer];
            }
        };
    },
    getAttributeFromCapability(cap) {
        var attrib = null;
        switch (cap) {
            case 3553:
            case 32888:
                attrib = GLImmediate.TEXTURE0 + GLImmediate.clientActiveTexture;
                break;
            case 32884:
                attrib = GLImmediate.VERTEX;
                break;
            case 32885:
                attrib = GLImmediate.NORMAL;
                break;
            case 32886:
                attrib = GLImmediate.COLOR;
                break;
        }
        return attrib;
    },
};
var GLImmediate = {
    MapTreeLib: null,
    spawnMapTreeLib: () => {
        function CNaiveListMap() {
            var list = [];
            this.insert = function CNaiveListMap_insert(key, val) {
                if (this.contains(key | 0)) return false;
                list.push([key, val]);
                return true;
            };
            var __contains_i;
            this.contains = function CNaiveListMap_contains(key) {
                for (__contains_i = 0; __contains_i < list.length; ++__contains_i) {
                    if (list[__contains_i][0] === key) return true;
                }
                return false;
            };
            var __get_i;
            this.get = function CNaiveListMap_get(key) {
                for (__get_i = 0; __get_i < list.length; ++__get_i) {
                    if (list[__get_i][0] === key) return list[__get_i][1];
                }
                return undefined;
            };
        }
        function CMapTree() {
            function CNLNode() {
                var map = new CNaiveListMap();
                this.child = function CNLNode_child(keyFrag) {
                    if (!map.contains(keyFrag | 0)) {
                        map.insert(keyFrag | 0, new CNLNode());
                    }
                    return map.get(keyFrag | 0);
                };
                this.value = undefined;
                this.get = function CNLNode_get() {
                    return this.value;
                };
                this.set = function CNLNode_set(val) {
                    this.value = val;
                };
            }
            function CKeyView(root) {
                var cur;
                this.reset = function CKeyView_reset() {
                    cur = root;
                    return this;
                };
                this.reset();
                this.next = function CKeyView_next(keyFrag) {
                    cur = cur.child(keyFrag);
                    return this;
                };
                this.get = function CKeyView_get() {
                    return cur.get();
                };
                this.set = function CKeyView_set(val) {
                    cur.set(val);
                };
            }
            var root;
            var staticKeyView;
            this.createKeyView = function CNLNode_createKeyView() {
                return new CKeyView(root);
            };
            this.clear = function CNLNode_clear() {
                root = new CNLNode();
                staticKeyView = this.createKeyView();
            };
            this.clear();
            this.getStaticKeyView = function CNLNode_getStaticKeyView() {
                staticKeyView.reset();
                return staticKeyView;
            };
        }
        return { create: () => new CMapTree() };
    },
    TexEnvJIT: null,
    spawnTexEnvJIT: () => {
        var GL_TEXTURE0 = 33984;
        var GL_TEXTURE_1D = 3552;
        var GL_TEXTURE_2D = 3553;
        var GL_TEXTURE_3D = 32879;
        var GL_TEXTURE_CUBE_MAP = 34067;
        var GL_TEXTURE_ENV = 8960;
        var GL_TEXTURE_ENV_MODE = 8704;
        var GL_TEXTURE_ENV_COLOR = 8705;
        var GL_SRC0_RGB = 34176;
        var GL_SRC1_RGB = 34177;
        var GL_SRC2_RGB = 34178;
        var GL_SRC0_ALPHA = 34184;
        var GL_SRC1_ALPHA = 34185;
        var GL_SRC2_ALPHA = 34186;
        var GL_OPERAND0_RGB = 34192;
        var GL_OPERAND1_RGB = 34193;
        var GL_OPERAND2_RGB = 34194;
        var GL_OPERAND0_ALPHA = 34200;
        var GL_OPERAND1_ALPHA = 34201;
        var GL_OPERAND2_ALPHA = 34202;
        var GL_COMBINE_RGB = 34161;
        var GL_COMBINE_ALPHA = 34162;
        var GL_RGB_SCALE = 34163;
        var GL_ALPHA_SCALE = 3356;
        var GL_ADD = 260;
        var GL_BLEND = 3042;
        var GL_REPLACE = 7681;
        var GL_MODULATE = 8448;
        var GL_DECAL = 8449;
        var GL_COMBINE = 34160;
        var GL_SUBTRACT = 34023;
        var GL_INTERPOLATE = 34165;
        var GL_TEXTURE = 5890;
        var GL_CONSTANT = 34166;
        var GL_PRIMARY_COLOR = 34167;
        var GL_PREVIOUS = 34168;
        var GL_SRC_COLOR = 768;
        var GL_ONE_MINUS_SRC_COLOR = 769;
        var GL_SRC_ALPHA = 770;
        var GL_ONE_MINUS_SRC_ALPHA = 771;
        var TEXENVJIT_NAMESPACE_PREFIX = "tej_";
        var TEX_UNIT_UNIFORM_PREFIX = "uTexUnit";
        var TEX_COORD_VARYING_PREFIX = "vTexCoord";
        var PRIM_COLOR_VARYING = "vPrimColor";
        var TEX_MATRIX_UNIFORM_PREFIX = "uTexMatrix";
        var s_texUnits = null;
        var s_activeTexture = 0;
        var s_requiredTexUnitsForPass = [];
        function abort_noSupport(info) {
            abort("[TexEnvJIT] ABORT: No support: " + info);
        }
        function abort_sanity(info) {
            abort("[TexEnvJIT] ABORT: Sanity failure: " + info);
        }
        function genTexUnitSampleExpr(texUnitID) {
            var texUnit = s_texUnits[texUnitID];
            var texType = texUnit.getTexType();
            var func = null;
            switch (texType) {
                case GL_TEXTURE_1D:
                    func = "texture2D";
                    break;
                case GL_TEXTURE_2D:
                    func = "texture2D";
                    break;
                case GL_TEXTURE_3D:
                    return abort_noSupport("No support for 3D textures.");
                case GL_TEXTURE_CUBE_MAP:
                    func = "textureCube";
                    break;
                default:
                    return abort_sanity(`Unknown texType: ${ptrToString(texType)}`);
            }
            var texCoordExpr = TEX_COORD_VARYING_PREFIX + texUnitID;
            if (TEX_MATRIX_UNIFORM_PREFIX != null) {
                texCoordExpr = `(${TEX_MATRIX_UNIFORM_PREFIX}${texUnitID} * ${texCoordExpr})`;
            }
            return `${func}(${TEX_UNIT_UNIFORM_PREFIX}${texUnitID}, ${texCoordExpr}.xy)`;
        }
        function getTypeFromCombineOp(op) {
            switch (op) {
                case GL_SRC_COLOR:
                case GL_ONE_MINUS_SRC_COLOR:
                    return "vec3";
                case GL_SRC_ALPHA:
                case GL_ONE_MINUS_SRC_ALPHA:
                    return "float";
            }
            return abort_noSupport("Unsupported combiner op: " + ptrToString(op));
        }
        function getCurTexUnit() {
            return s_texUnits[s_activeTexture];
        }
        function genCombinerSourceExpr(texUnitID, constantExpr, previousVar, src, op) {
            var srcExpr = null;
            switch (src) {
                case GL_TEXTURE:
                    srcExpr = genTexUnitSampleExpr(texUnitID);
                    break;
                case GL_CONSTANT:
                    srcExpr = constantExpr;
                    break;
                case GL_PRIMARY_COLOR:
                    srcExpr = PRIM_COLOR_VARYING;
                    break;
                case GL_PREVIOUS:
                    srcExpr = previousVar;
                    break;
                default:
                    return abort_noSupport("Unsupported combiner src: " + ptrToString(src));
            }
            var expr = null;
            switch (op) {
                case GL_SRC_COLOR:
                    expr = srcExpr + ".rgb";
                    break;
                case GL_ONE_MINUS_SRC_COLOR:
                    expr = "(vec3(1.0) - " + srcExpr + ".rgb)";
                    break;
                case GL_SRC_ALPHA:
                    expr = srcExpr + ".a";
                    break;
                case GL_ONE_MINUS_SRC_ALPHA:
                    expr = "(1.0 - " + srcExpr + ".a)";
                    break;
                default:
                    return abort_noSupport("Unsupported combiner op: " + ptrToString(op));
            }
            return expr;
        }
        function valToFloatLiteral(val) {
            if (val == Math.round(val)) return val + ".0";
            return val;
        }
        function CTexEnv() {
            this.mode = GL_MODULATE;
            this.colorCombiner = GL_MODULATE;
            this.alphaCombiner = GL_MODULATE;
            this.colorScale = 1;
            this.alphaScale = 1;
            this.envColor = [0, 0, 0, 0];
            this.colorSrc = [GL_TEXTURE, GL_PREVIOUS, GL_CONSTANT];
            this.alphaSrc = [GL_TEXTURE, GL_PREVIOUS, GL_CONSTANT];
            this.colorOp = [GL_SRC_COLOR, GL_SRC_COLOR, GL_SRC_ALPHA];
            this.alphaOp = [GL_SRC_ALPHA, GL_SRC_ALPHA, GL_SRC_ALPHA];
            this.traverseKey = {
                7681: 0,
                8448: 1,
                260: 2,
                3042: 3,
                8449: 4,
                34160: 5,
                34023: 3,
                34165: 4,
                5890: 0,
                34166: 1,
                34167: 2,
                34168: 3,
                768: 0,
                769: 1,
                770: 2,
                771: 3,
            };
            this.key0 = -1;
            this.key1 = 0;
            this.key2 = 0;
            this.computeKey0 = function () {
                var k = this.traverseKey;
                var key = k[this.mode] * 1638400;
                key += k[this.colorCombiner] * 327680;
                key += k[this.alphaCombiner] * 65536;
                key += (this.colorScale - 1) * 16384;
                key += (this.alphaScale - 1) * 4096;
                key += k[this.colorSrc[0]] * 1024;
                key += k[this.colorSrc[1]] * 256;
                key += k[this.colorSrc[2]] * 64;
                key += k[this.alphaSrc[0]] * 16;
                key += k[this.alphaSrc[1]] * 4;
                key += k[this.alphaSrc[2]];
                return key;
            };
            this.computeKey1 = function () {
                var k = this.traverseKey;
                var key = k[this.colorOp[0]] * 4096;
                key += k[this.colorOp[1]] * 1024;
                key += k[this.colorOp[2]] * 256;
                key += k[this.alphaOp[0]] * 16;
                key += k[this.alphaOp[1]] * 4;
                key += k[this.alphaOp[2]];
                return key;
            };
            this.computeKey2 = function () {
                return (
                    this.envColor[0] * 16777216 +
                    this.envColor[1] * 65536 +
                    this.envColor[2] * 256 +
                    1 +
                    this.envColor[3]
                );
            };
            this.recomputeKey = function () {
                this.key0 = this.computeKey0();
                this.key1 = this.computeKey1();
                this.key2 = this.computeKey2();
            };
            this.invalidateKey = function () {
                this.key0 = -1;
                GLImmediate.currentRenderer = null;
            };
        }
        function CTexUnit() {
            this.env = new CTexEnv();
            this.enabled_tex1D = false;
            this.enabled_tex2D = false;
            this.enabled_tex3D = false;
            this.enabled_texCube = false;
            this.texTypesEnabled = 0;
            this.traverseState = function CTexUnit_traverseState(keyView) {
                if (this.texTypesEnabled) {
                    if (this.env.key0 == -1) {
                        this.env.recomputeKey();
                    }
                    keyView.next(this.texTypesEnabled | (this.env.key0 << 4));
                    keyView.next(this.env.key1);
                    keyView.next(this.env.key2);
                } else {
                    keyView.next(0);
                }
            };
        }
        CTexUnit.prototype.enabled = function CTexUnit_enabled() {
            return this.texTypesEnabled;
        };
        CTexUnit.prototype.genPassLines = function CTexUnit_genPassLines(passOutputVar, passInputVar, texUnitID) {
            if (!this.enabled()) {
                return ["vec4 " + passOutputVar + " = " + passInputVar + ";"];
            }
            var lines = this.env.genPassLines(passOutputVar, passInputVar, texUnitID).join("\n");
            var texLoadLines = "";
            var texLoadRegex = /(texture.*?\(.*?\))/g;
            var loadCounter = 0;
            var load;
            while ((load = texLoadRegex.exec(lines))) {
                var texLoadExpr = load[1];
                var secondOccurrence = lines.slice(load.index + 1).indexOf(texLoadExpr);
                if (secondOccurrence != -1) {
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + texUnitID + "_";
                    var texLoadVar = prefix + "texload" + loadCounter++;
                    var texLoadLine = "vec4 " + texLoadVar + " = " + texLoadExpr + ";\n";
                    texLoadLines += texLoadLine + "\n";
                    lines = lines.split(texLoadExpr).join(texLoadVar);
                    texLoadRegex = /(texture.*\(.*\))/g;
                }
            }
            return [texLoadLines + lines];
        };
        CTexUnit.prototype.getTexType = function CTexUnit_getTexType() {
            if (this.enabled_texCube) {
                return GL_TEXTURE_CUBE_MAP;
            } else if (this.enabled_tex3D) {
                return GL_TEXTURE_3D;
            } else if (this.enabled_tex2D) {
                return GL_TEXTURE_2D;
            } else if (this.enabled_tex1D) {
                return GL_TEXTURE_1D;
            }
            return 0;
        };
        CTexEnv.prototype.genPassLines = function CTexEnv_genPassLines(passOutputVar, passInputVar, texUnitID) {
            switch (this.mode) {
                case GL_REPLACE: {
                    return ["vec4 " + passOutputVar + " = " + genTexUnitSampleExpr(texUnitID) + ";"];
                }
                case GL_ADD: {
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + texUnitID + "_";
                    var texVar = prefix + "tex";
                    var colorVar = prefix + "color";
                    var alphaVar = prefix + "alpha";
                    return [
                        "vec4 " + texVar + " = " + genTexUnitSampleExpr(texUnitID) + ";",
                        "vec3 " + colorVar + " = " + passInputVar + ".rgb + " + texVar + ".rgb;",
                        "float " + alphaVar + " = " + passInputVar + ".a * " + texVar + ".a;",
                        "vec4 " + passOutputVar + " = vec4(" + colorVar + ", " + alphaVar + ");",
                    ];
                }
                case GL_MODULATE: {
                    var line = [
                        "vec4 " + passOutputVar,
                        " = ",
                        passInputVar,
                        " * ",
                        genTexUnitSampleExpr(texUnitID),
                        ";",
                    ];
                    return [line.join("")];
                }
                case GL_DECAL: {
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + texUnitID + "_";
                    var texVar = prefix + "tex";
                    var colorVar = prefix + "color";
                    var alphaVar = prefix + "alpha";
                    return [
                        "vec4 " + texVar + " = " + genTexUnitSampleExpr(texUnitID) + ";",
                        [
                            "vec3 " + colorVar + " = ",
                            passInputVar + ".rgb * (1.0 - " + texVar + ".a)",
                            " + ",
                            texVar + ".rgb * " + texVar + ".a",
                            ";",
                        ].join(""),
                        "float " + alphaVar + " = " + passInputVar + ".a;",
                        "vec4 " + passOutputVar + " = vec4(" + colorVar + ", " + alphaVar + ");",
                    ];
                }
                case GL_BLEND: {
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + texUnitID + "_";
                    var texVar = prefix + "tex";
                    var colorVar = prefix + "color";
                    var alphaVar = prefix + "alpha";
                    return [
                        "vec4 " + texVar + " = " + genTexUnitSampleExpr(texUnitID) + ";",
                        [
                            "vec3 " + colorVar + " = ",
                            passInputVar + ".rgb * (1.0 - " + texVar + ".rgb)",
                            " + ",
                            PRIM_COLOR_VARYING + ".rgb * " + texVar + ".rgb",
                            ";",
                        ].join(""),
                        "float " + alphaVar + " = " + texVar + ".a;",
                        "vec4 " + passOutputVar + " = vec4(" + colorVar + ", " + alphaVar + ");",
                    ];
                }
                case GL_COMBINE: {
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + texUnitID + "_";
                    var colorVar = prefix + "color";
                    var alphaVar = prefix + "alpha";
                    var colorLines = this.genCombinerLines(
                        true,
                        colorVar,
                        passInputVar,
                        texUnitID,
                        this.colorCombiner,
                        this.colorSrc,
                        this.colorOp
                    );
                    var alphaLines = this.genCombinerLines(
                        false,
                        alphaVar,
                        passInputVar,
                        texUnitID,
                        this.alphaCombiner,
                        this.alphaSrc,
                        this.alphaOp
                    );
                    var scaledColor =
                        this.colorScale == 1 ? colorVar : colorVar + " * " + valToFloatLiteral(this.colorScale);
                    var scaledAlpha =
                        this.alphaScale == 1 ? alphaVar : alphaVar + " * " + valToFloatLiteral(this.alphaScale);
                    var line = ["vec4 " + passOutputVar, " = ", "vec4(", scaledColor, ", ", scaledAlpha, ")", ";"].join(
                        ""
                    );
                    return [].concat(colorLines, alphaLines, [line]);
                }
            }
            return abort_noSupport("Unsupported TexEnv mode: " + ptrToString(this.mode));
        };
        CTexEnv.prototype.genCombinerLines = function CTexEnv_getCombinerLines(
            isColor,
            outputVar,
            passInputVar,
            texUnitID,
            combiner,
            srcArr,
            opArr
        ) {
            var argsNeeded = null;
            switch (combiner) {
                case GL_REPLACE:
                    argsNeeded = 1;
                    break;
                case GL_MODULATE:
                case GL_ADD:
                case GL_SUBTRACT:
                    argsNeeded = 2;
                    break;
                case GL_INTERPOLATE:
                    argsNeeded = 3;
                    break;
                default:
                    return abort_noSupport("Unsupported combiner: " + ptrToString(combiner));
            }
            var constantExpr = [
                "vec4(",
                valToFloatLiteral(this.envColor[0]),
                ", ",
                valToFloatLiteral(this.envColor[1]),
                ", ",
                valToFloatLiteral(this.envColor[2]),
                ", ",
                valToFloatLiteral(this.envColor[3]),
                ")",
            ].join("");
            var src0Expr =
                argsNeeded >= 1
                    ? genCombinerSourceExpr(texUnitID, constantExpr, passInputVar, srcArr[0], opArr[0])
                    : null;
            var src1Expr =
                argsNeeded >= 2
                    ? genCombinerSourceExpr(texUnitID, constantExpr, passInputVar, srcArr[1], opArr[1])
                    : null;
            var src2Expr =
                argsNeeded >= 3
                    ? genCombinerSourceExpr(texUnitID, constantExpr, passInputVar, srcArr[2], opArr[2])
                    : null;
            var outputType = isColor ? "vec3" : "float";
            var lines = null;
            switch (combiner) {
                case GL_REPLACE: {
                    lines = [`${outputType} ${outputVar} = ${src0Expr};`];
                    break;
                }
                case GL_MODULATE: {
                    lines = [`${outputType} ${outputVar} = ${src0Expr} * ${src1Expr};`];
                    break;
                }
                case GL_ADD: {
                    lines = [`${outputType} ${outputVar} = ${src0Expr} + ${src1Expr};`];
                    break;
                }
                case GL_SUBTRACT: {
                    lines = [`${outputType} ${outputVar} = ${src0Expr} - ${src1Expr};`];
                    break;
                }
                case GL_INTERPOLATE: {
                    var prefix = `${TEXENVJIT_NAMESPACE_PREFIX}env${texUnitID}_`;
                    var arg2Var = `${prefix}colorSrc2`;
                    var arg2Type = getTypeFromCombineOp(this.colorOp[2]);
                    lines = [
                        `${arg2Type} ${arg2Var} = ${src2Expr};`,
                        `${outputType} ${outputVar} = ${src0Expr} * ${arg2Var} + ${src1Expr} * (1.0 - ${arg2Var});`,
                    ];
                    break;
                }
                default:
                    return abort_sanity("Unmatched TexEnv.colorCombiner?");
            }
            return lines;
        };
        return {
            init: (gl, specifiedMaxTextureImageUnits) => {
                var maxTexUnits = 0;
                if (specifiedMaxTextureImageUnits) {
                    maxTexUnits = specifiedMaxTextureImageUnits;
                } else if (gl) {
                    maxTexUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
                }
                s_texUnits = [];
                for (var i = 0; i < maxTexUnits; i++) {
                    s_texUnits.push(new CTexUnit());
                }
            },
            setGLSLVars: (uTexUnitPrefix, vTexCoordPrefix, vPrimColor, uTexMatrixPrefix) => {
                TEX_UNIT_UNIFORM_PREFIX = uTexUnitPrefix;
                TEX_COORD_VARYING_PREFIX = vTexCoordPrefix;
                PRIM_COLOR_VARYING = vPrimColor;
                TEX_MATRIX_UNIFORM_PREFIX = uTexMatrixPrefix;
            },
            genAllPassLines: (resultDest, indentSize = 0) => {
                s_requiredTexUnitsForPass.length = 0;
                var lines = [];
                var lastPassVar = PRIM_COLOR_VARYING;
                for (var i = 0; i < s_texUnits.length; i++) {
                    if (!s_texUnits[i].enabled()) continue;
                    s_requiredTexUnitsForPass.push(i);
                    var prefix = TEXENVJIT_NAMESPACE_PREFIX + "env" + i + "_";
                    var passOutputVar = prefix + "result";
                    var newLines = s_texUnits[i].genPassLines(passOutputVar, lastPassVar, i);
                    lines = lines.concat(newLines, [""]);
                    lastPassVar = passOutputVar;
                }
                lines.push(resultDest + " = " + lastPassVar + ";");
                var indent = "";
                for (var i = 0; i < indentSize; i++) indent += " ";
                var output = indent + lines.join("\n" + indent);
                return output;
            },
            getUsedTexUnitList: () => s_requiredTexUnitsForPass,
            getActiveTexture: () => s_activeTexture,
            traverseState: (keyView) => {
                for (var texUnit of s_texUnits) {
                    texUnit.traverseState(keyView);
                }
            },
            getTexUnitType: (texUnitID) => s_texUnits[texUnitID].getTexType(),
            hook_activeTexture: (texture) => {
                s_activeTexture = texture - GL_TEXTURE0;
                if (GLImmediate.currentMatrix >= 2) {
                    GLImmediate.currentMatrix = 2 + s_activeTexture;
                }
            },
            hook_enable: (cap) => {
                var cur = getCurTexUnit();
                switch (cap) {
                    case GL_TEXTURE_1D:
                        if (!cur.enabled_tex1D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex1D = true;
                            cur.texTypesEnabled |= 1;
                        }
                        break;
                    case GL_TEXTURE_2D:
                        if (!cur.enabled_tex2D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex2D = true;
                            cur.texTypesEnabled |= 2;
                        }
                        break;
                    case GL_TEXTURE_3D:
                        if (!cur.enabled_tex3D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex3D = true;
                            cur.texTypesEnabled |= 4;
                        }
                        break;
                    case GL_TEXTURE_CUBE_MAP:
                        if (!cur.enabled_texCube) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_texCube = true;
                            cur.texTypesEnabled |= 8;
                        }
                        break;
                }
            },
            hook_disable: (cap) => {
                var cur = getCurTexUnit();
                switch (cap) {
                    case GL_TEXTURE_1D:
                        if (cur.enabled_tex1D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex1D = false;
                            cur.texTypesEnabled &= ~1;
                        }
                        break;
                    case GL_TEXTURE_2D:
                        if (cur.enabled_tex2D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex2D = false;
                            cur.texTypesEnabled &= ~2;
                        }
                        break;
                    case GL_TEXTURE_3D:
                        if (cur.enabled_tex3D) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_tex3D = false;
                            cur.texTypesEnabled &= ~4;
                        }
                        break;
                    case GL_TEXTURE_CUBE_MAP:
                        if (cur.enabled_texCube) {
                            GLImmediate.currentRenderer = null;
                            cur.enabled_texCube = false;
                            cur.texTypesEnabled &= ~8;
                        }
                        break;
                }
            },
            hook_texEnvf(target, pname, param) {
                if (target != GL_TEXTURE_ENV) return;
                var env = getCurTexUnit().env;
                switch (pname) {
                    case GL_RGB_SCALE:
                        if (env.colorScale != param) {
                            env.invalidateKey();
                            env.colorScale = param;
                        }
                        break;
                    case GL_ALPHA_SCALE:
                        if (env.alphaScale != param) {
                            env.invalidateKey();
                            env.alphaScale = param;
                        }
                        break;
                    default:
                        err("WARNING: Unhandled `pname` in call to `glTexEnvf`.");
                }
            },
            hook_texEnvi(target, pname, param) {
                if (target != GL_TEXTURE_ENV) return;
                var env = getCurTexUnit().env;
                switch (pname) {
                    case GL_TEXTURE_ENV_MODE:
                        if (env.mode != param) {
                            env.invalidateKey();
                            env.mode = param;
                        }
                        break;
                    case GL_COMBINE_RGB:
                        if (env.colorCombiner != param) {
                            env.invalidateKey();
                            env.colorCombiner = param;
                        }
                        break;
                    case GL_COMBINE_ALPHA:
                        if (env.alphaCombiner != param) {
                            env.invalidateKey();
                            env.alphaCombiner = param;
                        }
                        break;
                    case GL_SRC0_RGB:
                        if (env.colorSrc[0] != param) {
                            env.invalidateKey();
                            env.colorSrc[0] = param;
                        }
                        break;
                    case GL_SRC1_RGB:
                        if (env.colorSrc[1] != param) {
                            env.invalidateKey();
                            env.colorSrc[1] = param;
                        }
                        break;
                    case GL_SRC2_RGB:
                        if (env.colorSrc[2] != param) {
                            env.invalidateKey();
                            env.colorSrc[2] = param;
                        }
                        break;
                    case GL_SRC0_ALPHA:
                        if (env.alphaSrc[0] != param) {
                            env.invalidateKey();
                            env.alphaSrc[0] = param;
                        }
                        break;
                    case GL_SRC1_ALPHA:
                        if (env.alphaSrc[1] != param) {
                            env.invalidateKey();
                            env.alphaSrc[1] = param;
                        }
                        break;
                    case GL_SRC2_ALPHA:
                        if (env.alphaSrc[2] != param) {
                            env.invalidateKey();
                            env.alphaSrc[2] = param;
                        }
                        break;
                    case GL_OPERAND0_RGB:
                        if (env.colorOp[0] != param) {
                            env.invalidateKey();
                            env.colorOp[0] = param;
                        }
                        break;
                    case GL_OPERAND1_RGB:
                        if (env.colorOp[1] != param) {
                            env.invalidateKey();
                            env.colorOp[1] = param;
                        }
                        break;
                    case GL_OPERAND2_RGB:
                        if (env.colorOp[2] != param) {
                            env.invalidateKey();
                            env.colorOp[2] = param;
                        }
                        break;
                    case GL_OPERAND0_ALPHA:
                        if (env.alphaOp[0] != param) {
                            env.invalidateKey();
                            env.alphaOp[0] = param;
                        }
                        break;
                    case GL_OPERAND1_ALPHA:
                        if (env.alphaOp[1] != param) {
                            env.invalidateKey();
                            env.alphaOp[1] = param;
                        }
                        break;
                    case GL_OPERAND2_ALPHA:
                        if (env.alphaOp[2] != param) {
                            env.invalidateKey();
                            env.alphaOp[2] = param;
                        }
                        break;
                    case GL_RGB_SCALE:
                        if (env.colorScale != param) {
                            env.invalidateKey();
                            env.colorScale = param;
                        }
                        break;
                    case GL_ALPHA_SCALE:
                        if (env.alphaScale != param) {
                            env.invalidateKey();
                            env.alphaScale = param;
                        }
                        break;
                    default:
                        err("WARNING: Unhandled `pname` in call to `glTexEnvi`.");
                }
            },
            hook_texEnvfv(target, pname, params) {
                if (target != GL_TEXTURE_ENV) return;
                var env = getCurTexUnit().env;
                switch (pname) {
                    case GL_TEXTURE_ENV_COLOR: {
                        for (var i = 0; i < 4; i++) {
                            var param = HEAPF32[(params + i * 4) >> 2];
                            if (env.envColor[i] != param) {
                                env.invalidateKey();
                                env.envColor[i] = param;
                            }
                        }
                        break;
                    }
                    default:
                        err("WARNING: Unhandled `pname` in call to `glTexEnvfv`.");
                }
            },
            hook_getTexEnviv(target, pname, param) {
                if (target != GL_TEXTURE_ENV) return;
                var env = getCurTexUnit().env;
                switch (pname) {
                    case GL_TEXTURE_ENV_MODE:
                        HEAP32[param >> 2] = env.mode;
                        return;
                    case GL_TEXTURE_ENV_COLOR:
                        HEAP32[param >> 2] = Math.max(Math.min(env.envColor[0] * 255, 255, -255));
                        HEAP32[(param + 1) >> 2] = Math.max(Math.min(env.envColor[1] * 255, 255, -255));
                        HEAP32[(param + 2) >> 2] = Math.max(Math.min(env.envColor[2] * 255, 255, -255));
                        HEAP32[(param + 3) >> 2] = Math.max(Math.min(env.envColor[3] * 255, 255, -255));
                        return;
                    case GL_COMBINE_RGB:
                        HEAP32[param >> 2] = env.colorCombiner;
                        return;
                    case GL_COMBINE_ALPHA:
                        HEAP32[param >> 2] = env.alphaCombiner;
                        return;
                    case GL_SRC0_RGB:
                        HEAP32[param >> 2] = env.colorSrc[0];
                        return;
                    case GL_SRC1_RGB:
                        HEAP32[param >> 2] = env.colorSrc[1];
                        return;
                    case GL_SRC2_RGB:
                        HEAP32[param >> 2] = env.colorSrc[2];
                        return;
                    case GL_SRC0_ALPHA:
                        HEAP32[param >> 2] = env.alphaSrc[0];
                        return;
                    case GL_SRC1_ALPHA:
                        HEAP32[param >> 2] = env.alphaSrc[1];
                        return;
                    case GL_SRC2_ALPHA:
                        HEAP32[param >> 2] = env.alphaSrc[2];
                        return;
                    case GL_OPERAND0_RGB:
                        HEAP32[param >> 2] = env.colorOp[0];
                        return;
                    case GL_OPERAND1_RGB:
                        HEAP32[param >> 2] = env.colorOp[1];
                        return;
                    case GL_OPERAND2_RGB:
                        HEAP32[param >> 2] = env.colorOp[2];
                        return;
                    case GL_OPERAND0_ALPHA:
                        HEAP32[param >> 2] = env.alphaOp[0];
                        return;
                    case GL_OPERAND1_ALPHA:
                        HEAP32[param >> 2] = env.alphaOp[1];
                        return;
                    case GL_OPERAND2_ALPHA:
                        HEAP32[param >> 2] = env.alphaOp[2];
                        return;
                    case GL_RGB_SCALE:
                        HEAP32[param >> 2] = env.colorScale;
                        return;
                    case GL_ALPHA_SCALE:
                        HEAP32[param >> 2] = env.alphaScale;
                        return;
                    default:
                        err("WARNING: Unhandled `pname` in call to `glGetTexEnvi`.");
                }
            },
            hook_getTexEnvfv: (target, pname, param) => {
                if (target != GL_TEXTURE_ENV) return;
                var env = getCurTexUnit().env;
                switch (pname) {
                    case GL_TEXTURE_ENV_COLOR:
                        HEAPF32[param >> 2] = env.envColor[0];
                        HEAPF32[(param + 4) >> 2] = env.envColor[1];
                        HEAPF32[(param + 8) >> 2] = env.envColor[2];
                        HEAPF32[(param + 12) >> 2] = env.envColor[3];
                        return;
                }
            },
        };
    },
    vertexData: null,
    vertexDataU8: null,
    tempData: null,
    indexData: null,
    vertexCounter: 0,
    mode: -1,
    rendererCache: null,
    rendererComponents: [],
    rendererComponentPointer: 0,
    lastRenderer: null,
    lastArrayBuffer: null,
    lastProgram: null,
    lastStride: -1,
    matrix: [],
    matrixStack: [],
    currentMatrix: 0,
    tempMatrix: null,
    matricesModified: false,
    useTextureMatrix: false,
    VERTEX: 0,
    NORMAL: 1,
    COLOR: 2,
    TEXTURE0: 3,
    NUM_ATTRIBUTES: -1,
    MAX_TEXTURES: -1,
    totalEnabledClientAttributes: 0,
    enabledClientAttributes: [0, 0],
    clientAttributes: [],
    liveClientAttributes: [],
    currentRenderer: null,
    modifiedClientAttributes: false,
    clientActiveTexture: 0,
    clientColor: null,
    usedTexUnitList: [],
    fixedFunctionProgram: null,
    setClientAttribute(name, size, type, stride, pointer) {
        var attrib = GLImmediate.clientAttributes[name];
        if (!attrib) {
            for (var i = 0; i <= name; i++) {
                GLImmediate.clientAttributes[i] ||= { name, size, type, stride, pointer, offset: 0 };
            }
        } else {
            attrib.name = name;
            attrib.size = size;
            attrib.type = type;
            attrib.stride = stride;
            attrib.pointer = pointer;
            attrib.offset = 0;
        }
        GLImmediate.modifiedClientAttributes = true;
    },
    addRendererComponent(name, size, type) {
        if (!GLImmediate.rendererComponents[name]) {
            GLImmediate.rendererComponents[name] = 1;
            GLImmediate.enabledClientAttributes[name] = true;
            GLImmediate.setClientAttribute(name, size, type, 0, GLImmediate.rendererComponentPointer);
            GLImmediate.rendererComponentPointer += size * GL.byteSizeByType[type - GL.byteSizeByTypeRoot];
        } else {
            GLImmediate.rendererComponents[name]++;
        }
    },
    disableBeginEndClientAttributes() {
        for (var i = 0; i < GLImmediate.NUM_ATTRIBUTES; i++) {
            if (GLImmediate.rendererComponents[i]) GLImmediate.enabledClientAttributes[i] = false;
        }
    },
    getRenderer() {
        if (GLImmediate.currentRenderer) {
            return GLImmediate.currentRenderer;
        }
        var attributes = GLImmediate.liveClientAttributes;
        var cacheMap = GLImmediate.rendererCache;
        var keyView = cacheMap.getStaticKeyView().reset();
        var enabledAttributesKey = 0;
        for (var attr of attributes) {
            enabledAttributesKey |= 1 << attr.name;
        }
        keyView.next(enabledAttributesKey);
        enabledAttributesKey = 0;
        var fogParam = 0;
        if (GLEmulation.fogEnabled) {
            switch (GLEmulation.fogMode) {
                case 2049:
                    fogParam = 1;
                    break;
                case 9729:
                    fogParam = 2;
                    break;
                default:
                    fogParam = 3;
                    break;
            }
        }
        enabledAttributesKey = (enabledAttributesKey << 2) | fogParam;
        for (var clipPlaneId = 0; clipPlaneId < GLEmulation.MAX_CLIP_PLANES; clipPlaneId++) {
            enabledAttributesKey = (enabledAttributesKey << 1) | GLEmulation.clipPlaneEnabled[clipPlaneId];
        }
        enabledAttributesKey = (enabledAttributesKey << 1) | GLEmulation.lightingEnabled;
        for (var lightId = 0; lightId < GLEmulation.MAX_LIGHTS; lightId++) {
            enabledAttributesKey =
                (enabledAttributesKey << 1) | (GLEmulation.lightingEnabled ? GLEmulation.lightEnabled[lightId] : 0);
        }
        enabledAttributesKey =
            (enabledAttributesKey << 3) | (GLEmulation.alphaTestEnabled ? GLEmulation.alphaTestFunc - 512 : 7);
        enabledAttributesKey = (enabledAttributesKey << 1) | (GLImmediate.mode == GLctx.POINTS ? 1 : 0);
        keyView.next(enabledAttributesKey);
        keyView.next(GL.currProgram);
        if (!GL.currProgram) {
            GLImmediate.TexEnvJIT.traverseState(keyView);
        }
        var renderer = keyView.get();
        if (!renderer) {
            renderer = GLImmediate.createRenderer();
            GLImmediate.currentRenderer = renderer;
            keyView.set(renderer);
            return renderer;
        }
        GLImmediate.currentRenderer = renderer;
        return renderer;
    },
    createRenderer(renderer) {
        var useCurrProgram = !!GL.currProgram;
        var hasTextures = false;
        for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
            var texAttribName = GLImmediate.TEXTURE0 + i;
            if (!GLImmediate.enabledClientAttributes[texAttribName]) continue;
            hasTextures = true;
        }
        function Renderer() {
            this.init = function () {
                var uTexUnitPrefix = "u_texUnit";
                var aTexCoordPrefix = "a_texCoord";
                var vTexCoordPrefix = "v_texCoord";
                var vPrimColor = "v_color";
                var uTexMatrixPrefix = GLImmediate.useTextureMatrix ? "u_textureMatrix" : null;
                if (useCurrProgram) {
                    if (GL.shaderInfos[GL.programShaders[GL.currProgram][0]].type == GLctx.VERTEX_SHADER) {
                        this.vertexShader = GL.shaders[GL.programShaders[GL.currProgram][0]];
                        this.fragmentShader = GL.shaders[GL.programShaders[GL.currProgram][1]];
                    } else {
                        this.vertexShader = GL.shaders[GL.programShaders[GL.currProgram][1]];
                        this.fragmentShader = GL.shaders[GL.programShaders[GL.currProgram][0]];
                    }
                    this.program = GL.programs[GL.currProgram];
                    this.usedTexUnitList = [];
                } else {
                    if (GLEmulation.fogEnabled) {
                        switch (GLEmulation.fogMode) {
                            case 2049:
                                var fogFormula =
                                    "  float fog = exp(-u_fogDensity * u_fogDensity * ecDistance * ecDistance); \n";
                                break;
                            case 9729:
                                var fogFormula = "  float fog = (u_fogEnd - ecDistance) * u_fogScale; \n";
                                break;
                            default:
                                var fogFormula = "  float fog = exp(-u_fogDensity * ecDistance); \n";
                                break;
                        }
                    }
                    GLImmediate.TexEnvJIT.setGLSLVars(uTexUnitPrefix, vTexCoordPrefix, vPrimColor, uTexMatrixPrefix);
                    var fsTexEnvPass = GLImmediate.TexEnvJIT.genAllPassLines("gl_FragColor", 2);
                    var texUnitAttribList = "";
                    var texUnitVaryingList = "";
                    var texUnitUniformList = "";
                    var vsTexCoordInits = "";
                    this.usedTexUnitList = GLImmediate.TexEnvJIT.getUsedTexUnitList();
                    for (var texUnit of this.usedTexUnitList) {
                        texUnitAttribList += "attribute vec4 " + aTexCoordPrefix + texUnit + ";\n";
                        texUnitVaryingList += "varying vec4 " + vTexCoordPrefix + texUnit + ";\n";
                        texUnitUniformList += "uniform sampler2D " + uTexUnitPrefix + texUnit + ";\n";
                        vsTexCoordInits += "  " + vTexCoordPrefix + texUnit + " = " + aTexCoordPrefix + texUnit + ";\n";
                        if (GLImmediate.useTextureMatrix) {
                            texUnitUniformList += "uniform mat4 " + uTexMatrixPrefix + texUnit + ";\n";
                        }
                    }
                    var vsFogVaryingInit = null;
                    if (GLEmulation.fogEnabled) {
                        vsFogVaryingInit = "  v_fogFragCoord = abs(ecPosition.z);\n";
                    }
                    var vsPointSizeDefs = null;
                    var vsPointSizeInit = null;
                    if (GLImmediate.mode == GLctx.POINTS) {
                        vsPointSizeDefs = "uniform float u_pointSize;\n";
                        vsPointSizeInit = "  gl_PointSize = u_pointSize;\n";
                    }
                    var vsClipPlaneDefs = "";
                    var vsClipPlaneInit = "";
                    var fsClipPlaneDefs = "";
                    var fsClipPlanePass = "";
                    for (var clipPlaneId = 0; clipPlaneId < GLEmulation.MAX_CLIP_PLANES; clipPlaneId++) {
                        if (GLEmulation.clipPlaneEnabled[clipPlaneId]) {
                            vsClipPlaneDefs += "uniform vec4 u_clipPlaneEquation" + clipPlaneId + ";";
                            vsClipPlaneDefs += "varying float v_clipDistance" + clipPlaneId + ";";
                            vsClipPlaneInit +=
                                "  v_clipDistance" +
                                clipPlaneId +
                                " = dot(ecPosition, u_clipPlaneEquation" +
                                clipPlaneId +
                                ");";
                            fsClipPlaneDefs += "varying float v_clipDistance" + clipPlaneId + ";";
                            fsClipPlanePass += "  if (v_clipDistance" + clipPlaneId + " < 0.0) discard;";
                        }
                    }
                    var vsLightingDefs = "";
                    var vsLightingPass = "";
                    if (GLEmulation.lightingEnabled) {
                        vsLightingDefs += "attribute vec3 a_normal;";
                        vsLightingDefs += "uniform mat3 u_normalMatrix;";
                        vsLightingDefs += "uniform vec4 u_lightModelAmbient;";
                        vsLightingDefs += "uniform vec4 u_materialAmbient;";
                        vsLightingDefs += "uniform vec4 u_materialDiffuse;";
                        vsLightingDefs += "uniform vec4 u_materialSpecular;";
                        vsLightingDefs += "uniform float u_materialShininess;";
                        vsLightingDefs += "uniform vec4 u_materialEmission;";
                        vsLightingPass += "  vec3 ecNormal = normalize(u_normalMatrix * a_normal);";
                        vsLightingPass += "  v_color.w = u_materialDiffuse.w;";
                        vsLightingPass += "  v_color.xyz = u_materialEmission.xyz;";
                        vsLightingPass += "  v_color.xyz += u_lightModelAmbient.xyz * u_materialAmbient.xyz;";
                        for (var lightId = 0; lightId < GLEmulation.MAX_LIGHTS; lightId++) {
                            if (GLEmulation.lightEnabled[lightId]) {
                                vsLightingDefs += "uniform vec4 u_lightAmbient" + lightId + ";";
                                vsLightingDefs += "uniform vec4 u_lightDiffuse" + lightId + ";";
                                vsLightingDefs += "uniform vec4 u_lightSpecular" + lightId + ";";
                                vsLightingDefs += "uniform vec4 u_lightPosition" + lightId + ";";
                                vsLightingPass += "  {";
                                vsLightingPass +=
                                    "    vec3 lightDirection = normalize(u_lightPosition" + lightId + ").xyz;";
                                vsLightingPass += "    vec3 halfVector = normalize(lightDirection + vec3(0,0,1));";
                                vsLightingPass +=
                                    "    vec3 ambient = u_lightAmbient" + lightId + ".xyz * u_materialAmbient.xyz;";
                                vsLightingPass += "    float diffuseI = max(dot(ecNormal, lightDirection), 0.0);";
                                vsLightingPass += "    float specularI = max(dot(ecNormal, halfVector), 0.0);";
                                vsLightingPass +=
                                    "    vec3 diffuse = diffuseI * u_lightDiffuse" +
                                    lightId +
                                    ".xyz * u_materialDiffuse.xyz;";
                                vsLightingPass +=
                                    "    specularI = (diffuseI > 0.0 && specularI > 0.0) ? exp(u_materialShininess * log(specularI)) : 0.0;";
                                vsLightingPass +=
                                    "    vec3 specular = specularI * u_lightSpecular" +
                                    lightId +
                                    ".xyz * u_materialSpecular.xyz;";
                                vsLightingPass += "    v_color.xyz += ambient + diffuse + specular;";
                                vsLightingPass += "  }";
                            }
                        }
                        vsLightingPass += "  v_color = clamp(v_color, 0.0, 1.0);";
                    }
                    var vsSource = [
                        "attribute vec4 a_position;",
                        "attribute vec4 a_color;",
                        "varying vec4 v_color;",
                        texUnitAttribList,
                        texUnitVaryingList,
                        GLEmulation.fogEnabled ? "varying float v_fogFragCoord;" : null,
                        "uniform mat4 u_modelView;",
                        "uniform mat4 u_projection;",
                        vsPointSizeDefs,
                        vsClipPlaneDefs,
                        vsLightingDefs,
                        "void main()",
                        "{",
                        "  vec4 ecPosition = u_modelView * a_position;",
                        "  gl_Position = u_projection * ecPosition;",
                        "  v_color = a_color;",
                        vsTexCoordInits,
                        vsFogVaryingInit,
                        vsPointSizeInit,
                        vsClipPlaneInit,
                        vsLightingPass,
                        "}",
                        "",
                    ]
                        .join("\n")
                        .replace(/\n\n+/g, "\n");
                    this.vertexShader = GLctx.createShader(GLctx.VERTEX_SHADER);
                    GLctx.shaderSource(this.vertexShader, vsSource);
                    GLctx.compileShader(this.vertexShader);
                    var fogHeaderIfNeeded = null;
                    if (GLEmulation.fogEnabled) {
                        fogHeaderIfNeeded = [
                            "",
                            "varying float v_fogFragCoord; ",
                            "uniform vec4 u_fogColor;      ",
                            "uniform float u_fogEnd;       ",
                            "uniform float u_fogScale;     ",
                            "uniform float u_fogDensity;   ",
                            "float ffog(in float ecDistance) { ",
                            fogFormula,
                            "  fog = clamp(fog, 0.0, 1.0); ",
                            "  return fog;                 ",
                            "}",
                            "",
                        ].join("\n");
                    }
                    var fogPass = null;
                    if (GLEmulation.fogEnabled) {
                        fogPass =
                            "gl_FragColor = vec4(mix(u_fogColor.rgb, gl_FragColor.rgb, ffog(v_fogFragCoord)), gl_FragColor.a);\n";
                    }
                    var fsAlphaTestDefs = "";
                    var fsAlphaTestPass = "";
                    if (GLEmulation.alphaTestEnabled) {
                        fsAlphaTestDefs = "uniform float u_alphaTestRef;";
                        switch (GLEmulation.alphaTestFunc) {
                            case 512:
                                fsAlphaTestPass = "discard;";
                                break;
                            case 513:
                                fsAlphaTestPass = "if (!(gl_FragColor.a < u_alphaTestRef)) { discard; }";
                                break;
                            case 514:
                                fsAlphaTestPass = "if (!(gl_FragColor.a == u_alphaTestRef)) { discard; }";
                                break;
                            case 515:
                                fsAlphaTestPass = "if (!(gl_FragColor.a <= u_alphaTestRef)) { discard; }";
                                break;
                            case 516:
                                fsAlphaTestPass = "if (!(gl_FragColor.a > u_alphaTestRef)) { discard; }";
                                break;
                            case 517:
                                fsAlphaTestPass = "if (!(gl_FragColor.a != u_alphaTestRef)) { discard; }";
                                break;
                            case 518:
                                fsAlphaTestPass = "if (!(gl_FragColor.a >= u_alphaTestRef)) { discard; }";
                                break;
                            case 519:
                                fsAlphaTestPass = "";
                                break;
                        }
                    }
                    var fsSource = [
                        "precision mediump float;",
                        texUnitVaryingList,
                        texUnitUniformList,
                        "varying vec4 v_color;",
                        fogHeaderIfNeeded,
                        fsClipPlaneDefs,
                        fsAlphaTestDefs,
                        "void main()",
                        "{",
                        fsClipPlanePass,
                        fsTexEnvPass,
                        fogPass,
                        fsAlphaTestPass,
                        "}",
                        "",
                    ]
                        .join("\n")
                        .replace(/\n\n+/g, "\n");
                    this.fragmentShader = GLctx.createShader(GLctx.FRAGMENT_SHADER);
                    GLctx.shaderSource(this.fragmentShader, fsSource);
                    GLctx.compileShader(this.fragmentShader);
                    this.program = GLctx.createProgram();
                    GLctx.attachShader(this.program, this.vertexShader);
                    GLctx.attachShader(this.program, this.fragmentShader);
                    GLctx.bindAttribLocation(this.program, GLImmediate.VERTEX, "a_position");
                    GLctx.bindAttribLocation(this.program, GLImmediate.COLOR, "a_color");
                    GLctx.bindAttribLocation(this.program, GLImmediate.NORMAL, "a_normal");
                    var maxVertexAttribs = GLctx.getParameter(GLctx.MAX_VERTEX_ATTRIBS);
                    for (var i = 0; i < GLImmediate.MAX_TEXTURES && GLImmediate.TEXTURE0 + i < maxVertexAttribs; i++) {
                        GLctx.bindAttribLocation(this.program, GLImmediate.TEXTURE0 + i, "a_texCoord" + i);
                        GLctx.bindAttribLocation(this.program, GLImmediate.TEXTURE0 + i, aTexCoordPrefix + i);
                    }
                    GLctx.linkProgram(this.program);
                }
                this.textureMatrixVersion = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                this.positionLocation = GLctx.getAttribLocation(this.program, "a_position");
                this.texCoordLocations = [];
                for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                    if (!GLImmediate.enabledClientAttributes[GLImmediate.TEXTURE0 + i]) {
                        this.texCoordLocations[i] = -1;
                        continue;
                    }
                    if (useCurrProgram) {
                        this.texCoordLocations[i] = GLctx.getAttribLocation(this.program, `a_texCoord${i}`);
                    } else {
                        this.texCoordLocations[i] = GLctx.getAttribLocation(this.program, aTexCoordPrefix + i);
                    }
                }
                this.colorLocation = GLctx.getAttribLocation(this.program, "a_color");
                if (!useCurrProgram) {
                    var prevBoundProg = GLctx.getParameter(GLctx.CURRENT_PROGRAM);
                    GLctx.useProgram(this.program);
                    {
                        for (var i = 0; i < this.usedTexUnitList.length; i++) {
                            var texUnitID = this.usedTexUnitList[i];
                            var texSamplerLoc = GLctx.getUniformLocation(this.program, uTexUnitPrefix + texUnitID);
                            GLctx.uniform1i(texSamplerLoc, texUnitID);
                        }
                    }
                    GLctx.vertexAttrib4fv(this.colorLocation, [1, 1, 1, 1]);
                    GLctx.useProgram(prevBoundProg);
                }
                this.textureMatrixLocations = [];
                for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                    this.textureMatrixLocations[i] = GLctx.getUniformLocation(this.program, `u_textureMatrix${i}`);
                }
                this.normalLocation = GLctx.getAttribLocation(this.program, "a_normal");
                this.modelViewLocation = GLctx.getUniformLocation(this.program, "u_modelView");
                this.projectionLocation = GLctx.getUniformLocation(this.program, "u_projection");
                this.normalMatrixLocation = GLctx.getUniformLocation(this.program, "u_normalMatrix");
                this.hasTextures = hasTextures;
                this.hasNormal =
                    GLImmediate.enabledClientAttributes[GLImmediate.NORMAL] &&
                    GLImmediate.clientAttributes[GLImmediate.NORMAL].size > 0 &&
                    this.normalLocation >= 0;
                this.hasColor = this.colorLocation === 0 || this.colorLocation > 0;
                this.floatType = GLctx.FLOAT;
                this.fogColorLocation = GLctx.getUniformLocation(this.program, "u_fogColor");
                this.fogEndLocation = GLctx.getUniformLocation(this.program, "u_fogEnd");
                this.fogScaleLocation = GLctx.getUniformLocation(this.program, "u_fogScale");
                this.fogDensityLocation = GLctx.getUniformLocation(this.program, "u_fogDensity");
                this.hasFog = !!(
                    this.fogColorLocation ||
                    this.fogEndLocation ||
                    this.fogScaleLocation ||
                    this.fogDensityLocation
                );
                this.pointSizeLocation = GLctx.getUniformLocation(this.program, "u_pointSize");
                this.hasClipPlane = false;
                this.clipPlaneEquationLocation = [];
                for (var clipPlaneId = 0; clipPlaneId < GLEmulation.MAX_CLIP_PLANES; clipPlaneId++) {
                    this.clipPlaneEquationLocation[clipPlaneId] = GLctx.getUniformLocation(
                        this.program,
                        `u_clipPlaneEquation${clipPlaneId}`
                    );
                    this.hasClipPlane = this.hasClipPlane || this.clipPlaneEquationLocation[clipPlaneId];
                }
                this.hasLighting = GLEmulation.lightingEnabled;
                this.lightModelAmbientLocation = GLctx.getUniformLocation(this.program, "u_lightModelAmbient");
                this.materialAmbientLocation = GLctx.getUniformLocation(this.program, "u_materialAmbient");
                this.materialDiffuseLocation = GLctx.getUniformLocation(this.program, "u_materialDiffuse");
                this.materialSpecularLocation = GLctx.getUniformLocation(this.program, "u_materialSpecular");
                this.materialShininessLocation = GLctx.getUniformLocation(this.program, "u_materialShininess");
                this.materialEmissionLocation = GLctx.getUniformLocation(this.program, "u_materialEmission");
                this.lightAmbientLocation = [];
                this.lightDiffuseLocation = [];
                this.lightSpecularLocation = [];
                this.lightPositionLocation = [];
                for (var lightId = 0; lightId < GLEmulation.MAX_LIGHTS; lightId++) {
                    this.lightAmbientLocation[lightId] = GLctx.getUniformLocation(
                        this.program,
                        `u_lightAmbient${lightId}`
                    );
                    this.lightDiffuseLocation[lightId] = GLctx.getUniformLocation(
                        this.program,
                        `u_lightDiffuse${lightId}`
                    );
                    this.lightSpecularLocation[lightId] = GLctx.getUniformLocation(
                        this.program,
                        `u_lightSpecular${lightId}`
                    );
                    this.lightPositionLocation[lightId] = GLctx.getUniformLocation(
                        this.program,
                        `u_lightPosition${lightId}`
                    );
                }
                this.hasAlphaTest = GLEmulation.alphaTestEnabled;
                this.alphaTestRefLocation = GLctx.getUniformLocation(this.program, "u_alphaTestRef");
            };
            this.prepare = function () {
                var arrayBuffer;
                if (!GLctx.currentArrayBufferBinding) {
                    var start = GLImmediate.firstVertex * GLImmediate.stride;
                    var end = GLImmediate.lastVertex * GLImmediate.stride;
                    arrayBuffer = GL.getTempVertexBuffer(end);
                } else {
                    arrayBuffer = GLctx.currentArrayBufferBinding;
                }
                if (!GLctx.currentArrayBufferBinding) {
                    if (arrayBuffer != GLImmediate.lastArrayBuffer) {
                        GLctx.bindBuffer(GLctx.ARRAY_BUFFER, arrayBuffer);
                        GLImmediate.lastArrayBuffer = arrayBuffer;
                    }
                    GLctx.bufferSubData(
                        GLctx.ARRAY_BUFFER,
                        start,
                        GLImmediate.vertexData.subarray(start >> 2, end >> 2)
                    );
                }
                if (!GL.currProgram) {
                    if (GLImmediate.fixedFunctionProgram != this.program) {
                        GLctx.useProgram(this.program);
                        GLImmediate.fixedFunctionProgram = this.program;
                    }
                }
                if (this.modelViewLocation && this.modelViewMatrixVersion != GLImmediate.matrixVersion[0]) {
                    this.modelViewMatrixVersion = GLImmediate.matrixVersion[0];
                    GLctx.uniformMatrix4fv(this.modelViewLocation, false, GLImmediate.matrix[0]);
                    if (GLEmulation.lightEnabled) {
                        var tmpMVinv = GLImmediate.matrixLib.mat4.create(GLImmediate.matrix[0]);
                        GLImmediate.matrixLib.mat4.inverse(tmpMVinv);
                        GLImmediate.matrixLib.mat4.transpose(tmpMVinv);
                        GLctx.uniformMatrix3fv(
                            this.normalMatrixLocation,
                            false,
                            GLImmediate.matrixLib.mat4.toMat3(tmpMVinv)
                        );
                    }
                }
                if (this.projectionLocation && this.projectionMatrixVersion != GLImmediate.matrixVersion[1]) {
                    this.projectionMatrixVersion = GLImmediate.matrixVersion[1];
                    GLctx.uniformMatrix4fv(this.projectionLocation, false, GLImmediate.matrix[1]);
                }
                var clientAttributes = GLImmediate.clientAttributes;
                var posAttr = clientAttributes[GLImmediate.VERTEX];
                GLctx.vertexAttribPointer(
                    this.positionLocation,
                    posAttr.size,
                    posAttr.type,
                    false,
                    GLImmediate.stride,
                    posAttr.offset
                );
                GLctx.enableVertexAttribArray(this.positionLocation);
                if (this.hasNormal) {
                    var normalAttr = clientAttributes[GLImmediate.NORMAL];
                    GLctx.vertexAttribPointer(
                        this.normalLocation,
                        normalAttr.size,
                        normalAttr.type,
                        true,
                        GLImmediate.stride,
                        normalAttr.offset
                    );
                    GLctx.enableVertexAttribArray(this.normalLocation);
                }
                if (this.hasTextures) {
                    for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                        var attribLoc = this.texCoordLocations[i];
                        if (attribLoc === undefined || attribLoc < 0) continue;
                        var texAttr = clientAttributes[GLImmediate.TEXTURE0 + i];
                        if (texAttr.size) {
                            GLctx.vertexAttribPointer(
                                attribLoc,
                                texAttr.size,
                                texAttr.type,
                                false,
                                GLImmediate.stride,
                                texAttr.offset
                            );
                            GLctx.enableVertexAttribArray(attribLoc);
                        } else {
                            GLctx.vertexAttrib4f(attribLoc, 0, 0, 0, 1);
                            GLctx.disableVertexAttribArray(attribLoc);
                        }
                        var t = 2 + i;
                        if (
                            this.textureMatrixLocations[i] &&
                            this.textureMatrixVersion[t] != GLImmediate.matrixVersion[t]
                        ) {
                            this.textureMatrixVersion[t] = GLImmediate.matrixVersion[t];
                            GLctx.uniformMatrix4fv(this.textureMatrixLocations[i], false, GLImmediate.matrix[t]);
                        }
                    }
                }
                if (GLImmediate.enabledClientAttributes[GLImmediate.COLOR]) {
                    var colorAttr = clientAttributes[GLImmediate.COLOR];
                    GLctx.vertexAttribPointer(
                        this.colorLocation,
                        colorAttr.size,
                        colorAttr.type,
                        true,
                        GLImmediate.stride,
                        colorAttr.offset
                    );
                    GLctx.enableVertexAttribArray(this.colorLocation);
                } else if (this.hasColor) {
                    GLctx.disableVertexAttribArray(this.colorLocation);
                    GLctx.vertexAttrib4fv(this.colorLocation, GLImmediate.clientColor);
                }
                if (this.hasFog) {
                    if (this.fogColorLocation) GLctx.uniform4fv(this.fogColorLocation, GLEmulation.fogColor);
                    if (this.fogEndLocation) GLctx.uniform1f(this.fogEndLocation, GLEmulation.fogEnd);
                    if (this.fogScaleLocation)
                        GLctx.uniform1f(this.fogScaleLocation, 1 / (GLEmulation.fogEnd - GLEmulation.fogStart));
                    if (this.fogDensityLocation) GLctx.uniform1f(this.fogDensityLocation, GLEmulation.fogDensity);
                }
                if (this.hasClipPlane) {
                    for (var clipPlaneId = 0; clipPlaneId < GLEmulation.MAX_CLIP_PLANES; clipPlaneId++) {
                        if (this.clipPlaneEquationLocation[clipPlaneId])
                            GLctx.uniform4fv(
                                this.clipPlaneEquationLocation[clipPlaneId],
                                GLEmulation.clipPlaneEquation[clipPlaneId]
                            );
                    }
                }
                if (this.hasLighting) {
                    if (this.lightModelAmbientLocation)
                        GLctx.uniform4fv(this.lightModelAmbientLocation, GLEmulation.lightModelAmbient);
                    if (this.materialAmbientLocation)
                        GLctx.uniform4fv(this.materialAmbientLocation, GLEmulation.materialAmbient);
                    if (this.materialDiffuseLocation)
                        GLctx.uniform4fv(this.materialDiffuseLocation, GLEmulation.materialDiffuse);
                    if (this.materialSpecularLocation)
                        GLctx.uniform4fv(this.materialSpecularLocation, GLEmulation.materialSpecular);
                    if (this.materialShininessLocation)
                        GLctx.uniform1f(this.materialShininessLocation, GLEmulation.materialShininess[0]);
                    if (this.materialEmissionLocation)
                        GLctx.uniform4fv(this.materialEmissionLocation, GLEmulation.materialEmission);
                    for (var lightId = 0; lightId < GLEmulation.MAX_LIGHTS; lightId++) {
                        if (this.lightAmbientLocation[lightId])
                            GLctx.uniform4fv(this.lightAmbientLocation[lightId], GLEmulation.lightAmbient[lightId]);
                        if (this.lightDiffuseLocation[lightId])
                            GLctx.uniform4fv(this.lightDiffuseLocation[lightId], GLEmulation.lightDiffuse[lightId]);
                        if (this.lightSpecularLocation[lightId])
                            GLctx.uniform4fv(this.lightSpecularLocation[lightId], GLEmulation.lightSpecular[lightId]);
                        if (this.lightPositionLocation[lightId])
                            GLctx.uniform4fv(this.lightPositionLocation[lightId], GLEmulation.lightPosition[lightId]);
                    }
                }
                if (this.hasAlphaTest) {
                    if (this.alphaTestRefLocation) GLctx.uniform1f(this.alphaTestRefLocation, GLEmulation.alphaTestRef);
                }
                if (GLImmediate.mode == GLctx.POINTS) {
                    if (this.pointSizeLocation) {
                        GLctx.uniform1f(this.pointSizeLocation, GLEmulation.pointSize);
                    }
                }
            };
            this.cleanup = function () {
                GLctx.disableVertexAttribArray(this.positionLocation);
                if (this.hasTextures) {
                    for (var i = 0; i < GLImmediate.MAX_TEXTURES; i++) {
                        if (
                            GLImmediate.enabledClientAttributes[GLImmediate.TEXTURE0 + i] &&
                            this.texCoordLocations[i] >= 0
                        ) {
                            GLctx.disableVertexAttribArray(this.texCoordLocations[i]);
                        }
                    }
                }
                if (this.hasColor) {
                    GLctx.disableVertexAttribArray(this.colorLocation);
                }
                if (this.hasNormal) {
                    GLctx.disableVertexAttribArray(this.normalLocation);
                }
                if (!GL.currProgram) {
                    GLctx.useProgram(null);
                    GLImmediate.fixedFunctionProgram = 0;
                }
                if (!GLctx.currentArrayBufferBinding) {
                    GLctx.bindBuffer(GLctx.ARRAY_BUFFER, null);
                    GLImmediate.lastArrayBuffer = null;
                }
                GLImmediate.matricesModified = true;
            };
            this.init();
        }
        return new Renderer();
    },
    setupFuncs() {
        GLImmediate.MapTreeLib = GLImmediate.spawnMapTreeLib();
        GLImmediate.spawnMapTreeLib = null;
        GLImmediate.TexEnvJIT = GLImmediate.spawnTexEnvJIT();
        GLImmediate.spawnTexEnvJIT = null;
        GLImmediate.setupHooks();
    },
    setupHooks() {
        if (!GLEmulation.hasRunInit) {
            GLEmulation.init();
        }
        var glActiveTexture = _glActiveTexture;
        _glActiveTexture = _emscripten_glActiveTexture = (texture) => {
            GLImmediate.TexEnvJIT.hook_activeTexture(texture);
            glActiveTexture(texture);
        };
        var glEnable = _glEnable;
        _glEnable = _emscripten_glEnable = (cap) => {
            GLImmediate.TexEnvJIT.hook_enable(cap);
            glEnable(cap);
        };
        var glDisable = _glDisable;
        _glDisable = _emscripten_glDisable = (cap) => {
            GLImmediate.TexEnvJIT.hook_disable(cap);
            glDisable(cap);
        };
        _glTexEnvf = _emscripten_glTexEnvf = (target, pname, param) => {
            GLImmediate.TexEnvJIT.hook_texEnvf(target, pname, param);
        };
        _glTexEnvi = _emscripten_glTexEnvi = (target, pname, param) => {
            GLImmediate.TexEnvJIT.hook_texEnvi(target, pname, param);
        };
        _glTexEnvfv = _emscripten_glTexEnvfv = (target, pname, param) => {
            GLImmediate.TexEnvJIT.hook_texEnvfv(target, pname, param);
        };
        _glGetTexEnviv = (target, pname, param) => {
            GLImmediate.TexEnvJIT.hook_getTexEnviv(target, pname, param);
        };
        _glGetTexEnvfv = (target, pname, param) => {
            GLImmediate.TexEnvJIT.hook_getTexEnvfv(target, pname, param);
        };
        var glGetIntegerv = _glGetIntegerv;
        _glGetIntegerv = _emscripten_glGetIntegerv = (pname, params) => {
            switch (pname) {
                case 35725: {
                    var cur = GLctx.getParameter(GLctx.CURRENT_PROGRAM);
                    if (cur == GLImmediate.fixedFunctionProgram) {
                        HEAP32[params >> 2] = 0;
                        return;
                    }
                    break;
                }
            }
            glGetIntegerv(pname, params);
        };
    },
    initted: false,
    init() {
        err("WARNING: using emscripten GL immediate mode emulation. This is very limited in what it supports");
        GLImmediate.initted = true;
        if (!Browser.useWebGL) return;
        GLImmediate.MAX_TEXTURES = Math.min(
            Module["GL_MAX_TEXTURE_IMAGE_UNITS"] || GLctx.getParameter(GLctx.MAX_TEXTURE_IMAGE_UNITS),
            28
        );
        GLImmediate.TexEnvJIT.init(GLctx, GLImmediate.MAX_TEXTURES);
        GLImmediate.NUM_ATTRIBUTES = 3 + GLImmediate.MAX_TEXTURES;
        GLImmediate.clientAttributes = [];
        GLEmulation.enabledClientAttribIndices = [];
        for (var i = 0; i < GLImmediate.NUM_ATTRIBUTES; i++) {
            GLImmediate.clientAttributes.push({});
            GLEmulation.enabledClientAttribIndices.push(false);
        }
        GLImmediate.matrix = [];
        GLImmediate.matrixStack = [];
        GLImmediate.matrixVersion = [];
        for (var i = 0; i < 2 + GLImmediate.MAX_TEXTURES; i++) {
            GLImmediate.matrixStack.push([]);
            GLImmediate.matrixVersion.push(0);
            GLImmediate.matrix.push(GLImmediate.matrixLib.mat4.create());
            GLImmediate.matrixLib.mat4.identity(GLImmediate.matrix[i]);
        }
        GLImmediate.rendererCache = GLImmediate.MapTreeLib.create();
        GLImmediate.tempData = new Float32Array(GL.MAX_TEMP_BUFFER_SIZE >> 2);
        GLImmediate.indexData = new Uint16Array(GL.MAX_TEMP_BUFFER_SIZE >> 1);
        GLImmediate.vertexDataU8 = new Uint8Array(GLImmediate.tempData.buffer);
        GL.generateTempBuffers(true, GL.currentContext);
        GLImmediate.clientColor = new Float32Array([1, 1, 1, 1]);
    },
    prepareClientAttributes(count, beginEnd) {
        if (!GLImmediate.modifiedClientAttributes) {
            GLImmediate.vertexCounter = (GLImmediate.stride * count) / 4;
            return;
        }
        GLImmediate.modifiedClientAttributes = false;
        var clientStartPointer = 4294967295;
        var bytes = 0;
        var minStride = 4294967295;
        var maxStride = 0;
        var attributes = GLImmediate.liveClientAttributes;
        attributes.length = 0;
        for (var i = 0; i < 3 + GLImmediate.MAX_TEXTURES; i++) {
            if (GLImmediate.enabledClientAttributes[i]) {
                var attr = GLImmediate.clientAttributes[i];
                attributes.push(attr);
                clientStartPointer = Math.min(clientStartPointer, attr.pointer);
                attr.sizeBytes = attr.size * GL.byteSizeByType[attr.type - GL.byteSizeByTypeRoot];
                bytes += attr.sizeBytes;
                minStride = Math.min(minStride, attr.stride);
                maxStride = Math.max(maxStride, attr.stride);
            }
        }
        if ((minStride != maxStride || maxStride < bytes) && !beginEnd) {
            GLImmediate.restrideBuffer ||= _malloc(GL.MAX_TEMP_BUFFER_SIZE);
            var start = GLImmediate.restrideBuffer;
            bytes = 0;
            for (var attr of attributes) {
                var size = attr.sizeBytes;
                if (size % 4 != 0) size += 4 - (size % 4);
                attr.offset = bytes;
                bytes += size;
            }
            for (var attr of attributes) {
                var srcStride = Math.max(attr.sizeBytes, attr.stride);
                if ((srcStride & 3) == 0 && (attr.sizeBytes & 3) == 0) {
                    for (var j = 0; j < count; j++) {
                        for (var k = 0; k < attr.sizeBytes; k += 4) {
                            var val = HEAP32[(attr.pointer + (j * srcStride + k)) >> 2];
                            HEAP32[(start + attr.offset + (bytes * j + k)) >> 2] = val;
                        }
                    }
                } else {
                    for (var j = 0; j < count; j++) {
                        for (var k = 0; k < attr.sizeBytes; k++) {
                            HEAP8[start + attr.offset + bytes * j + k] = HEAP8[attr.pointer + j * srcStride + k];
                        }
                    }
                }
                attr.pointer = start + attr.offset;
            }
            GLImmediate.stride = bytes;
            GLImmediate.vertexPointer = start;
        } else {
            if (GLctx.currentArrayBufferBinding) {
                GLImmediate.vertexPointer = 0;
            } else {
                GLImmediate.vertexPointer = clientStartPointer;
            }
            for (var attr of attributes) {
                attr.offset = attr.pointer - GLImmediate.vertexPointer;
            }
            GLImmediate.stride = Math.max(maxStride, bytes);
        }
        if (!beginEnd) {
            GLImmediate.vertexCounter = (GLImmediate.stride * count) / 4;
        }
    },
    flush(numProvidedIndexes, startIndex = 0, ptr = 0) {
        var renderer = GLImmediate.getRenderer();
        var numVertices = (4 * GLImmediate.vertexCounter) / GLImmediate.stride;
        if (!numVertices) return;
        var emulatedElementArrayBuffer = false;
        var numIndexes = 0;
        if (numProvidedIndexes) {
            numIndexes = numProvidedIndexes;
            if (!GLctx.currentArrayBufferBinding && GLImmediate.firstVertex > GLImmediate.lastVertex) {
                for (var i = 0; i < numProvidedIndexes; i++) {
                    var currIndex = HEAPU16[(ptr + i * 2) >> 1];
                    GLImmediate.firstVertex = Math.min(GLImmediate.firstVertex, currIndex);
                    GLImmediate.lastVertex = Math.max(GLImmediate.lastVertex, currIndex + 1);
                }
            }
            if (!GLctx.currentElementArrayBufferBinding) {
                var indexBuffer = GL.getTempIndexBuffer(numProvidedIndexes << 1);
                GLctx.bindBuffer(GLctx.ELEMENT_ARRAY_BUFFER, indexBuffer);
                GLctx.bufferSubData(
                    GLctx.ELEMENT_ARRAY_BUFFER,
                    0,
                    HEAPU16.subarray(ptr >> 1, (ptr + (numProvidedIndexes << 1)) >> 1)
                );
                ptr = 0;
                emulatedElementArrayBuffer = true;
            }
        } else if (GLImmediate.mode > 6) {
            if (GLImmediate.mode != 7) abort("unsupported immediate mode " + GLImmediate.mode);
            ptr = GLImmediate.firstVertex * 3;
            var numQuads = numVertices / 4;
            numIndexes = numQuads * 6;
            GLctx.bindBuffer(GLctx.ELEMENT_ARRAY_BUFFER, GL.currentContext.tempQuadIndexBuffer);
            emulatedElementArrayBuffer = true;
            GLImmediate.mode = GLctx.TRIANGLES;
        }
        renderer.prepare();
        if (numIndexes) {
            GLctx.drawElements(GLImmediate.mode, numIndexes, GLctx.UNSIGNED_SHORT, ptr);
        } else {
            GLctx.drawArrays(GLImmediate.mode, startIndex, numVertices);
        }
        if (emulatedElementArrayBuffer) {
            GLctx.bindBuffer(GLctx.ELEMENT_ARRAY_BUFFER, GL.buffers[GLctx.currentElementArrayBufferBinding] || null);
        }
        renderer.cleanup();
    },
};
GLImmediate.matrixLib = (() => {
    var vec3 = {};
    var mat3 = {};
    var mat4 = {};
    var quat4 = {};
    var MatrixArray = Float32Array;
    vec3.create = function (vec) {
        var dest = new MatrixArray(3);
        if (vec) {
            dest[0] = vec[0];
            dest[1] = vec[1];
            dest[2] = vec[2];
        } else {
            dest[0] = dest[1] = dest[2] = 0;
        }
        return dest;
    };
    vec3.set = function (vec, dest) {
        dest[0] = vec[0];
        dest[1] = vec[1];
        dest[2] = vec[2];
        return dest;
    };
    vec3.add = function (vec, vec2, dest) {
        if (!dest || vec === dest) {
            vec[0] += vec2[0];
            vec[1] += vec2[1];
            vec[2] += vec2[2];
            return vec;
        }
        dest[0] = vec[0] + vec2[0];
        dest[1] = vec[1] + vec2[1];
        dest[2] = vec[2] + vec2[2];
        return dest;
    };
    vec3.subtract = function (vec, vec2, dest) {
        if (!dest || vec === dest) {
            vec[0] -= vec2[0];
            vec[1] -= vec2[1];
            vec[2] -= vec2[2];
            return vec;
        }
        dest[0] = vec[0] - vec2[0];
        dest[1] = vec[1] - vec2[1];
        dest[2] = vec[2] - vec2[2];
        return dest;
    };
    vec3.multiply = function (vec, vec2, dest) {
        if (!dest || vec === dest) {
            vec[0] *= vec2[0];
            vec[1] *= vec2[1];
            vec[2] *= vec2[2];
            return vec;
        }
        dest[0] = vec[0] * vec2[0];
        dest[1] = vec[1] * vec2[1];
        dest[2] = vec[2] * vec2[2];
        return dest;
    };
    vec3.negate = function (vec, dest) {
        if (!dest) {
            dest = vec;
        }
        dest[0] = -vec[0];
        dest[1] = -vec[1];
        dest[2] = -vec[2];
        return dest;
    };
    vec3.scale = function (vec, val, dest) {
        if (!dest || vec === dest) {
            vec[0] *= val;
            vec[1] *= val;
            vec[2] *= val;
            return vec;
        }
        dest[0] = vec[0] * val;
        dest[1] = vec[1] * val;
        dest[2] = vec[2] * val;
        return dest;
    };
    vec3.normalize = function (vec, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0],
            y = vec[1],
            z = vec[2],
            len = Math.sqrt(x * x + y * y + z * z);
        if (!len) {
            dest[0] = 0;
            dest[1] = 0;
            dest[2] = 0;
            return dest;
        } else if (len === 1) {
            dest[0] = x;
            dest[1] = y;
            dest[2] = z;
            return dest;
        }
        len = 1 / len;
        dest[0] = x * len;
        dest[1] = y * len;
        dest[2] = z * len;
        return dest;
    };
    vec3.cross = function (vec, vec2, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0],
            y = vec[1],
            z = vec[2],
            x2 = vec2[0],
            y2 = vec2[1],
            z2 = vec2[2];
        dest[0] = y * z2 - z * y2;
        dest[1] = z * x2 - x * z2;
        dest[2] = x * y2 - y * x2;
        return dest;
    };
    vec3.length = function (vec) {
        var x = vec[0],
            y = vec[1],
            z = vec[2];
        return Math.sqrt(x * x + y * y + z * z);
    };
    vec3.dot = function (vec, vec2) {
        return vec[0] * vec2[0] + vec[1] * vec2[1] + vec[2] * vec2[2];
    };
    vec3.direction = function (vec, vec2, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0] - vec2[0],
            y = vec[1] - vec2[1],
            z = vec[2] - vec2[2],
            len = Math.sqrt(x * x + y * y + z * z);
        if (!len) {
            dest[0] = 0;
            dest[1] = 0;
            dest[2] = 0;
            return dest;
        }
        len = 1 / len;
        dest[0] = x * len;
        dest[1] = y * len;
        dest[2] = z * len;
        return dest;
    };
    vec3.lerp = function (vec, vec2, lerp, dest) {
        if (!dest) {
            dest = vec;
        }
        dest[0] = vec[0] + lerp * (vec2[0] - vec[0]);
        dest[1] = vec[1] + lerp * (vec2[1] - vec[1]);
        dest[2] = vec[2] + lerp * (vec2[2] - vec[2]);
        return dest;
    };
    vec3.dist = function (vec, vec2) {
        var x = vec2[0] - vec[0],
            y = vec2[1] - vec[1],
            z = vec2[2] - vec[2];
        return Math.sqrt(x * x + y * y + z * z);
    };
    vec3.unproject = function (vec, view, proj, viewport, dest) {
        if (!dest) {
            dest = vec;
        }
        var m = mat4.create();
        var v = new MatrixArray(4);
        v[0] = ((vec[0] - viewport[0]) * 2) / viewport[2] - 1;
        v[1] = ((vec[1] - viewport[1]) * 2) / viewport[3] - 1;
        v[2] = 2 * vec[2] - 1;
        v[3] = 1;
        mat4.multiply(proj, view, m);
        if (!mat4.inverse(m)) {
            return null;
        }
        mat4.multiplyVec4(m, v);
        if (v[3] === 0) {
            return null;
        }
        dest[0] = v[0] / v[3];
        dest[1] = v[1] / v[3];
        dest[2] = v[2] / v[3];
        return dest;
    };
    vec3.str = function (vec) {
        return "[" + vec[0] + ", " + vec[1] + ", " + vec[2] + "]";
    };
    mat3.create = function (mat) {
        var dest = new MatrixArray(9);
        if (mat) {
            dest[0] = mat[0];
            dest[1] = mat[1];
            dest[2] = mat[2];
            dest[3] = mat[3];
            dest[4] = mat[4];
            dest[5] = mat[5];
            dest[6] = mat[6];
            dest[7] = mat[7];
            dest[8] = mat[8];
        }
        return dest;
    };
    mat3.set = function (mat, dest) {
        dest[0] = mat[0];
        dest[1] = mat[1];
        dest[2] = mat[2];
        dest[3] = mat[3];
        dest[4] = mat[4];
        dest[5] = mat[5];
        dest[6] = mat[6];
        dest[7] = mat[7];
        dest[8] = mat[8];
        return dest;
    };
    mat3.identity = function (dest) {
        if (!dest) {
            dest = mat3.create();
        }
        dest[0] = 1;
        dest[1] = 0;
        dest[2] = 0;
        dest[3] = 0;
        dest[4] = 1;
        dest[5] = 0;
        dest[6] = 0;
        dest[7] = 0;
        dest[8] = 1;
        return dest;
    };
    mat3.transpose = function (mat, dest) {
        if (!dest || mat === dest) {
            var a01 = mat[1],
                a02 = mat[2],
                a12 = mat[5];
            mat[1] = mat[3];
            mat[2] = mat[6];
            mat[3] = a01;
            mat[5] = mat[7];
            mat[6] = a02;
            mat[7] = a12;
            return mat;
        }
        dest[0] = mat[0];
        dest[1] = mat[3];
        dest[2] = mat[6];
        dest[3] = mat[1];
        dest[4] = mat[4];
        dest[5] = mat[7];
        dest[6] = mat[2];
        dest[7] = mat[5];
        dest[8] = mat[8];
        return dest;
    };
    mat3.toMat4 = function (mat, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        dest[15] = 1;
        dest[14] = 0;
        dest[13] = 0;
        dest[12] = 0;
        dest[11] = 0;
        dest[10] = mat[8];
        dest[9] = mat[7];
        dest[8] = mat[6];
        dest[7] = 0;
        dest[6] = mat[5];
        dest[5] = mat[4];
        dest[4] = mat[3];
        dest[3] = 0;
        dest[2] = mat[2];
        dest[1] = mat[1];
        dest[0] = mat[0];
        return dest;
    };
    mat3.str = function (mat) {
        return (
            "[" +
            mat[0] +
            ", " +
            mat[1] +
            ", " +
            mat[2] +
            ", " +
            mat[3] +
            ", " +
            mat[4] +
            ", " +
            mat[5] +
            ", " +
            mat[6] +
            ", " +
            mat[7] +
            ", " +
            mat[8] +
            "]"
        );
    };
    mat4.create = function (mat) {
        var dest = new MatrixArray(16);
        if (mat) {
            dest[0] = mat[0];
            dest[1] = mat[1];
            dest[2] = mat[2];
            dest[3] = mat[3];
            dest[4] = mat[4];
            dest[5] = mat[5];
            dest[6] = mat[6];
            dest[7] = mat[7];
            dest[8] = mat[8];
            dest[9] = mat[9];
            dest[10] = mat[10];
            dest[11] = mat[11];
            dest[12] = mat[12];
            dest[13] = mat[13];
            dest[14] = mat[14];
            dest[15] = mat[15];
        }
        return dest;
    };
    mat4.set = function (mat, dest) {
        dest[0] = mat[0];
        dest[1] = mat[1];
        dest[2] = mat[2];
        dest[3] = mat[3];
        dest[4] = mat[4];
        dest[5] = mat[5];
        dest[6] = mat[6];
        dest[7] = mat[7];
        dest[8] = mat[8];
        dest[9] = mat[9];
        dest[10] = mat[10];
        dest[11] = mat[11];
        dest[12] = mat[12];
        dest[13] = mat[13];
        dest[14] = mat[14];
        dest[15] = mat[15];
        return dest;
    };
    mat4.identity = function (dest) {
        if (!dest) {
            dest = mat4.create();
        }
        dest[0] = 1;
        dest[1] = 0;
        dest[2] = 0;
        dest[3] = 0;
        dest[4] = 0;
        dest[5] = 1;
        dest[6] = 0;
        dest[7] = 0;
        dest[8] = 0;
        dest[9] = 0;
        dest[10] = 1;
        dest[11] = 0;
        dest[12] = 0;
        dest[13] = 0;
        dest[14] = 0;
        dest[15] = 1;
        return dest;
    };
    mat4.transpose = function (mat, dest) {
        if (!dest || mat === dest) {
            var a01 = mat[1],
                a02 = mat[2],
                a03 = mat[3],
                a12 = mat[6],
                a13 = mat[7],
                a23 = mat[11];
            mat[1] = mat[4];
            mat[2] = mat[8];
            mat[3] = mat[12];
            mat[4] = a01;
            mat[6] = mat[9];
            mat[7] = mat[13];
            mat[8] = a02;
            mat[9] = a12;
            mat[11] = mat[14];
            mat[12] = a03;
            mat[13] = a13;
            mat[14] = a23;
            return mat;
        }
        dest[0] = mat[0];
        dest[1] = mat[4];
        dest[2] = mat[8];
        dest[3] = mat[12];
        dest[4] = mat[1];
        dest[5] = mat[5];
        dest[6] = mat[9];
        dest[7] = mat[13];
        dest[8] = mat[2];
        dest[9] = mat[6];
        dest[10] = mat[10];
        dest[11] = mat[14];
        dest[12] = mat[3];
        dest[13] = mat[7];
        dest[14] = mat[11];
        dest[15] = mat[15];
        return dest;
    };
    mat4.determinant = function (mat) {
        var a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a03 = mat[3],
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a13 = mat[7],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            a23 = mat[11],
            a30 = mat[12],
            a31 = mat[13],
            a32 = mat[14],
            a33 = mat[15];
        return (
            a30 * a21 * a12 * a03 -
            a20 * a31 * a12 * a03 -
            a30 * a11 * a22 * a03 +
            a10 * a31 * a22 * a03 +
            a20 * a11 * a32 * a03 -
            a10 * a21 * a32 * a03 -
            a30 * a21 * a02 * a13 +
            a20 * a31 * a02 * a13 +
            a30 * a01 * a22 * a13 -
            a00 * a31 * a22 * a13 -
            a20 * a01 * a32 * a13 +
            a00 * a21 * a32 * a13 +
            a30 * a11 * a02 * a23 -
            a10 * a31 * a02 * a23 -
            a30 * a01 * a12 * a23 +
            a00 * a31 * a12 * a23 +
            a10 * a01 * a32 * a23 -
            a00 * a11 * a32 * a23 -
            a20 * a11 * a02 * a33 +
            a10 * a21 * a02 * a33 +
            a20 * a01 * a12 * a33 -
            a00 * a21 * a12 * a33 -
            a10 * a01 * a22 * a33 +
            a00 * a11 * a22 * a33
        );
    };
    mat4.inverse = function (mat, dest) {
        if (!dest) {
            dest = mat;
        }
        var a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a03 = mat[3],
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a13 = mat[7],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            a23 = mat[11],
            a30 = mat[12],
            a31 = mat[13],
            a32 = mat[14],
            a33 = mat[15],
            b00 = a00 * a11 - a01 * a10,
            b01 = a00 * a12 - a02 * a10,
            b02 = a00 * a13 - a03 * a10,
            b03 = a01 * a12 - a02 * a11,
            b04 = a01 * a13 - a03 * a11,
            b05 = a02 * a13 - a03 * a12,
            b06 = a20 * a31 - a21 * a30,
            b07 = a20 * a32 - a22 * a30,
            b08 = a20 * a33 - a23 * a30,
            b09 = a21 * a32 - a22 * a31,
            b10 = a21 * a33 - a23 * a31,
            b11 = a22 * a33 - a23 * a32,
            d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06,
            invDet;
        if (!d) {
            return null;
        }
        invDet = 1 / d;
        dest[0] = (a11 * b11 - a12 * b10 + a13 * b09) * invDet;
        dest[1] = (-a01 * b11 + a02 * b10 - a03 * b09) * invDet;
        dest[2] = (a31 * b05 - a32 * b04 + a33 * b03) * invDet;
        dest[3] = (-a21 * b05 + a22 * b04 - a23 * b03) * invDet;
        dest[4] = (-a10 * b11 + a12 * b08 - a13 * b07) * invDet;
        dest[5] = (a00 * b11 - a02 * b08 + a03 * b07) * invDet;
        dest[6] = (-a30 * b05 + a32 * b02 - a33 * b01) * invDet;
        dest[7] = (a20 * b05 - a22 * b02 + a23 * b01) * invDet;
        dest[8] = (a10 * b10 - a11 * b08 + a13 * b06) * invDet;
        dest[9] = (-a00 * b10 + a01 * b08 - a03 * b06) * invDet;
        dest[10] = (a30 * b04 - a31 * b02 + a33 * b00) * invDet;
        dest[11] = (-a20 * b04 + a21 * b02 - a23 * b00) * invDet;
        dest[12] = (-a10 * b09 + a11 * b07 - a12 * b06) * invDet;
        dest[13] = (a00 * b09 - a01 * b07 + a02 * b06) * invDet;
        dest[14] = (-a30 * b03 + a31 * b01 - a32 * b00) * invDet;
        dest[15] = (a20 * b03 - a21 * b01 + a22 * b00) * invDet;
        return dest;
    };
    mat4.toRotationMat = function (mat, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        dest[0] = mat[0];
        dest[1] = mat[1];
        dest[2] = mat[2];
        dest[3] = mat[3];
        dest[4] = mat[4];
        dest[5] = mat[5];
        dest[6] = mat[6];
        dest[7] = mat[7];
        dest[8] = mat[8];
        dest[9] = mat[9];
        dest[10] = mat[10];
        dest[11] = mat[11];
        dest[12] = 0;
        dest[13] = 0;
        dest[14] = 0;
        dest[15] = 1;
        return dest;
    };
    mat4.toMat3 = function (mat, dest) {
        if (!dest) {
            dest = mat3.create();
        }
        dest[0] = mat[0];
        dest[1] = mat[1];
        dest[2] = mat[2];
        dest[3] = mat[4];
        dest[4] = mat[5];
        dest[5] = mat[6];
        dest[6] = mat[8];
        dest[7] = mat[9];
        dest[8] = mat[10];
        return dest;
    };
    mat4.toInverseMat3 = function (mat, dest) {
        var a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            b01 = a22 * a11 - a12 * a21,
            b11 = -a22 * a10 + a12 * a20,
            b21 = a21 * a10 - a11 * a20,
            d = a00 * b01 + a01 * b11 + a02 * b21,
            id;
        if (!d) {
            return null;
        }
        id = 1 / d;
        if (!dest) {
            dest = mat3.create();
        }
        dest[0] = b01 * id;
        dest[1] = (-a22 * a01 + a02 * a21) * id;
        dest[2] = (a12 * a01 - a02 * a11) * id;
        dest[3] = b11 * id;
        dest[4] = (a22 * a00 - a02 * a20) * id;
        dest[5] = (-a12 * a00 + a02 * a10) * id;
        dest[6] = b21 * id;
        dest[7] = (-a21 * a00 + a01 * a20) * id;
        dest[8] = (a11 * a00 - a01 * a10) * id;
        return dest;
    };
    mat4.multiply = function (mat, mat2, dest) {
        if (!dest) {
            dest = mat;
        }
        var a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a03 = mat[3],
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a13 = mat[7],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            a23 = mat[11],
            a30 = mat[12],
            a31 = mat[13],
            a32 = mat[14],
            a33 = mat[15],
            b00 = mat2[0],
            b01 = mat2[1],
            b02 = mat2[2],
            b03 = mat2[3],
            b10 = mat2[4],
            b11 = mat2[5],
            b12 = mat2[6],
            b13 = mat2[7],
            b20 = mat2[8],
            b21 = mat2[9],
            b22 = mat2[10],
            b23 = mat2[11],
            b30 = mat2[12],
            b31 = mat2[13],
            b32 = mat2[14],
            b33 = mat2[15];
        dest[0] = b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30;
        dest[1] = b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31;
        dest[2] = b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32;
        dest[3] = b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33;
        dest[4] = b10 * a00 + b11 * a10 + b12 * a20 + b13 * a30;
        dest[5] = b10 * a01 + b11 * a11 + b12 * a21 + b13 * a31;
        dest[6] = b10 * a02 + b11 * a12 + b12 * a22 + b13 * a32;
        dest[7] = b10 * a03 + b11 * a13 + b12 * a23 + b13 * a33;
        dest[8] = b20 * a00 + b21 * a10 + b22 * a20 + b23 * a30;
        dest[9] = b20 * a01 + b21 * a11 + b22 * a21 + b23 * a31;
        dest[10] = b20 * a02 + b21 * a12 + b22 * a22 + b23 * a32;
        dest[11] = b20 * a03 + b21 * a13 + b22 * a23 + b23 * a33;
        dest[12] = b30 * a00 + b31 * a10 + b32 * a20 + b33 * a30;
        dest[13] = b30 * a01 + b31 * a11 + b32 * a21 + b33 * a31;
        dest[14] = b30 * a02 + b31 * a12 + b32 * a22 + b33 * a32;
        dest[15] = b30 * a03 + b31 * a13 + b32 * a23 + b33 * a33;
        return dest;
    };
    mat4.multiplyVec3 = function (mat, vec, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0],
            y = vec[1],
            z = vec[2];
        dest[0] = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
        dest[1] = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
        dest[2] = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];
        return dest;
    };
    mat4.multiplyVec4 = function (mat, vec, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0],
            y = vec[1],
            z = vec[2],
            w = vec[3];
        dest[0] = mat[0] * x + mat[4] * y + mat[8] * z + mat[12] * w;
        dest[1] = mat[1] * x + mat[5] * y + mat[9] * z + mat[13] * w;
        dest[2] = mat[2] * x + mat[6] * y + mat[10] * z + mat[14] * w;
        dest[3] = mat[3] * x + mat[7] * y + mat[11] * z + mat[15] * w;
        return dest;
    };
    mat4.translate = function (mat, vec, dest) {
        var x = vec[0],
            y = vec[1],
            z = vec[2],
            a00,
            a01,
            a02,
            a03,
            a10,
            a11,
            a12,
            a13,
            a20,
            a21,
            a22,
            a23;
        if (!dest || mat === dest) {
            mat[12] = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
            mat[13] = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
            mat[14] = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];
            mat[15] = mat[3] * x + mat[7] * y + mat[11] * z + mat[15];
            return mat;
        }
        a00 = mat[0];
        a01 = mat[1];
        a02 = mat[2];
        a03 = mat[3];
        a10 = mat[4];
        a11 = mat[5];
        a12 = mat[6];
        a13 = mat[7];
        a20 = mat[8];
        a21 = mat[9];
        a22 = mat[10];
        a23 = mat[11];
        dest[0] = a00;
        dest[1] = a01;
        dest[2] = a02;
        dest[3] = a03;
        dest[4] = a10;
        dest[5] = a11;
        dest[6] = a12;
        dest[7] = a13;
        dest[8] = a20;
        dest[9] = a21;
        dest[10] = a22;
        dest[11] = a23;
        dest[12] = a00 * x + a10 * y + a20 * z + mat[12];
        dest[13] = a01 * x + a11 * y + a21 * z + mat[13];
        dest[14] = a02 * x + a12 * y + a22 * z + mat[14];
        dest[15] = a03 * x + a13 * y + a23 * z + mat[15];
        return dest;
    };
    mat4.scale = function (mat, vec, dest) {
        var x = vec[0],
            y = vec[1],
            z = vec[2];
        if (!dest || mat === dest) {
            mat[0] *= x;
            mat[1] *= x;
            mat[2] *= x;
            mat[3] *= x;
            mat[4] *= y;
            mat[5] *= y;
            mat[6] *= y;
            mat[7] *= y;
            mat[8] *= z;
            mat[9] *= z;
            mat[10] *= z;
            mat[11] *= z;
            return mat;
        }
        dest[0] = mat[0] * x;
        dest[1] = mat[1] * x;
        dest[2] = mat[2] * x;
        dest[3] = mat[3] * x;
        dest[4] = mat[4] * y;
        dest[5] = mat[5] * y;
        dest[6] = mat[6] * y;
        dest[7] = mat[7] * y;
        dest[8] = mat[8] * z;
        dest[9] = mat[9] * z;
        dest[10] = mat[10] * z;
        dest[11] = mat[11] * z;
        dest[12] = mat[12];
        dest[13] = mat[13];
        dest[14] = mat[14];
        dest[15] = mat[15];
        return dest;
    };
    mat4.rotate = function (mat, angle, axis, dest) {
        var x = axis[0],
            y = axis[1],
            z = axis[2],
            len = Math.sqrt(x * x + y * y + z * z),
            s,
            c,
            t,
            a00,
            a01,
            a02,
            a03,
            a10,
            a11,
            a12,
            a13,
            a20,
            a21,
            a22,
            a23,
            b00,
            b01,
            b02,
            b10,
            b11,
            b12,
            b20,
            b21,
            b22;
        if (!len) {
            return null;
        }
        if (len !== 1) {
            len = 1 / len;
            x *= len;
            y *= len;
            z *= len;
        }
        s = Math.sin(angle);
        c = Math.cos(angle);
        t = 1 - c;
        a00 = mat[0];
        a01 = mat[1];
        a02 = mat[2];
        a03 = mat[3];
        a10 = mat[4];
        a11 = mat[5];
        a12 = mat[6];
        a13 = mat[7];
        a20 = mat[8];
        a21 = mat[9];
        a22 = mat[10];
        a23 = mat[11];
        b00 = x * x * t + c;
        b01 = y * x * t + z * s;
        b02 = z * x * t - y * s;
        b10 = x * y * t - z * s;
        b11 = y * y * t + c;
        b12 = z * y * t + x * s;
        b20 = x * z * t + y * s;
        b21 = y * z * t - x * s;
        b22 = z * z * t + c;
        if (!dest) {
            dest = mat;
        } else if (mat !== dest) {
            dest[12] = mat[12];
            dest[13] = mat[13];
            dest[14] = mat[14];
            dest[15] = mat[15];
        }
        dest[0] = a00 * b00 + a10 * b01 + a20 * b02;
        dest[1] = a01 * b00 + a11 * b01 + a21 * b02;
        dest[2] = a02 * b00 + a12 * b01 + a22 * b02;
        dest[3] = a03 * b00 + a13 * b01 + a23 * b02;
        dest[4] = a00 * b10 + a10 * b11 + a20 * b12;
        dest[5] = a01 * b10 + a11 * b11 + a21 * b12;
        dest[6] = a02 * b10 + a12 * b11 + a22 * b12;
        dest[7] = a03 * b10 + a13 * b11 + a23 * b12;
        dest[8] = a00 * b20 + a10 * b21 + a20 * b22;
        dest[9] = a01 * b20 + a11 * b21 + a21 * b22;
        dest[10] = a02 * b20 + a12 * b21 + a22 * b22;
        dest[11] = a03 * b20 + a13 * b21 + a23 * b22;
        return dest;
    };
    mat4.rotateX = function (mat, angle, dest) {
        var s = Math.sin(angle),
            c = Math.cos(angle),
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a13 = mat[7],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            a23 = mat[11];
        if (!dest) {
            dest = mat;
        } else if (mat !== dest) {
            dest[0] = mat[0];
            dest[1] = mat[1];
            dest[2] = mat[2];
            dest[3] = mat[3];
            dest[12] = mat[12];
            dest[13] = mat[13];
            dest[14] = mat[14];
            dest[15] = mat[15];
        }
        dest[4] = a10 * c + a20 * s;
        dest[5] = a11 * c + a21 * s;
        dest[6] = a12 * c + a22 * s;
        dest[7] = a13 * c + a23 * s;
        dest[8] = a10 * -s + a20 * c;
        dest[9] = a11 * -s + a21 * c;
        dest[10] = a12 * -s + a22 * c;
        dest[11] = a13 * -s + a23 * c;
        return dest;
    };
    mat4.rotateY = function (mat, angle, dest) {
        var s = Math.sin(angle),
            c = Math.cos(angle),
            a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a03 = mat[3],
            a20 = mat[8],
            a21 = mat[9],
            a22 = mat[10],
            a23 = mat[11];
        if (!dest) {
            dest = mat;
        } else if (mat !== dest) {
            dest[4] = mat[4];
            dest[5] = mat[5];
            dest[6] = mat[6];
            dest[7] = mat[7];
            dest[12] = mat[12];
            dest[13] = mat[13];
            dest[14] = mat[14];
            dest[15] = mat[15];
        }
        dest[0] = a00 * c + a20 * -s;
        dest[1] = a01 * c + a21 * -s;
        dest[2] = a02 * c + a22 * -s;
        dest[3] = a03 * c + a23 * -s;
        dest[8] = a00 * s + a20 * c;
        dest[9] = a01 * s + a21 * c;
        dest[10] = a02 * s + a22 * c;
        dest[11] = a03 * s + a23 * c;
        return dest;
    };
    mat4.rotateZ = function (mat, angle, dest) {
        var s = Math.sin(angle),
            c = Math.cos(angle),
            a00 = mat[0],
            a01 = mat[1],
            a02 = mat[2],
            a03 = mat[3],
            a10 = mat[4],
            a11 = mat[5],
            a12 = mat[6],
            a13 = mat[7];
        if (!dest) {
            dest = mat;
        } else if (mat !== dest) {
            dest[8] = mat[8];
            dest[9] = mat[9];
            dest[10] = mat[10];
            dest[11] = mat[11];
            dest[12] = mat[12];
            dest[13] = mat[13];
            dest[14] = mat[14];
            dest[15] = mat[15];
        }
        dest[0] = a00 * c + a10 * s;
        dest[1] = a01 * c + a11 * s;
        dest[2] = a02 * c + a12 * s;
        dest[3] = a03 * c + a13 * s;
        dest[4] = a00 * -s + a10 * c;
        dest[5] = a01 * -s + a11 * c;
        dest[6] = a02 * -s + a12 * c;
        dest[7] = a03 * -s + a13 * c;
        return dest;
    };
    mat4.frustum = function (left, right, bottom, top, near, far, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        var rl = right - left,
            tb = top - bottom,
            fn = far - near;
        dest[0] = (near * 2) / rl;
        dest[1] = 0;
        dest[2] = 0;
        dest[3] = 0;
        dest[4] = 0;
        dest[5] = (near * 2) / tb;
        dest[6] = 0;
        dest[7] = 0;
        dest[8] = (right + left) / rl;
        dest[9] = (top + bottom) / tb;
        dest[10] = -(far + near) / fn;
        dest[11] = -1;
        dest[12] = 0;
        dest[13] = 0;
        dest[14] = -(far * near * 2) / fn;
        dest[15] = 0;
        return dest;
    };
    mat4.perspective = function (fovy, aspect, near, far, dest) {
        var top = near * Math.tan((fovy * Math.PI) / 360),
            right = top * aspect;
        return mat4.frustum(-right, right, -top, top, near, far, dest);
    };
    mat4.ortho = function (left, right, bottom, top, near, far, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        var rl = right - left,
            tb = top - bottom,
            fn = far - near;
        dest[0] = 2 / rl;
        dest[1] = 0;
        dest[2] = 0;
        dest[3] = 0;
        dest[4] = 0;
        dest[5] = 2 / tb;
        dest[6] = 0;
        dest[7] = 0;
        dest[8] = 0;
        dest[9] = 0;
        dest[10] = -2 / fn;
        dest[11] = 0;
        dest[12] = -(left + right) / rl;
        dest[13] = -(top + bottom) / tb;
        dest[14] = -(far + near) / fn;
        dest[15] = 1;
        return dest;
    };
    mat4.lookAt = function (eye, center, up, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        var x0,
            x1,
            x2,
            y0,
            y1,
            y2,
            z0,
            z1,
            z2,
            len,
            eyex = eye[0],
            eyey = eye[1],
            eyez = eye[2],
            upx = up[0],
            upy = up[1],
            upz = up[2],
            centerx = center[0],
            centery = center[1],
            centerz = center[2];
        if (eyex === centerx && eyey === centery && eyez === centerz) {
            return mat4.identity(dest);
        }
        z0 = eyex - centerx;
        z1 = eyey - centery;
        z2 = eyez - centerz;
        len = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
        z0 *= len;
        z1 *= len;
        z2 *= len;
        x0 = upy * z2 - upz * z1;
        x1 = upz * z0 - upx * z2;
        x2 = upx * z1 - upy * z0;
        len = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
        if (!len) {
            x0 = 0;
            x1 = 0;
            x2 = 0;
        } else {
            len = 1 / len;
            x0 *= len;
            x1 *= len;
            x2 *= len;
        }
        y0 = z1 * x2 - z2 * x1;
        y1 = z2 * x0 - z0 * x2;
        y2 = z0 * x1 - z1 * x0;
        len = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
        if (!len) {
            y0 = 0;
            y1 = 0;
            y2 = 0;
        } else {
            len = 1 / len;
            y0 *= len;
            y1 *= len;
            y2 *= len;
        }
        dest[0] = x0;
        dest[1] = y0;
        dest[2] = z0;
        dest[3] = 0;
        dest[4] = x1;
        dest[5] = y1;
        dest[6] = z1;
        dest[7] = 0;
        dest[8] = x2;
        dest[9] = y2;
        dest[10] = z2;
        dest[11] = 0;
        dest[12] = -(x0 * eyex + x1 * eyey + x2 * eyez);
        dest[13] = -(y0 * eyex + y1 * eyey + y2 * eyez);
        dest[14] = -(z0 * eyex + z1 * eyey + z2 * eyez);
        dest[15] = 1;
        return dest;
    };
    mat4.fromRotationTranslation = function (quat, vec, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        var x = quat[0],
            y = quat[1],
            z = quat[2],
            w = quat[3],
            x2 = x + x,
            y2 = y + y,
            z2 = z + z,
            xx = x * x2,
            xy = x * y2,
            xz = x * z2,
            yy = y * y2,
            yz = y * z2,
            zz = z * z2,
            wx = w * x2,
            wy = w * y2,
            wz = w * z2;
        dest[0] = 1 - (yy + zz);
        dest[1] = xy + wz;
        dest[2] = xz - wy;
        dest[3] = 0;
        dest[4] = xy - wz;
        dest[5] = 1 - (xx + zz);
        dest[6] = yz + wx;
        dest[7] = 0;
        dest[8] = xz + wy;
        dest[9] = yz - wx;
        dest[10] = 1 - (xx + yy);
        dest[11] = 0;
        dest[12] = vec[0];
        dest[13] = vec[1];
        dest[14] = vec[2];
        dest[15] = 1;
        return dest;
    };
    mat4.str = function (mat) {
        return (
            "[" +
            mat[0] +
            ", " +
            mat[1] +
            ", " +
            mat[2] +
            ", " +
            mat[3] +
            ", " +
            mat[4] +
            ", " +
            mat[5] +
            ", " +
            mat[6] +
            ", " +
            mat[7] +
            ", " +
            mat[8] +
            ", " +
            mat[9] +
            ", " +
            mat[10] +
            ", " +
            mat[11] +
            ", " +
            mat[12] +
            ", " +
            mat[13] +
            ", " +
            mat[14] +
            ", " +
            mat[15] +
            "]"
        );
    };
    quat4.create = function (quat) {
        var dest = new MatrixArray(4);
        if (quat) {
            dest[0] = quat[0];
            dest[1] = quat[1];
            dest[2] = quat[2];
            dest[3] = quat[3];
        }
        return dest;
    };
    quat4.set = function (quat, dest) {
        dest[0] = quat[0];
        dest[1] = quat[1];
        dest[2] = quat[2];
        dest[3] = quat[3];
        return dest;
    };
    quat4.calculateW = function (quat, dest) {
        var x = quat[0],
            y = quat[1],
            z = quat[2];
        if (!dest || quat === dest) {
            quat[3] = -Math.sqrt(Math.abs(1 - x * x - y * y - z * z));
            return quat;
        }
        dest[0] = x;
        dest[1] = y;
        dest[2] = z;
        dest[3] = -Math.sqrt(Math.abs(1 - x * x - y * y - z * z));
        return dest;
    };
    quat4.dot = function (quat, quat2) {
        return quat[0] * quat2[0] + quat[1] * quat2[1] + quat[2] * quat2[2] + quat[3] * quat2[3];
    };
    quat4.inverse = function (quat, dest) {
        var q0 = quat[0],
            q1 = quat[1],
            q2 = quat[2],
            q3 = quat[3],
            dot = q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3,
            invDot = dot ? 1 / dot : 0;
        if (!dest || quat === dest) {
            quat[0] *= -invDot;
            quat[1] *= -invDot;
            quat[2] *= -invDot;
            quat[3] *= invDot;
            return quat;
        }
        dest[0] = -quat[0] * invDot;
        dest[1] = -quat[1] * invDot;
        dest[2] = -quat[2] * invDot;
        dest[3] = quat[3] * invDot;
        return dest;
    };
    quat4.conjugate = function (quat, dest) {
        if (!dest || quat === dest) {
            quat[0] *= -1;
            quat[1] *= -1;
            quat[2] *= -1;
            return quat;
        }
        dest[0] = -quat[0];
        dest[1] = -quat[1];
        dest[2] = -quat[2];
        dest[3] = quat[3];
        return dest;
    };
    quat4.length = function (quat) {
        var x = quat[0],
            y = quat[1],
            z = quat[2],
            w = quat[3];
        return Math.sqrt(x * x + y * y + z * z + w * w);
    };
    quat4.normalize = function (quat, dest) {
        if (!dest) {
            dest = quat;
        }
        var x = quat[0],
            y = quat[1],
            z = quat[2],
            w = quat[3],
            len = Math.sqrt(x * x + y * y + z * z + w * w);
        if (len === 0) {
            dest[0] = 0;
            dest[1] = 0;
            dest[2] = 0;
            dest[3] = 0;
            return dest;
        }
        len = 1 / len;
        dest[0] = x * len;
        dest[1] = y * len;
        dest[2] = z * len;
        dest[3] = w * len;
        return dest;
    };
    quat4.add = function (quat, quat2, dest) {
        if (!dest || quat === dest) {
            quat[0] += quat2[0];
            quat[1] += quat2[1];
            quat[2] += quat2[2];
            quat[3] += quat2[3];
            return quat;
        }
        dest[0] = quat[0] + quat2[0];
        dest[1] = quat[1] + quat2[1];
        dest[2] = quat[2] + quat2[2];
        dest[3] = quat[3] + quat2[3];
        return dest;
    };
    quat4.multiply = function (quat, quat2, dest) {
        if (!dest) {
            dest = quat;
        }
        var qax = quat[0],
            qay = quat[1],
            qaz = quat[2],
            qaw = quat[3],
            qbx = quat2[0],
            qby = quat2[1],
            qbz = quat2[2],
            qbw = quat2[3];
        dest[0] = qax * qbw + qaw * qbx + qay * qbz - qaz * qby;
        dest[1] = qay * qbw + qaw * qby + qaz * qbx - qax * qbz;
        dest[2] = qaz * qbw + qaw * qbz + qax * qby - qay * qbx;
        dest[3] = qaw * qbw - qax * qbx - qay * qby - qaz * qbz;
        return dest;
    };
    quat4.multiplyVec3 = function (quat, vec, dest) {
        if (!dest) {
            dest = vec;
        }
        var x = vec[0],
            y = vec[1],
            z = vec[2],
            qx = quat[0],
            qy = quat[1],
            qz = quat[2],
            qw = quat[3],
            ix = qw * x + qy * z - qz * y,
            iy = qw * y + qz * x - qx * z,
            iz = qw * z + qx * y - qy * x,
            iw = -qx * x - qy * y - qz * z;
        dest[0] = ix * qw + iw * -qx + iy * -qz - iz * -qy;
        dest[1] = iy * qw + iw * -qy + iz * -qx - ix * -qz;
        dest[2] = iz * qw + iw * -qz + ix * -qy - iy * -qx;
        return dest;
    };
    quat4.scale = function (quat, val, dest) {
        if (!dest || quat === dest) {
            quat[0] *= val;
            quat[1] *= val;
            quat[2] *= val;
            quat[3] *= val;
            return quat;
        }
        dest[0] = quat[0] * val;
        dest[1] = quat[1] * val;
        dest[2] = quat[2] * val;
        dest[3] = quat[3] * val;
        return dest;
    };
    quat4.toMat3 = function (quat, dest) {
        if (!dest) {
            dest = mat3.create();
        }
        var x = quat[0],
            y = quat[1],
            z = quat[2],
            w = quat[3],
            x2 = x + x,
            y2 = y + y,
            z2 = z + z,
            xx = x * x2,
            xy = x * y2,
            xz = x * z2,
            yy = y * y2,
            yz = y * z2,
            zz = z * z2,
            wx = w * x2,
            wy = w * y2,
            wz = w * z2;
        dest[0] = 1 - (yy + zz);
        dest[1] = xy + wz;
        dest[2] = xz - wy;
        dest[3] = xy - wz;
        dest[4] = 1 - (xx + zz);
        dest[5] = yz + wx;
        dest[6] = xz + wy;
        dest[7] = yz - wx;
        dest[8] = 1 - (xx + yy);
        return dest;
    };
    quat4.toMat4 = function (quat, dest) {
        if (!dest) {
            dest = mat4.create();
        }
        var x = quat[0],
            y = quat[1],
            z = quat[2],
            w = quat[3],
            x2 = x + x,
            y2 = y + y,
            z2 = z + z,
            xx = x * x2,
            xy = x * y2,
            xz = x * z2,
            yy = y * y2,
            yz = y * z2,
            zz = z * z2,
            wx = w * x2,
            wy = w * y2,
            wz = w * z2;
        dest[0] = 1 - (yy + zz);
        dest[1] = xy + wz;
        dest[2] = xz - wy;
        dest[3] = 0;
        dest[4] = xy - wz;
        dest[5] = 1 - (xx + zz);
        dest[6] = yz + wx;
        dest[7] = 0;
        dest[8] = xz + wy;
        dest[9] = yz - wx;
        dest[10] = 1 - (xx + yy);
        dest[11] = 0;
        dest[12] = 0;
        dest[13] = 0;
        dest[14] = 0;
        dest[15] = 1;
        return dest;
    };
    quat4.slerp = function (quat, quat2, slerp, dest) {
        if (!dest) {
            dest = quat;
        }
        var cosHalfTheta = quat[0] * quat2[0] + quat[1] * quat2[1] + quat[2] * quat2[2] + quat[3] * quat2[3],
            halfTheta,
            sinHalfTheta,
            ratioA,
            ratioB;
        if (Math.abs(cosHalfTheta) >= 1) {
            if (dest !== quat) {
                dest[0] = quat[0];
                dest[1] = quat[1];
                dest[2] = quat[2];
                dest[3] = quat[3];
            }
            return dest;
        }
        halfTheta = Math.acos(cosHalfTheta);
        sinHalfTheta = Math.sqrt(1 - cosHalfTheta * cosHalfTheta);
        if (Math.abs(sinHalfTheta) < 0.001) {
            dest[0] = quat[0] * 0.5 + quat2[0] * 0.5;
            dest[1] = quat[1] * 0.5 + quat2[1] * 0.5;
            dest[2] = quat[2] * 0.5 + quat2[2] * 0.5;
            dest[3] = quat[3] * 0.5 + quat2[3] * 0.5;
            return dest;
        }
        ratioA = Math.sin((1 - slerp) * halfTheta) / sinHalfTheta;
        ratioB = Math.sin(slerp * halfTheta) / sinHalfTheta;
        dest[0] = quat[0] * ratioA + quat2[0] * ratioB;
        dest[1] = quat[1] * ratioA + quat2[1] * ratioB;
        dest[2] = quat[2] * ratioA + quat2[2] * ratioB;
        dest[3] = quat[3] * ratioA + quat2[3] * ratioB;
        return dest;
    };
    quat4.str = function (quat) {
        return "[" + quat[0] + ", " + quat[1] + ", " + quat[2] + ", " + quat[3] + "]";
    };
    return { vec3, mat3, mat4, quat4 };
})();
var _emscripten_glLoadIdentity = () => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.identity(GLImmediate.matrix[GLImmediate.currentMatrix]);
};
var _glLoadIdentity = _emscripten_glLoadIdentity;
var _emscripten_glMatrixMode = (mode) => {
    if (mode == 5888) {
        GLImmediate.currentMatrix = 0;
    } else if (mode == 5889) {
        GLImmediate.currentMatrix = 1;
    } else if (mode == 5890) {
        GLImmediate.useTextureMatrix = true;
        GLImmediate.currentMatrix = 2 + GLImmediate.TexEnvJIT.getActiveTexture();
    } else {
        throw `Wrong mode ${mode} passed to glMatrixMode`;
    }
};
var _glMatrixMode = _emscripten_glMatrixMode;
var _emscripten_glMultMatrixf = (matrix) => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.multiply(
        GLImmediate.matrix[GLImmediate.currentMatrix],
        HEAPF32.subarray(matrix >> 2, (matrix + 64) >> 2)
    );
};
var _glMultMatrixf = _emscripten_glMultMatrixf;
var _emscripten_glOrtho = (left, right, bottom, top_, nearVal, farVal) => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.multiply(
        GLImmediate.matrix[GLImmediate.currentMatrix],
        GLImmediate.matrixLib.mat4.ortho(left, right, bottom, top_, nearVal, farVal)
    );
};
var _glOrtho = _emscripten_glOrtho;
var _emscripten_glOrthof = _glOrtho;
var _glOrthof = _emscripten_glOrthof;
var _emscripten_glPixelStorei = (pname, param) => {
    if (pname == 3317) {
        GL.unpackAlignment = param;
    } else if (pname == 3314) {
        GL.unpackRowLength = param;
    }
    GLctx.pixelStorei(pname, param);
};
var _glPixelStorei = _emscripten_glPixelStorei;
var _emscripten_glPolygonOffset = (x0, x1) => GLctx.polygonOffset(x0, x1);
var _glPolygonOffset = _emscripten_glPolygonOffset;
var _emscripten_glPopMatrix = () => {
    if (GLImmediate.matrixStack[GLImmediate.currentMatrix].length == 0) {
        GL.recordError(1284);
        return;
    }
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrix[GLImmediate.currentMatrix] = GLImmediate.matrixStack[GLImmediate.currentMatrix].pop();
};
var _glPopMatrix = _emscripten_glPopMatrix;
var _emscripten_glPushMatrix = () => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixStack[GLImmediate.currentMatrix].push(
        Array.prototype.slice.call(GLImmediate.matrix[GLImmediate.currentMatrix])
    );
};
var _glPushMatrix = _emscripten_glPushMatrix;
var computeUnpackAlignedImageSize = (width, height, sizePerPixel) => {
    function roundedToNextMultipleOf(x, y) {
        return (x + y - 1) & -y;
    }
    var plainRowSize = (GL.unpackRowLength || width) * sizePerPixel;
    var alignedRowSize = roundedToNextMultipleOf(plainRowSize, GL.unpackAlignment);
    return height * alignedRowSize;
};
var colorChannelsInGlTextureFormat = (format) => {
    var colorChannels = { 5: 3, 6: 4, 8: 2, 29502: 3, 29504: 4 };
    return colorChannels[format - 6402] || 1;
};
var heapObjectForWebGLType = (type) => {
    type -= 5120;
    if (type == 1) return HEAPU8;
    if (type == 4) return HEAP32;
    if (type == 6) return HEAPF32;
    if (type == 5 || type == 28922) return HEAPU32;
    return HEAPU16;
};
var toTypedArrayIndex = (pointer, heap) => pointer >>> (31 - Math.clz32(heap.BYTES_PER_ELEMENT));
var emscriptenWebGLGetTexPixelData = (type, format, width, height, pixels, internalFormat) => {
    var heap = heapObjectForWebGLType(type);
    var sizePerPixel = colorChannelsInGlTextureFormat(format) * heap.BYTES_PER_ELEMENT;
    var bytes = computeUnpackAlignedImageSize(width, height, sizePerPixel);
    return heap.subarray(toTypedArrayIndex(pixels, heap), toTypedArrayIndex(pixels + bytes, heap));
};
var _emscripten_glReadPixels = (x, y, width, height, format, type, pixels) => {
    var pixelData = emscriptenWebGLGetTexPixelData(type, format, width, height, pixels, format);
    if (!pixelData) {
        GL.recordError(1280);
        return;
    }
    GLctx.readPixels(x, y, width, height, format, type, pixelData);
};
var _glReadPixels = _emscripten_glReadPixels;
var _emscripten_glRotated = (angle, x, y, z) => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.rotate(GLImmediate.matrix[GLImmediate.currentMatrix], (angle * Math.PI) / 180, [
        x,
        y,
        z,
    ]);
};
var _glRotated = _emscripten_glRotated;
var _emscripten_glRotatef = _glRotated;
var _glRotatef = _emscripten_glRotatef;
var _emscripten_glScaled = (x, y, z) => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.scale(GLImmediate.matrix[GLImmediate.currentMatrix], [x, y, z]);
};
var _glScaled = _emscripten_glScaled;
var _emscripten_glScalef = _glScaled;
var _glScalef = _emscripten_glScalef;
var _emscripten_glScissor = (x0, x1, x2, x3) => GLctx.scissor(x0, x1, x2, x3);
var _glScissor = _emscripten_glScissor;
var _emscripten_glTexCoordPointer = (size, type, stride, pointer) => {
    GLImmediate.setClientAttribute(GLImmediate.TEXTURE0 + GLImmediate.clientActiveTexture, size, type, stride, pointer);
};
var _glTexCoordPointer = _emscripten_glTexCoordPointer;
var _emscripten_glTexEnvi = (target, pname, params) => warnOnce("glTexEnvi: TODO");
var _glTexEnvi = _emscripten_glTexEnvi;
var _emscripten_glTexImage2D = (target, level, internalFormat, width, height, border, format, type, pixels) => {
    var pixelData = pixels ? emscriptenWebGLGetTexPixelData(type, format, width, height, pixels, internalFormat) : null;
    GLctx.texImage2D(target, level, internalFormat, width, height, border, format, type, pixelData);
};
var _glTexImage2D = _emscripten_glTexImage2D;
var _emscripten_glTexParameteri = (x0, x1, x2) => GLctx.texParameteri(x0, x1, x2);
var _glTexParameteri = _emscripten_glTexParameteri;
var _emscripten_glTexSubImage2D = (target, level, xoffset, yoffset, width, height, format, type, pixels) => {
    var pixelData = pixels ? emscriptenWebGLGetTexPixelData(type, format, width, height, pixels, 0) : null;
    GLctx.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixelData);
};
var _glTexSubImage2D = _emscripten_glTexSubImage2D;
var _emscripten_glTranslated = (x, y, z) => {
    GLImmediate.matricesModified = true;
    GLImmediate.matrixVersion[GLImmediate.currentMatrix] =
        (GLImmediate.matrixVersion[GLImmediate.currentMatrix] + 1) | 0;
    GLImmediate.matrixLib.mat4.translate(GLImmediate.matrix[GLImmediate.currentMatrix], [x, y, z]);
};
var _glTranslated = _emscripten_glTranslated;
var _emscripten_glTranslatef = _glTranslated;
var _glTranslatef = _emscripten_glTranslatef;
var _emscripten_glVertexPointer = (size, type, stride, pointer) => {
    GLImmediate.setClientAttribute(GLImmediate.VERTEX, size, type, stride, pointer);
};
var _glVertexPointer = _emscripten_glVertexPointer;
var _emscripten_glViewport = (x0, x1, x2, x3) => GLctx.viewport(x0, x1, x2, x3);
var _glViewport = _emscripten_glViewport;
var getCFunc = (ident) => {
    var func = Module["_" + ident];
    return func;
};
var writeArrayToMemory = (array, buffer) => {
    HEAP8.set(array, buffer);
};
var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
var stringToUTF8OnStack = (str) => {
    var size = lengthBytesUTF8(str) + 1;
    var ret = stackAlloc(size);
    stringToUTF8(str, ret, size);
    return ret;
};
var ccall = (ident, returnType, argTypes, args, opts) => {
    var toC = {
        string: (str) => {
            var ret = 0;
            if (str !== null && str !== undefined && str !== 0) {
                ret = stringToUTF8OnStack(str);
            }
            return ret;
        },
        array: (arr) => {
            var ret = stackAlloc(arr.length);
            writeArrayToMemory(arr, ret);
            return ret;
        },
    };
    function convertReturnValue(ret) {
        if (returnType === "string") {
            return UTF8ToString(ret);
        }
        if (returnType === "boolean") return Boolean(ret);
        return ret;
    }
    var func = getCFunc(ident);
    var cArgs = [];
    var stack = 0;
    if (args) {
        for (var i = 0; i < args.length; i++) {
            var converter = toC[argTypes[i]];
            if (converter) {
                if (stack === 0) stack = stackSave();
                cArgs[i] = converter(args[i]);
            } else {
                cArgs[i] = args[i];
            }
        }
    }
    var ret = func(...cArgs);
    function onDone(ret) {
        if (stack !== 0) stackRestore(stack);
        return convertReturnValue(ret);
    }
    ret = onDone(ret);
    return ret;
};
var cwrap = (ident, returnType, argTypes, opts) => {
    var numericArgs = !argTypes || argTypes.every((type) => type === "number" || type === "boolean");
    var numericRet = returnType !== "string";
    if (numericRet && numericArgs && !opts) {
        return getCFunc(ident);
    }
    return (...args) => ccall(ident, returnType, argTypes, args, opts);
};
var FS_createPath = (...args) => FS.createPath(...args);
var FS_unlink = (...args) => FS.unlink(...args);
var FS_createLazyFile = (...args) => FS.createLazyFile(...args);
var FS_createDevice = (...args) => FS.createDevice(...args);
FS.createPreloadedFile = FS_createPreloadedFile;
FS.preloadFile = FS_preloadFile;
FS.staticInit();
Module["requestAnimationFrame"] = MainLoop.requestAnimationFrame;
Module["pauseMainLoop"] = MainLoop.pause;
Module["resumeMainLoop"] = MainLoop.resume;
MainLoop.init();
registerPreMainLoop(() => GL.newRenderingFrameStarted());
GLImmediate.setupFuncs();
Browser.moduleContextCreatedCallbacks.push(() => GLImmediate.init());
GLEmulation.init();
{
    if (Module["noExitRuntime"]) noExitRuntime = Module["noExitRuntime"];
    if (Module["preloadPlugins"]) preloadPlugins = Module["preloadPlugins"];
    if (Module["print"]) out = Module["print"];
    if (Module["printErr"]) err = Module["printErr"];
    if (Module["wasmBinary"]) wasmBinary = Module["wasmBinary"];
    if (Module["arguments"]) arguments_ = Module["arguments"];
    if (Module["thisProgram"]) thisProgram = Module["thisProgram"];
    if (Module["preInit"]) {
        if (typeof Module["preInit"] == "function") Module["preInit"] = [Module["preInit"]];
        while (Module["preInit"].length > 0) {
            Module["preInit"].shift()();
        }
    }
}
Module["addRunDependency"] = addRunDependency;
Module["removeRunDependency"] = removeRunDependency;
Module["ccall"] = ccall;
Module["cwrap"] = cwrap;
Module["UTF8ToString"] = UTF8ToString;
Module["stringToUTF8"] = stringToUTF8;
Module["FS_preloadFile"] = FS_preloadFile;
Module["FS_unlink"] = FS_unlink;
Module["FS_createPath"] = FS_createPath;
Module["FS_createDevice"] = FS_createDevice;
Module["FS"] = FS;
Module["FS_createDataFile"] = FS_createDataFile;
Module["FS_createLazyFile"] = FS_createLazyFile;
var ASM_CONSTS = {
    6528766: () => {
        if (!window.MCPEBridge || typeof window.MCPEBridge.requestPersistentSync !== "function") {
            console.error("Storage sync coordinator is unavailable.");
            return;
        }
        window.MCPEBridge.requestPersistentSync("native");
    },
    6528981: ($0) => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.setMasterMuted === "function") {
            window.MCPEMusicLibrary.setMasterMuted($0 !== 0);
        }
    },
    6529132: () => {
        if (
            window.MCPEBridge &&
            window.MCPEBridge.cloudOptions &&
            typeof window.MCPEBridge.cloudOptions.onOptionsSaved === "function"
        ) {
            window.MCPEBridge.cloudOptions.onOptionsSaved();
        }
    },
    6529317: ($0) => {
        if (window.MCPEBridge && typeof window.MCPEBridge.joinByIp === "function") {
            window.MCPEBridge.joinByIp(UTF8ToString($0));
        }
    },
    6529446: () => {
        console.log("JoinGameScreen::init - AvailableGamesList created");
    },
    6529516: ($0, $1) => {
        console.log("JoinGameScreen::render - hasNetwork: " + $0 + ", items: " + $1);
    },
    6529598: ($0, $1) => {
        console.log("AvailableGamesList::renderItem - index: " + $0 + " at y: " + $1);
    },
    6529681: () => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.syncNativeState === "function") {
            window.MCPEMusicLibrary.syncNativeState();
        }
    },
    6529826: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.chooseFolder();
    },
    6529899: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.chooseFiles();
    },
    6529971: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.refreshFiles();
    },
    6530044: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.toggleEnabled();
    },
    6530118: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.toggleShuffle();
    },
    6530192: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.cycleFrequency();
    },
    6530267: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.playNow();
    },
    6530335: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.stopNow();
    },
    6530403: () => {
        if (window.MCPEMusicLibrary) window.MCPEMusicLibrary.clearLibrary();
    },
    6530476: () => {
        const csrfMatch = document.cookie.match(/(?:^|; )orynx_csrf=([^;]+)/);
        const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : "";
        fetch("/auth/logout", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
            body: JSON.stringify({ csrfToken, website: "" }),
        })
            .then(function (res) {
                return res.text().then(function (text) {
                    var data = {};
                    if (text) {
                        try {
                            data = JSON.parse(text);
                        } catch (e) {}
                    }
                    if (!res.ok) {
                        throw new Error(data.error || "Logout failed");
                    }
                    return data;
                });
            })
            .then(function () {
                Module.ccall("mcpe_setAuthState", "v", ["number", "string"], [0, ""]);
                Module.ccall("mcpe_setAuthMessage", "v", ["string"], [""]);
                if (
                    typeof window !== "undefined" &&
                    window.MCPEBridge &&
                    typeof window.MCPEBridge.clearAuthenticatedSession === "function"
                ) {
                    window.MCPEBridge.clearAuthenticatedSession("");
                }
                if (
                    typeof window !== "undefined" &&
                    window.MCPEBridge &&
                    typeof window.MCPEBridge.reconnectLobby === "function"
                ) {
                    window.MCPEBridge.reconnectLobby();
                }
            })
            .catch(function (err) {
                Module.ccall(
                    "mcpe_setAuthMessage",
                    "v",
                    ["string"],
                    [err && err.message ? err.message : "Network error"]
                );
            });
    },
    6531643: () => {
        try {
            if (typeof window !== "undefined" && window.localStorage) {
                window.localStorage.removeItem("mcpe_recovery_code");
            }
        } catch (err) {}
    },
    6531787: ($0) => {
        const route = UTF8ToString($0);
        const origin =
            window.MCPEBridge && typeof window.MCPEBridge.getAccountOrigin === "function"
                ? window.MCPEBridge.getAccountOrigin()
                : window.location.origin;
        const url = new URL(route || "/", origin);
        const needsAuthCallback = route === "/login" || route === "/register" || route === "/recover";
        if (needsAuthCallback) {
            const returnTo = window.location.origin + "/auth/browser-callback";
            if (!window.crypto || typeof window.crypto.getRandomValues !== "function") {
                throw new Error("Secure browser authentication is not supported by this browser.");
            }
            const stateBytes = new Uint8Array(24);
            window.crypto.getRandomValues(stateBytes);
            const state = Array.prototype.map
                .call(stateBytes, function (value) {
                    return value.toString(16).padStart(2, "0");
                })
                .join("");
            url.searchParams.set("returnTo", returnTo);
            url.searchParams.set("state", state);
            try {
                window.localStorage.setItem("mcpe_pending_browser_auth_state", state);
            } catch (err) {}
        }
        const targetUrl = url.toString();
        if (needsAuthCallback) {
            window.location.assign(targetUrl);
            return;
        }
        let popupHandle = null;
        if (window.open) {
            try {
                popupHandle = window.open(targetUrl, "_blank");
            } catch (err) {
                popupHandle = null;
            }
        }
        const popupBlocked = !popupHandle || popupHandle.closed || typeof popupHandle.closed === "undefined";
        if (popupBlocked) {
            window.location.assign(targetUrl);
        }
    },
    6533164: () => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.syncNativeState === "function") {
            window.MCPEMusicLibrary.syncNativeState();
        }
    },
    6533309: () => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.previousTrack === "function")
            window.MCPEMusicLibrary.previousTrack();
    },
    6533446: () => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.togglePaused === "function")
            window.MCPEMusicLibrary.togglePaused();
    },
    6533581: () => {
        if (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.nextTrack === "function")
            window.MCPEMusicLibrary.nextTrack();
    },
    6533710: () => {
        try {
            if (window.MCPEBridge && typeof window.MCPEBridge.getChunkWorkBudgetMs === "function") {
                return Number(window.MCPEBridge.getChunkWorkBudgetMs()) || 0;
            }
        } catch (e) {}
        return 2.5;
    },
    6533900: () => (window.MCPEMusicLibrary && typeof window.MCPEMusicLibrary.openTrustedPicker === "function" ? 1 : 0),
    6534013: ($0) => {
        window.MCPEMusicLibrary.openTrustedPicker($0);
    },
    6534064: ($0) => {
        var result = "";
        if (window.MCPEBridge && typeof window.MCPEBridge.pollPendingProxyJoin === "function") {
            result = window.MCPEBridge.pollPendingProxyJoin() || "";
        }
        stringToUTF8(result, $0, 512);
    },
    6534264: ($0) => {
        if (window.MCPEBridge && typeof window.MCPEBridge.joinByIp === "function") {
            window.MCPEBridge.joinByIp(UTF8ToString($0));
        }
    },
    6534393: ($0, $1) => {
        var canvas = Module["canvas"] || document.getElementById("canvas");
        if (canvas) {
            var rect = canvas.getBoundingClientRect();
            var cssSize = $1 ? rect.height : rect.width;
            var nativeSize = $1 ? canvas.height : canvas.width;
            if (cssSize > 0 && nativeSize > 0) return ($0 * nativeSize) / cssSize;
        }
        var dpr =
            window.MCPEBridge && typeof window.MCPEBridge.getEffectiveDevicePixelRatio === "function"
                ? window.MCPEBridge.getEffectiveDevicePixelRatio()
                : Math.min(window.devicePixelRatio || 1, 2);
        return $0 * dpr;
    },
    6534907: ($0, $1) => {
        var canvas = Module["canvas"] || document.getElementById("canvas");
        if (canvas) {
            var rect = canvas.getBoundingClientRect();
            var cssSize = $1 ? rect.height : rect.width;
            var nativeSize = $1 ? canvas.height : canvas.width;
            if (cssSize > 0 && nativeSize > 0) return ($0 * nativeSize) / cssSize;
        }
        return $0;
    },
    6535215: ($0, $1, $2, $3, $4) => {
        if (window.MCPEBridge && window.MCPEBridge.network) {
            const addr = UTF8ToString($0);
            const buf = HEAPU8.subarray($3, $3 + $4);
            window.MCPEBridge.network.sendBatch(addr, $1, $2, buf);
        }
    },
};
function js_get_screen_width() {
    if (window._mcpePhotoCaptureWidth) {
        return window._mcpePhotoCaptureWidth | 0;
    }
    if (window._mcpeReportedScreen && window._mcpeReportedScreen.w > 0) {
        var age = Date.now() - (window._mcpeReportedScreen.t || 0);
        if (age >= 0 && age < 1500) {
            return window._mcpeReportedScreen.w | 0;
        }
    }
    var canvas = Module["canvas"] || document.getElementById("canvas");
    if (!canvas) return 0;
    if (canvas.width > 0) return canvas.width | 0;
    var dpr =
        window.MCPEBridge && typeof window.MCPEBridge.getEffectiveDevicePixelRatio === "function"
            ? window.MCPEBridge.getEffectiveDevicePixelRatio()
            : Math.min(window.devicePixelRatio || 1, 2);
    return (canvas.getBoundingClientRect().width * dpr) | 0;
}
function js_get_screen_height() {
    if (window._mcpePhotoCaptureHeight) {
        return window._mcpePhotoCaptureHeight | 0;
    }
    if (window._mcpeReportedScreen && window._mcpeReportedScreen.h > 0) {
        var age = Date.now() - (window._mcpeReportedScreen.t || 0);
        if (age >= 0 && age < 1500) {
            return window._mcpeReportedScreen.h | 0;
        }
    }
    var canvas = Module["canvas"] || document.getElementById("canvas");
    if (!canvas) return 0;
    if (canvas.height > 0) return canvas.height | 0;
    var dpr =
        window.MCPEBridge && typeof window.MCPEBridge.getEffectiveDevicePixelRatio === "function"
            ? window.MCPEBridge.getEffectiveDevicePixelRatio()
            : Math.min(window.devicePixelRatio || 1, 2);
    return (canvas.getBoundingClientRect().height * dpr) | 0;
}
function js_user_prompt(msg, default_val) {
    var result = window.prompt(UTF8ToString(msg), UTF8ToString(default_val));
    if (result === null) return 0;
    var lengthBytes = lengthBytesUTF8(result) + 1;
    var stringOnWasmHeap = _malloc(lengthBytes);
    stringToUTF8(result, stringOnWasmHeap, lengthBytes);
    return stringOnWasmHeap;
}
function js_supports_touchscreen() {
    try {
        if (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) return 1;
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return 1;
    } catch (e) {}
    return 0;
}
function js_vibrate(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
}
function js_show_keyboard() {
    if (window.MCPEBridge) window.MCPEBridge.keyboard.show();
}
function js_hide_keyboard() {
    if (window.MCPEBridge) window.MCPEBridge.keyboard.hide();
}
function js_open_url(url) {
    var s = UTF8ToString(url);
    if (s && window.open) window.open(s, "_blank");
}
function js_download_binary_file(filename, data, len, mimeType) {
    var name = UTF8ToString(filename);
    var mime = UTF8ToString(mimeType);
    var bytes = HEAPU8.slice(data, data + len);
    var blob = new Blob([bytes], { type: mime || "application/octet-stream" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 1e3);
}
function js_jukebox_play(record_name, x, y, z, volume, start_seconds) {
    var recordName = UTF8ToString(record_name);
    var recordFiles = {
        13: "13",
        cat: "cat",
        blocks: "blocks",
        chirp: "chirp",
        far: "far",
        mall: "mall",
        mellohi: "mellohi",
        stal: "stal",
        strad: "strad",
        ward: "ward",
        11: "11",
        "where are we now": "where_are_we_now",
    };
    var recordFile = recordFiles[recordName];
    if (!recordFile) return;
    var startAt = Math.max(0, Number(start_seconds) || 0);
    function ensurePlayer() {
        if (window.__mcpeJukeboxAudio) return window.__mcpeJukeboxAudio;
        var player = {
            records: new Map(),
            objectUrls: new Map(),
            volume: typeof window.__mcpeJukeboxVolume === "number" ? window.__mcpeJukeboxVolume : 1,
            muted: !!window.__mcpeJukeboxMuted,
            visibilityPaused: new Set(),
            listenerX: 0,
            listenerY: 0,
            listenerZ: 0,
            key: function (px, py, pz) {
                return String(px | 0) + ":" + String(py | 0) + ":" + String(pz | 0);
            },
            notifyMusicPriority: function () {
                var active = this.records.size > 0;
                window.__mcpeJukeboxActive = active;
                var library = window.MCPEMusicLibrary;
                if (library && typeof library.setJukeboxActive === "function") {
                    return library.setJukeboxActive(active);
                }
                return Promise.resolve();
            },
            attenuationAt: function (px, py, pz) {
                var dx = this.listenerX - px;
                var dy = this.listenerY - py;
                var dz = this.listenerZ - pz;
                var distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
                return Math.max(0, Math.min(1, 1 - distance / 64));
            },
            stopKey: function (key, notifyPriority) {
                var entry = this.records.get(key);
                if (!entry) return;
                this.records.delete(key);
                this.visibilityPaused.delete(key);
                try {
                    entry.audio.pause();
                    entry.audio.currentTime = 0;
                } catch (_error) {}
                if (notifyPriority !== false) this.notifyMusicPriority();
            },
            stopAll: function () {
                var keys = Array.from(this.records.keys());
                for (var i = 0; i < keys.length; ++i) {
                    this.stopKey(keys[i], false);
                }
                this.notifyMusicPriority();
            },
            stopOthers: function (exceptKey) {
                var keys = Array.from(this.records.keys());
                for (var i = 0; i < keys.length; ++i) {
                    if (keys[i] !== exceptKey) this.stopKey(keys[i], false);
                }
            },
            syncEntry: function (entry) {
                var target = entry.originSeconds + Math.max(0, Date.now() - entry.originMs) / 1e3;
                var duration = Number(entry.audio.duration);
                if (isFinite(duration) && duration > 0 && target >= duration) {
                    return false;
                }
                try {
                    entry.audio.currentTime = target;
                } catch (_error) {}
                return true;
            },
            updateLevels: function () {
                var outputVolume = Math.max(0, Math.min(1, Number(this.volume) || 0));
                var isMuted = !!this.muted;
                var self = this;
                this.records.forEach(function (entry) {
                    entry.audio.volume = outputVolume * self.attenuationAt(entry.x, entry.y, entry.z);
                    entry.audio.muted = isMuted;
                });
            },
            resumePending: function () {
                var self = this;
                var finished = [];
                this.records.forEach(function (entry, key) {
                    if (!entry.pending || !entry.priorityReady || document.hidden) return;
                    if (!self.syncEntry(entry)) {
                        finished.push(key);
                        return;
                    }
                    entry.audio
                        .play()
                        .then(function () {
                            entry.pending = false;
                        })
                        .catch(function () {});
                });
                for (var i = 0; i < finished.length; ++i) {
                    this.stopKey(finished[i]);
                }
            },
        };
        function resumeAfterGesture() {
            player.resumePending();
        }
        document.addEventListener("pointerdown", resumeAfterGesture, true);
        document.addEventListener("keydown", resumeAfterGesture, true);
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) {
                player.records.forEach(function (entry, key) {
                    if (!entry.audio.paused) {
                        player.visibilityPaused.add(key);
                        entry.audio.pause();
                    }
                });
                return;
            }
            var keys = Array.from(player.visibilityPaused);
            player.visibilityPaused.clear();
            for (var i = 0; i < keys.length; ++i) {
                var entry = player.records.get(keys[i]);
                if (!entry) continue;
                entry.pending = true;
            }
            player.resumePending();
        });
        window.__mcpeJukeboxAudio = player;
        return player;
    }
    var player = ensurePlayer();
    var key = player.key(x, y, z);
    player.stopKey(key, false);
    player.volume = Math.max(0, Math.min(1, Number(volume) || 0));
    var objectUrl = player.objectUrls.get(recordFile);
    if (!objectUrl) {
        try {
            var bytes = FS.readFile("/data/sounds/records/" + recordFile + ".mp3");
            var copy = new Uint8Array(bytes.length);
            copy.set(bytes);
            objectUrl = URL.createObjectURL(new Blob([copy], { type: "audio/mpeg" }));
            player.objectUrls.set(recordFile, objectUrl);
        } catch (error) {
            console.warn("[Jukebox] Could not load record " + recordName + ".", error);
            player.notifyMusicPriority();
            return;
        }
    }
    var audio = new Audio(objectUrl);
    audio.preload = "auto";
    audio.volume = player.volume * player.attenuationAt(x, y, z);
    audio.muted = !!player.muted;
    var entry = {
        audio,
        recordName,
        x,
        y,
        z,
        pending: true,
        priorityReady: false,
        originSeconds: startAt,
        originMs: Date.now(),
    };
    player.records.set(key, entry);
    audio.addEventListener(
        "ended",
        function () {
            if (player.records.get(key) === entry) {
                player.records.delete(key);
                player.visibilityPaused.delete(key);
                player.notifyMusicPriority();
            }
        },
        { once: true }
    );
    audio.addEventListener(
        "error",
        function () {
            if (player.records.get(key) === entry) {
                player.records.delete(key);
                player.visibilityPaused.delete(key);
                player.notifyMusicPriority();
            }
        },
        { once: true }
    );
    Promise.resolve(player.notifyMusicPriority()).then(function () {
        if (player.records.get(key) !== entry) return;
        function begin() {
            if (player.records.get(key) !== entry) return;
            if (!player.syncEntry(entry)) {
                player.stopKey(key);
                return;
            }
            player.stopOthers(key);
            entry.priorityReady = true;
            if (document.hidden) return;
            audio
                .play()
                .then(function () {
                    entry.pending = false;
                })
                .catch(function () {
                    entry.pending = true;
                });
        }
        if (audio.readyState > 0) begin();
        else audio.addEventListener("loadedmetadata", begin, { once: true });
    });
}
function js_jukebox_stop(x, y, z) {
    var player = window.__mcpeJukeboxAudio;
    if (player) player.stopKey(player.key(x, y, z));
}
function js_jukebox_stop_all() {
    var player = window.__mcpeJukeboxAudio;
    if (player) player.stopAll();
}
function js_jukebox_set_listener_position(x, y, z) {
    var player = window.__mcpeJukeboxAudio;
    if (!player) return;
    player.listenerX = Number(x) || 0;
    player.listenerY = Number(y) || 0;
    player.listenerZ = Number(z) || 0;
    player.updateLevels();
}
function js_jukebox_set_volume(volume) {
    window.__mcpeJukeboxVolume = Math.max(0, Math.min(1, Number(volume) || 0));
    var player = window.__mcpeJukeboxAudio;
    if (!player) return;
    player.volume = window.__mcpeJukeboxVolume;
    player.updateLevels();
}
function js_jukebox_set_muted(muted) {
    window.__mcpeJukeboxMuted = muted !== 0;
    var player = window.__mcpeJukeboxAudio;
    if (!player) return;
    player.muted = window.__mcpeJukeboxMuted;
    player.updateLevels();
}
function js_setup_visibility_sync() {
    if (!window._visibilitySyncSetup) {
        window._visibilitySyncSetup = true;
        function queueSync(reason) {
            if (!window.MCPEBridge || typeof window.MCPEBridge.requestPersistentSync !== "function") {
                console.error("Storage sync coordinator is unavailable.");
                return;
            }
            window.MCPEBridge.requestPersistentSync(reason);
        }
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) {
                queueSync("hide");
            }
        });
        window.addEventListener("pagehide", function () {
            queueSync("pagehide");
        });
    }
}
function js_set_multiplayer_transport_state(
    isLocating,
    isRemoteSession,
    isPublicHost,
    allowUnauthenticatedPlayers,
    playerHostRelayOnly
) {
    if (
        window.MCPEBridge &&
        window.MCPEBridge.network &&
        typeof window.MCPEBridge.network.setMultiplayerIntent === "function"
    ) {
        window.MCPEBridge.network.setMultiplayerIntent(
            !!isLocating,
            !!isRemoteSession,
            !!isPublicHost,
            !!allowUnauthenticatedPlayers,
            !!playerHostRelayOnly
        );
    }
}
function js_force_multiplayer_shutdown() {
    if (
        window.MCPEBridge &&
        window.MCPEBridge.network &&
        typeof window.MCPEBridge.network.shutdownTransport === "function"
    ) {
        window.MCPEBridge.network.shutdownTransport();
    }
}
function js_sync_game_pointer_lock_immediate(shouldLock, keyboardMouseMode) {
    if (
        window.MCPEBridge &&
        MCPEBridge.inputManager &&
        typeof MCPEBridge.inputManager.syncGamePointerLock === "function"
    ) {
        MCPEBridge.inputManager.syncGamePointerLock(!!shouldLock, !!keyboardMouseMode);
    }
}
function js_request_local_player_cosmetics(forceRefresh) {
    if (
        window.MCPEBridge &&
        window.MCPEBridge.cosmetics &&
        typeof window.MCPEBridge.cosmetics.requestLocalProfile === "function"
    ) {
        window.MCPEBridge.cosmetics.requestLocalProfile(!!forceRefresh);
    }
}
function js_request_remote_player_cosmetics(remoteId, username) {
    if (
        window.MCPEBridge &&
        window.MCPEBridge.cosmetics &&
        typeof window.MCPEBridge.cosmetics.requestRemoteProfile === "function"
    ) {
        window.MCPEBridge.cosmetics.requestRemoteProfile(UTF8ToString(remoteId || 0), UTF8ToString(username || 0));
    }
}
function js_force_touch_default_on_startup() {
    try {
        var isStandalone = false;
        if (window.matchMedia) {
            isStandalone = window.matchMedia("(display-mode: standalone)").matches;
        }
        if (!isStandalone && typeof navigator !== "undefined" && navigator.standalone) {
            isStandalone = true;
        }
        if (!isStandalone) return 0;
        var hasTouch = false;
        if (typeof navigator !== "undefined" && navigator.maxTouchPoints && navigator.maxTouchPoints > 0) {
            hasTouch = true;
        }
        if (!hasTouch && window.matchMedia) {
            hasTouch = window.matchMedia("(pointer: coarse)").matches;
        }
        return hasTouch ? 1 : 0;
    } catch (e) {}
    return 0;
}
function js_get_abyss_leaderboard_status() {
    if (!window.MCPEBridge || !window.MCPEBridge.abyssLeaderboard) return 0;
    var status = window.MCPEBridge.abyssLeaderboard.status || "idle";
    if (status === "loading") return 1;
    if (status === "ready") return 2;
    if (status === "error") return 3;
    return 0;
}
function js_get_abyss_leaderboard_error(buf, maxLen) {
    var value = "";
    if (window.MCPEBridge && window.MCPEBridge.abyssLeaderboard) {
        value = window.MCPEBridge.abyssLeaderboard.error || "";
    }
    stringToUTF8(value, buf, maxLen);
}
function js_get_abyss_leaderboard_warning(buf, maxLen) {
    var value = "";
    if (window.MCPEBridge && window.MCPEBridge.abyssLeaderboard) {
        value = window.MCPEBridge.abyssLeaderboard.warning || "";
    }
    stringToUTF8(value, buf, maxLen);
}
function js_get_abyss_leaderboard_count() {
    if (
        !window.MCPEBridge ||
        !window.MCPEBridge.abyssLeaderboard ||
        !Array.isArray(window.MCPEBridge.abyssLeaderboard.entries)
    ) {
        return 0;
    }
    return window.MCPEBridge.abyssLeaderboard.entries.length | 0;
}
function js_get_abyss_leaderboard_entry(index, rankPtr, lastPtr, highPtr, nameBuf, maxLen) {
    if (
        !window.MCPEBridge ||
        !window.MCPEBridge.abyssLeaderboard ||
        !Array.isArray(window.MCPEBridge.abyssLeaderboard.entries)
    ) {
        return 0;
    }
    var entry = window.MCPEBridge.abyssLeaderboard.entries[index | 0];
    if (!entry) return 0;
    if (rankPtr) Module.HEAP32[rankPtr >> 2] = entry.rank | 0;
    if (lastPtr) Module.HEAP32[lastPtr >> 2] = entry.lastScore | 0;
    if (highPtr) Module.HEAP32[highPtr >> 2] = entry.highScore | 0;
    stringToUTF8(String(entry.username || "Guest"), nameBuf, maxLen);
    return 1;
}
function js_get_abyss_leaderboard_player(rankPtr, lastPtr, highPtr, nameBuf, maxLen) {
    if (!window.MCPEBridge || !window.MCPEBridge.abyssLeaderboard || !window.MCPEBridge.abyssLeaderboard.player) {
        return 0;
    }
    var entry = window.MCPEBridge.abyssLeaderboard.player;
    if (rankPtr) Module.HEAP32[rankPtr >> 2] = entry.rank | 0;
    if (lastPtr) Module.HEAP32[lastPtr >> 2] = entry.lastScore | 0;
    if (highPtr) Module.HEAP32[highPtr >> 2] = entry.highScore | 0;
    stringToUTF8(String(entry.username || "Guest"), nameBuf, maxLen);
    return 1;
}
function js_retry_abyss_leaderboard() {
    if (window.MCPEBridge && typeof window.MCPEBridge.retryAbyssLeaderboard === "function") {
        window.MCPEBridge.retryAbyssLeaderboard();
    }
}
function js_ensure_abyss_leaderboard() {
    if (window.MCPEBridge && typeof window.MCPEBridge.ensureAbyssLeaderboard === "function") {
        window.MCPEBridge.ensureAbyssLeaderboard(false);
    }
}
function js_begin_web_photo_capture(scale) {
    var canvas = Module["canvas"] || document.getElementById("canvas");
    if (!canvas) return 0;
    if (typeof window._mcpeRestorePhotoCaptureCanvas === "function") {
        window._mcpeRestorePhotoCaptureCanvas();
        window._mcpeRestorePhotoCaptureCanvas = null;
    }
    if (window._mcpePhotoCaptureEncodeTimer) {
        clearTimeout(window._mcpePhotoCaptureEncodeTimer);
        window._mcpePhotoCaptureEncodeTimer = 0;
    }
    if (window._mcpePhotoCaptureRestoreTimer) {
        clearTimeout(window._mcpePhotoCaptureRestoreTimer);
        window._mcpePhotoCaptureRestoreTimer = 0;
    }
    window._mcpePhotoCaptureToken = ((window._mcpePhotoCaptureToken | 0) + 1) | 0;
    window._mcpePhotoCaptureEncodeState = 0;
    var gl = typeof GLctx !== "undefined" && GLctx ? GLctx : Module.ctx || null;
    var requestedScale = Math.max(1, Number(scale) || 1);
    var baseWidth = Math.max(1, canvas.width | 0);
    var baseHeight = Math.max(1, canvas.height | 0);
    var basePixels = baseWidth * baseHeight;
    var gpuMaxDimension = 8192;
    try {
        if (gl && gl.getParameter) {
            var maxRenderbuffer = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || gpuMaxDimension;
            var maxViewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
            var maxViewportDimension =
                maxViewport && maxViewport.length >= 2 ? Math.min(maxViewport[0], maxViewport[1]) : gpuMaxDimension;
            gpuMaxDimension = Math.min(gpuMaxDimension, maxRenderbuffer, maxViewportDimension);
        }
    } catch (ignored) {}
    var maxDimension = Math.max(Math.max(baseWidth, baseHeight), Math.min(6144, gpuMaxDimension | 0));
    var maxPixels = 24e6;
    var deviceMemory = Number(navigator.deviceMemory || 0);
    if (deviceMemory > 0 && deviceMemory <= 2) maxPixels = 12e6;
    else if (deviceMemory > 0 && deviceMemory <= 4) maxPixels = 18e6;
    var userAgent = String(navigator.userAgent || "");
    var platform = String(navigator.platform || "");
    var isAppleTouch =
        /iPad|iPhone|iPod/.test(userAgent) || (platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1);
    if (isAppleTouch) {
        maxDimension = Math.max(Math.max(baseWidth, baseHeight), Math.min(maxDimension, 4096));
        maxPixels = Math.min(maxPixels, 8e6);
    }
    maxPixels = Math.max(basePixels, maxPixels);
    var qualityScale = requestedScale;
    qualityScale = Math.min(qualityScale, maxDimension / Math.max(baseWidth, baseHeight));
    qualityScale = Math.min(qualityScale, Math.sqrt(maxPixels / Math.max(1, basePixels)));
    if (!isFinite(qualityScale) || qualityScale < 1) qualityScale = 1;
    var targetWidth = Math.max(1, Math.min(maxDimension, Math.floor(baseWidth * qualityScale)));
    var targetHeight = Math.max(1, Math.min(maxDimension, Math.floor(baseHeight * qualityScale)));
    if (targetWidth * targetHeight > maxPixels) {
        var pixelScale = Math.sqrt(maxPixels / (targetWidth * targetHeight));
        targetWidth = Math.max(1, Math.floor(targetWidth * pixelScale));
        targetHeight = Math.max(1, Math.floor(targetHeight * pixelScale));
    }
    window._mcpePhotoCapturePrevWidth = canvas.width | 0;
    window._mcpePhotoCapturePrevHeight = canvas.height | 0;
    window._mcpePhotoCaptureWidth = targetWidth | 0;
    window._mcpePhotoCaptureHeight = targetHeight | 0;
    window._mcpePhotoCaptureScale = qualityScale;
    var token = window._mcpePhotoCaptureToken | 0;
    var restoreCanvas = function () {
        if ((window._mcpePhotoCaptureToken | 0) !== token) return;
        var activeCanvas = Module["canvas"] || document.getElementById("canvas");
        var prevWidth = window._mcpePhotoCapturePrevWidth | 0;
        var prevHeight = window._mcpePhotoCapturePrevHeight | 0;
        var activeGl = typeof GLctx !== "undefined" && GLctx ? GLctx : Module.ctx || null;
        window._mcpePhotoCaptureWidth = 0;
        window._mcpePhotoCaptureHeight = 0;
        window._mcpePhotoCapturePrevWidth = 0;
        window._mcpePhotoCapturePrevHeight = 0;
        window._mcpePhotoCaptureScale = 0;
        window._mcpePhotoCaptureRestoreTimer = 0;
        if (activeCanvas && prevWidth > 0 && prevHeight > 0) {
            try {
                if (activeCanvas.width !== prevWidth) activeCanvas.width = prevWidth;
                if (activeCanvas.height !== prevHeight) activeCanvas.height = prevHeight;
                if (activeGl && activeGl.viewport) activeGl.viewport(0, 0, prevWidth, prevHeight);
                if (Module._onNativeResize) Module._onNativeResize(prevWidth, prevHeight);
            } catch (error) {
                console.error("[Photo Mode] Canvas restoration failed:", error);
            }
        }
        if (typeof window.__mcpeFlushDeferredCanvasResize === "function") {
            setTimeout(function () {
                window.__mcpeFlushDeferredCanvasResize();
            }, 0);
        }
    };
    window._mcpeRestorePhotoCaptureCanvas = restoreCanvas;
    try {
        if (canvas.width !== (targetWidth | 0)) canvas.width = targetWidth | 0;
        if (canvas.height !== (targetHeight | 0)) canvas.height = targetHeight | 0;
        if (gl && gl.viewport) gl.viewport(0, 0, targetWidth | 0, targetHeight | 0);
        if (Module._onNativeResize) Module._onNativeResize(targetWidth | 0, targetHeight | 0);
    } catch (error) {
        console.error("[Photo Mode] High-resolution canvas allocation failed:", error);
        window._mcpePhotoCaptureEncodeState = -1;
        restoreCanvas();
        return 0;
    }
    return ((targetWidth & 65535) << 16) | (targetHeight & 65535);
}
function js_save_web_photo_capture(filename) {
    var canvas = Module["canvas"] || document.getElementById("canvas");
    var token = window._mcpePhotoCaptureToken | 0;
    var restoreCanvas = window._mcpeRestorePhotoCaptureCanvas;
    if (
        !canvas ||
        typeof canvas.toBlob !== "function" ||
        !window._mcpePhotoCaptureWidth ||
        !window._mcpePhotoCaptureHeight ||
        typeof restoreCanvas !== "function"
    ) {
        window._mcpePhotoCaptureEncodeState = -1;
        return 0;
    }
    var name = UTF8ToString(filename);
    window._mcpePhotoCaptureEncodeState = 1;
    try {
        canvas.toBlob(function (blob) {
            if ((window._mcpePhotoCaptureToken | 0) !== token || window._mcpePhotoCaptureEncodeState !== 1) return;
            if (window._mcpePhotoCaptureEncodeTimer) {
                clearTimeout(window._mcpePhotoCaptureEncodeTimer);
                window._mcpePhotoCaptureEncodeTimer = 0;
            }
            if (!blob) {
                window._mcpePhotoCaptureEncodeState = -1;
                return;
            }
            var url = "";
            var anchor = null;
            try {
                url = URL.createObjectURL(blob);
                anchor = document.createElement("a");
                anchor.style.display = "none";
                anchor.href = url;
                anchor.download = name || "minecraft_photo.png";
                (document.body || document.documentElement).appendChild(anchor);
                anchor.click();
                window._mcpePhotoCaptureEncodeState = 2;
            } catch (error) {
                console.error("[Photo Mode] PNG download failed:", error);
                window._mcpePhotoCaptureEncodeState = -1;
                if (url) {
                    try {
                        URL.revokeObjectURL(url);
                    } catch (ignored) {}
                }
                url = "";
            } finally {
                if (anchor && anchor.parentNode) anchor.parentNode.removeChild(anchor);
            }
            if (url) {
                setTimeout(function () {
                    try {
                        URL.revokeObjectURL(url);
                    } catch (ignored) {}
                }, 3e4);
            }
        }, "image/png");
    } catch (error) {
        console.error("[Photo Mode] PNG encoding failed:", error);
        window._mcpePhotoCaptureEncodeState = -1;
        restoreCanvas();
        return 0;
    }
    window._mcpePhotoCaptureRestoreTimer = setTimeout(restoreCanvas, 0);
    window._mcpePhotoCaptureEncodeTimer = setTimeout(function () {
        if ((window._mcpePhotoCaptureToken | 0) !== token || window._mcpePhotoCaptureEncodeState !== 1) return;
        window._mcpePhotoCaptureEncodeState = -1;
        restoreCanvas();
    }, 3e4);
    return 1;
}
function js_get_web_photo_capture_state() {
    return window._mcpePhotoCaptureEncodeState | 0;
}
function js_end_web_photo_capture() {
    var canvas = Module["canvas"] || document.getElementById("canvas");
    if (window._mcpePhotoCaptureEncodeTimer) {
        clearTimeout(window._mcpePhotoCaptureEncodeTimer);
        window._mcpePhotoCaptureEncodeTimer = 0;
    }
    if (window._mcpePhotoCaptureRestoreTimer) {
        clearTimeout(window._mcpePhotoCaptureRestoreTimer);
        window._mcpePhotoCaptureRestoreTimer = 0;
    }
    if (typeof window._mcpeRestorePhotoCaptureCanvas === "function") {
        window._mcpeRestorePhotoCaptureCanvas();
    } else {
        var prevWidth = window._mcpePhotoCapturePrevWidth | 0;
        var prevHeight = window._mcpePhotoCapturePrevHeight | 0;
        var gl = typeof GLctx !== "undefined" && GLctx ? GLctx : Module.ctx || null;
        window._mcpePhotoCaptureWidth = 0;
        window._mcpePhotoCaptureHeight = 0;
        window._mcpePhotoCapturePrevWidth = 0;
        window._mcpePhotoCapturePrevHeight = 0;
        window._mcpePhotoCaptureScale = 0;
        if (canvas && prevWidth > 0 && prevHeight > 0) {
            if (canvas.width !== prevWidth) canvas.width = prevWidth;
            if (canvas.height !== prevHeight) canvas.height = prevHeight;
            if (gl && gl.viewport) gl.viewport(0, 0, prevWidth, prevHeight);
            if (Module._onNativeResize) Module._onNativeResize(prevWidth, prevHeight);
        }
        if (typeof window.__mcpeFlushDeferredCanvasResize === "function") {
            setTimeout(function () {
                window.__mcpeFlushDeferredCanvasResize();
            }, 0);
        }
    }
    window._mcpePhotoCaptureToken = ((window._mcpePhotoCaptureToken | 0) + 1) | 0;
    window._mcpePhotoCaptureEncodeState = 0;
    window._mcpeRestorePhotoCaptureCanvas = null;
}
function js_set_sign_keyboard_mode() {
    if (window.MCPEBridge && MCPEBridge.keyboard && typeof MCPEBridge.keyboard.setMode === "function") {
        MCPEBridge.keyboard.setMode("sign");
    }
}
function js_set_default_keyboard_mode() {
    if (window.MCPEBridge && MCPEBridge.keyboard && typeof MCPEBridge.keyboard.setMode === "function") {
        MCPEBridge.keyboard.setMode("default");
    }
}
function js_submit_abyss_score(score, username, mcpeUuid) {
    var s = score;
    var un = username ? UTF8ToString(username) : "";
    var uuid = mcpeUuid ? UTF8ToString(mcpeUuid) : "";
    if (!uuid && window.MCPEBridge && typeof window.MCPEBridge.getClientUUID === "function") {
        uuid = window.MCPEBridge.getClientUUID();
    }
    if (window.MCPEBridge && typeof window.MCPEBridge.submitAbyssScore === "function") {
        window.MCPEBridge.submitAbyssScore(s, un, uuid);
    }
}
function js_get_client_uuid(buf, maxLen) {
    var uuid = "";
    if (window.MCPEBridge && MCPEBridge.getClientUUID) {
        uuid = MCPEBridge.getClientUUID();
    }
    stringToUTF8(uuid || "", buf, maxLen);
}
function bootstrap_webgl() {
    if (typeof Browser !== "undefined" && Browser.createContext) {
        console.log("[Web-Port] Bootstrapping WebGL via Browser.createContext...");
        var canvas = Module["canvas"] || document.getElementById("canvas");
        Browser.createContext(canvas, true, true, {
            alpha: false,
            depth: true,
            antialias: false,
            preserveDrawingBuffer: false,
            majorVersion: 1,
        });
    } else {
        console.error("[Web-Port] Browser.createContext not available!");
    }
}
function js_sync_game_pointer_lock(shouldLock, keyboardMouseMode) {
    if (window.MCPEBridge && MCPEBridge.inputManager && MCPEBridge.inputManager.syncGamePointerLock) {
        MCPEBridge.inputManager.syncGamePointerLock(!!shouldLock, !!keyboardMouseMode);
    }
}
function js_report_startup_ready() {
    if (typeof window.__mcpeOnFirstFrame === "function") {
        window.__mcpeOnFirstFrame();
    }
}
function js_register_mouse_button_handlers() {
    var canvas = Module["canvas"];
    if (!canvas) canvas = document.getElementById("canvas");
    function mapButton(btn) {
        if (btn === 0) return 1;
        if (btn === 2) return 2;
        return 0;
    }
    var lastPointerButtonEvent = { action: 0, button: 0, time: 0 };
    var forwardedButtons = {};
    function isMouseLikePointer(e) {
        return !e.pointerType || e.pointerType === "mouse";
    }
    function canvasPointFromEvent(e) {
        var rect = canvas.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) return null;
        var dpr =
            window.MCPEBridge && typeof window.MCPEBridge.getEffectiveDevicePixelRatio === "function"
                ? window.MCPEBridge.getEffectiveDevicePixelRatio()
                : Math.min(window.devicePixelRatio || 1, 2);
        var sx = canvas.width > 0 ? canvas.width / rect.width : dpr;
        var sy = canvas.height > 0 ? canvas.height / rect.height : dpr;
        return { x: ((e.clientX - rect.left) * sx) | 0, y: ((e.clientY - rect.top) * sy) | 0 };
    }
    function shouldForwardButtonEvent(e, action, btn) {
        var lockEl = document.pointerLockElement || document.webkitPointerLockElement;
        var locked = lockEl && lockEl === canvas;
        var onCanvas = e.target === canvas || (canvas && canvas.contains && canvas.contains(e.target));
        return locked || onCanvas || (action === 2 && forwardedButtons[btn] === true);
    }
    function forwardButtonEvent(action, e, preventDefault, stopPropagation) {
        var btn = mapButton(e.button);
        if (!btn || !shouldForwardButtonEvent(e, action, btn)) return false;
        var pt = canvasPointFromEvent(e);
        if (!pt) return false;
        Module._onNativeMouse(btn, action, pt.x, pt.y);
        if (action === 1) {
            forwardedButtons[btn] = true;
            if (e.pointerId != null && canvas.setPointerCapture) {
                try {
                    canvas.setPointerCapture(e.pointerId);
                } catch (ignored) {}
            }
        } else {
            delete forwardedButtons[btn];
            if (e.pointerId != null && canvas.releasePointerCapture) {
                try {
                    canvas.releasePointerCapture(e.pointerId);
                } catch (ignored) {}
            }
        }
        if (preventDefault) {
            e.preventDefault();
        }
        if (stopPropagation) {
            e.stopPropagation();
        }
        return true;
    }
    function pointerButtonHandler(action, e) {
        if (!isMouseLikePointer(e)) return;
        if (forwardButtonEvent(action, e, e.button === 2, false)) {
            lastPointerButtonEvent.action = action;
            lastPointerButtonEvent.button = e.button;
            lastPointerButtonEvent.time = Date.now();
        }
    }
    function mouseButtonHandler(action, e) {
        var now = Date.now();
        if (
            lastPointerButtonEvent.action === action &&
            lastPointerButtonEvent.button === e.button &&
            now - lastPointerButtonEvent.time < 250
        ) {
            if (e.button === 2) e.preventDefault();
            return;
        }
        forwardButtonEvent(action, e, true, false);
    }
    var opts = { passive: false, capture: true };
    document.addEventListener(
        "pointerdown",
        function (e) {
            pointerButtonHandler(1, e);
        },
        opts
    );
    document.addEventListener(
        "pointerup",
        function (e) {
            pointerButtonHandler(2, e);
        },
        opts
    );
    document.addEventListener(
        "pointercancel",
        function (e) {
            if (mapButton(e.button)) {
                pointerButtonHandler(2, e);
                return;
            }
            Object.keys(forwardedButtons).forEach(function (btn) {
                var synthetic = {
                    button: Number(btn) === 1 ? 0 : 2,
                    pointerId: e.pointerId,
                    pointerType: e.pointerType,
                    target: e.target,
                    clientX: e.clientX,
                    clientY: e.clientY,
                    preventDefault: function () {
                        e.preventDefault();
                    },
                    stopPropagation: function () {
                        e.stopPropagation();
                    },
                };
                pointerButtonHandler(2, synthetic);
            });
        },
        opts
    );
    document.addEventListener(
        "mousedown",
        function (e) {
            mouseButtonHandler(1, e);
        },
        opts
    );
    document.addEventListener(
        "mouseup",
        function (e) {
            mouseButtonHandler(2, e);
        },
        opts
    );
    document.addEventListener(
        "contextmenu",
        function (e) {
            var locked = (document.pointerLockElement || document.webkitPointerLockElement) === canvas;
            var onCanvas = e.target === canvas || (canvas && canvas.contains(e.target));
            var keyboardMouseMode = !!(
                window.MCPEBridge &&
                MCPEBridge.inputManager &&
                MCPEBridge.inputManager._keyboardMouseMode
            );
            if (locked || onCanvas || keyboardMouseMode) {
                e.preventDefault();
                e.stopPropagation();
            }
        },
        opts
    );
    console.log("[Web-Port] JS mouse button handlers (pointer events) registered on document");
}
function js_register_touch_handlers() {
    var canvas = Module["canvas"];
    if (!canvas) canvas = document.getElementById("canvas");
    var primaryTouchId = -1;
    var musicPickerTouchStarts = {};
    var musicPickerTapSlop = 12;
    var activeTouchSlots = {};
    function getTouchSlot(id) {
        if (activeTouchSlots.hasOwnProperty(id)) return activeTouchSlots[id];
        var used = Object.values(activeTouchSlots);
        for (var i = 0; i < 12; i++) {
            if (used.indexOf(i) === -1) {
                activeTouchSlots[id] = i;
                return i;
            }
        }
        return id % 12;
    }
    function touchHandler(action, e) {
        e.preventDefault();
        e.stopPropagation();
        var rect = canvas.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        var dpr =
            window.MCPEBridge && typeof window.MCPEBridge.getEffectiveDevicePixelRatio === "function"
                ? window.MCPEBridge.getEffectiveDevicePixelRatio()
                : Math.min(window.devicePixelRatio || 1, 2);
        var sx = canvas.width > 0 ? canvas.width / rect.width : dpr;
        var sy = canvas.height > 0 ? canvas.height / rect.height : dpr;
        if (action === 1) {
            for (var startIndex = 0; startIndex < e.changedTouches.length; startIndex++) {
                var startTouch = e.changedTouches[startIndex];
                musicPickerTouchStarts[startTouch.identifier] = {
                    x: startTouch.clientX,
                    y: startTouch.clientY,
                    moved: false,
                };
            }
        } else if (action === 0) {
            for (var moveIndex = 0; moveIndex < e.changedTouches.length; moveIndex++) {
                var moveTouch = e.changedTouches[moveIndex];
                var pickerStart = musicPickerTouchStarts[moveTouch.identifier];
                if (!pickerStart) continue;
                if (
                    Math.abs(moveTouch.clientX - pickerStart.x) > musicPickerTapSlop ||
                    Math.abs(moveTouch.clientY - pickerStart.y) > musicPickerTapSlop
                ) {
                    pickerStart.moved = true;
                }
            }
        }
        if (action === 1 && e.changedTouches.length > 0 && window.Module && Module._mcpe_tryOpenKeyboardAt) {
            var t0 = e.changedTouches[0];
            var x0 = ((t0.clientX - rect.left) * sx) | 0;
            var y0 = ((t0.clientY - rect.top) * sy) | 0;
            Module._mcpe_tryOpenKeyboardAt(x0, y0);
        } else if (
            action === 1 &&
            window.MCPEBridge &&
            MCPEBridge.keyboard &&
            MCPEBridge.keyboard.visible &&
            MCPEBridge.keyboard.element
        ) {
            MCPEBridge.keyboard.element.focus();
        }
        if (action === 1 && primaryTouchId === -1 && e.changedTouches.length > 0) {
            primaryTouchId = e.changedTouches[0].identifier;
        }
        if (action === 2 && window.Module && Module._mcpe_tryOpenMusicPickerAt) {
            for (var pickerIndex = 0; pickerIndex < e.changedTouches.length; pickerIndex++) {
                var pickerTouch = e.changedTouches[pickerIndex];
                var tapStart = musicPickerTouchStarts[pickerTouch.identifier];
                if (!tapStart || tapStart.moved || pickerTouch.identifier !== primaryTouchId) continue;
                var pickerX = ((pickerTouch.clientX - rect.left) * sx) | 0;
                var pickerY = ((pickerTouch.clientY - rect.top) * sy) | 0;
                Module._mcpe_tryOpenMusicPickerAt(pickerX, pickerY);
            }
        }
        if (action === 0) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                var t = e.changedTouches[i];
                var x = ((t.clientX - rect.left) * sx) | 0;
                var y = ((t.clientY - rect.top) * sy) | 0;
                var isPrimary = t.identifier === primaryTouchId ? 1 : 0;
                Module._onNativeTouch(0, x, y, getTouchSlot(t.identifier), isPrimary);
            }
            return;
        }
        for (var i = 0; i < e.changedTouches.length; i++) {
            var t = e.changedTouches[i];
            var x = ((t.clientX - rect.left) * sx) | 0;
            var y = ((t.clientY - rect.top) * sy) | 0;
            var isPrimary = t.identifier === primaryTouchId ? 1 : 0;
            var slotId = getTouchSlot(t.identifier);
            Module._onNativeTouch(action, x, y, slotId, isPrimary);
            if (action === 2 || action === 3) {
                delete activeTouchSlots[t.identifier];
                delete musicPickerTouchStarts[t.identifier];
                if (isPrimary) {
                    primaryTouchId = -1;
                }
            }
        }
        if (
            (action === 2 || action === 3) &&
            window.MCPEBridge &&
            MCPEBridge.keyboard &&
            MCPEBridge.keyboard.visible &&
            MCPEBridge.keyboard.element &&
            document.activeElement !== MCPEBridge.keyboard.element
        ) {
            MCPEBridge.keyboard.element.focus();
        }
    }
    var opts = { passive: false, capture: true };
    canvas.addEventListener(
        "touchstart",
        function (e) {
            touchHandler(1, e);
        },
        opts
    );
    canvas.addEventListener(
        "touchmove",
        function (e) {
            touchHandler(0, e);
        },
        opts
    );
    canvas.addEventListener(
        "touchend",
        function (e) {
            touchHandler(2, e);
        },
        opts
    );
    canvas.addEventListener(
        "touchcancel",
        function (e) {
            touchHandler(3, e);
        },
        opts
    );
    console.log("[Web-Port] JS touch handlers registered on canvas");
}
function js_send_packet(addr, targetPort, sourcePort, data, length) {
    if (window.MCPEBridge && window.MCPEBridge.network) {
        const address = UTF8ToString(addr);
        if (length > 0 && length < 1e6) {
            const buffer = HEAPU8.subarray(data, data + length);
            window.MCPEBridge.network.sendPacket(address, targetPort, sourcePort, buffer);
        }
    }
}
function js_notify_server_state(isHosting) {
    if (window.MCPEBridge && window.MCPEBridge.network) {
        window.MCPEBridge.network.notifyServerState(isHosting);
    }
}
function js_world_archive_bootstrap() {
    if (window.__mcpeWorldArchive) {
        return;
    }
    window.__mcpeWorldArchive = (function () {
        var textEncoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
        var textDecoder = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8") : null;
        var crcTable = null;
        function toUint8Array(data) {
            if (!data) {
                return new Uint8Array(0);
            }
            if (data instanceof Uint8Array) {
                return data;
            }
            if (data.buffer instanceof ArrayBuffer) {
                return new Uint8Array(data.buffer, data.byteOffset || 0, data.byteLength || data.length || 0);
            }
            return new Uint8Array(data);
        }
        function encodeUtf8(text) {
            if (textEncoder) {
                return textEncoder.encode(text);
            }
            var out = new Uint8Array(text.length);
            for (var i = 0; i < text.length; ++i) {
                out[i] = text.charCodeAt(i) & 255;
            }
            return out;
        }
        function decodeUtf8(bytes) {
            bytes = toUint8Array(bytes);
            if (textDecoder) {
                return textDecoder.decode(bytes);
            }
            var out = "";
            for (var i = 0; i < bytes.length; ++i) {
                out += String.fromCharCode(bytes[i]);
            }
            return out;
        }
        function ensureCrcTable() {
            if (crcTable) {
                return crcTable;
            }
            crcTable = new Uint32Array(256);
            for (var n = 0; n < 256; ++n) {
                var c = n;
                for (var k = 0; k < 8; ++k) {
                    c = c & 1 ? 3988292384 ^ (c >>> 1) : c >>> 1;
                }
                crcTable[n] = c >>> 0;
            }
            return crcTable;
        }
        function crc32(bytes) {
            bytes = toUint8Array(bytes);
            var table = ensureCrcTable();
            var crc = 4294967295;
            for (var i = 0; i < bytes.length; ++i) {
                crc = table[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
            }
            return (crc ^ 4294967295) >>> 0;
        }
        function readU16(buffer, offset) {
            return buffer[offset] | (buffer[offset + 1] << 8);
        }
        function readU32(buffer, offset) {
            return (
                (buffer[offset] |
                    (buffer[offset + 1] << 8) |
                    (buffer[offset + 2] << 16) |
                    (buffer[offset + 3] << 24)) >>>
                0
            );
        }
        function writeU16(buffer, offset, value) {
            buffer[offset] = value & 255;
            buffer[offset + 1] = (value >>> 8) & 255;
        }
        function writeU32(buffer, offset, value) {
            buffer[offset] = value & 255;
            buffer[offset + 1] = (value >>> 8) & 255;
            buffer[offset + 2] = (value >>> 16) & 255;
            buffer[offset + 3] = (value >>> 24) & 255;
        }
        function normalizeArchivePath(rawName) {
            if (!rawName) {
                return "";
            }
            var name = String(rawName).split(String.fromCharCode(92)).join("/");
            while (name.indexOf("./") === 0) {
                name = name.substring(2);
            }
            while (name.length && name.charAt(0) === "/") {
                name = name.substring(1);
            }
            while (name.indexOf("//") !== -1) {
                name = name.replace("//", "/");
            }
            if (!name) {
                return "";
            }
            var parts = name.split("/");
            var safeParts = [];
            for (var i = 0; i < parts.length; ++i) {
                var part = parts[i];
                if (!part || part === "." || part === "..") {
                    return "";
                }
                for (var j = 0; j < part.length; ++j) {
                    var ch = part.charCodeAt(j);
                    if (
                        ch < 32 ||
                        ch === 127 ||
                        ch === 34 ||
                        ch === 42 ||
                        ch === 58 ||
                        ch === 60 ||
                        ch === 62 ||
                        ch === 63 ||
                        ch === 92 ||
                        ch === 124
                    ) {
                        return "";
                    }
                }
                safeParts.push(part);
            }
            return safeParts.join("/");
        }
        function hasClassicWorldFiles(entries) {
            var hasLevelData = false;
            var hasChunksDat = false;
            for (var i = 0; i < entries.length; ++i) {
                if (entries[i].name === "level.dat" || entries[i].name === "level.dat_old") {
                    hasLevelData = true;
                }
                if (entries[i].name === "chunks.dat") {
                    hasChunksDat = true;
                }
            }
            return hasLevelData && hasChunksDat;
        }
        function stripCommonRoot(entries) {
            if (!entries || !entries.length) {
                return entries;
            }
            var prefix = null;
            for (var i = 0; i < entries.length; ++i) {
                var name = entries[i].name;
                var slash = name.indexOf("/");
                if (slash <= 0) {
                    return entries;
                }
                var firstPart = name.substring(0, slash);
                if (prefix === null) {
                    prefix = firstPart;
                } else if (prefix !== firstPart) {
                    return entries;
                }
            }
            if (!prefix) {
                return entries;
            }
            var stripped = [];
            for (var j = 0; j < entries.length; ++j) {
                var strippedName = entries[j].name.substring(prefix.length + 1);
                if (!strippedName) {
                    return entries;
                }
                stripped.push({ name: strippedName, data: entries[j].data });
            }
            return hasClassicWorldFiles(stripped) ? stripped : entries;
        }
        function buildImportPlan(entries, limits) {
            var normalizedEntries = [];
            for (var i = 0; i < entries.length; ++i) {
                var name = normalizeArchivePath(entries[i].name);
                if (!name || name === ".DS_Store" || name.indexOf("__MACOSX/") === 0) {
                    continue;
                }
                var data = toUint8Array(entries[i].data);
                if (data.length > limits.maxEntryBytes) {
                    throw new Error("Archive entry exceeds maximum file size.");
                }
                normalizedEntries.push({ name, data });
            }
            normalizedEntries = stripCommonRoot(normalizedEntries);
            var fileCount = 0;
            var totalPayload = 0;
            var hasLevelData = false;
            var hasChunksDat = false;
            var hasDbFolder = false;
            var out = [];
            for (var j = 0; j < normalizedEntries.length; ++j) {
                var entry = normalizedEntries[j];
                fileCount++;
                totalPayload += entry.data.length;
                if (fileCount > limits.maxFiles || totalPayload > limits.maxImportBytes) {
                    throw new Error("Archive exceeds import limits.");
                }
                if (entry.name === "level.dat" || entry.name === "level.dat_old") {
                    hasLevelData = true;
                }
                if (entry.name === "chunks.dat") {
                    hasChunksDat = true;
                }
                if (entry.name.indexOf("db/") === 0) {
                    hasDbFolder = true;
                }
                out.push(entry);
            }
            if (!hasLevelData) {
                throw new Error("Archive does not contain level.dat.");
            }
            if (!hasChunksDat) {
                if (hasDbFolder) {
                    throw new Error("Modern Bedrock LevelDB worlds are not supported by this web build yet.");
                }
                throw new Error("Archive does not contain chunks.dat.");
            }
            return out;
        }
        function parseLegacyArchive(buffer, limits) {
            if (buffer.length < 5 || buffer.length > limits.maxImportBytes) {
                return null;
            }
            if (buffer[0] !== 77 || buffer[1] !== 67 || buffer[2] !== 80 || buffer[3] !== 87 || buffer[4] !== 1) {
                return null;
            }
            var entries = [];
            var fileCount = 0;
            var totalPayload = 0;
            var pos = 5;
            while (pos < buffer.length) {
                if (pos + 2 > buffer.length) {
                    throw new Error("Legacy archive is truncated.");
                }
                var nameLen = readU16(buffer, pos);
                pos += 2;
                if (nameLen <= 0 || nameLen > limits.maxNameBytes || pos + nameLen + 4 > buffer.length) {
                    throw new Error("Legacy archive entry name is invalid.");
                }
                var name = decodeUtf8(buffer.subarray(pos, pos + nameLen));
                pos += nameLen;
                var dataLen = readU32(buffer, pos);
                pos += 4;
                if (dataLen > limits.maxEntryBytes || pos + dataLen > buffer.length) {
                    throw new Error("Legacy archive entry data is invalid.");
                }
                fileCount++;
                totalPayload += dataLen;
                if (fileCount > limits.maxFiles || totalPayload > limits.maxImportBytes) {
                    throw new Error("Legacy archive exceeds import limits.");
                }
                entries.push({ name, data: buffer.subarray(pos, pos + dataLen) });
                pos += dataLen;
            }
            return entries;
        }
        async function inflateRaw(data) {
            if (typeof DecompressionStream !== "function") {
                throw new Error("Compressed zip import requires browser DecompressionStream support.");
            }
            var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
            var arrayBuffer = await new Response(stream).arrayBuffer();
            return new Uint8Array(arrayBuffer);
        }
        async function parseZipArchive(buffer, limits) {
            if (buffer.length < 22 || buffer.length > limits.maxImportBytes) {
                return null;
            }
            var eocdOffset = -1;
            var searchStart = Math.max(0, buffer.length - (65535 + 22));
            for (var i = buffer.length - 22; i >= searchStart; --i) {
                if (readU32(buffer, i) === 101010256) {
                    eocdOffset = i;
                    break;
                }
            }
            if (eocdOffset < 0) {
                return null;
            }
            var totalEntries = readU16(buffer, eocdOffset + 10);
            var centralDirectorySize = readU32(buffer, eocdOffset + 12);
            var centralDirectoryOffset = readU32(buffer, eocdOffset + 16);
            if (
                totalEntries === 65535 ||
                centralDirectorySize === 4294967295 ||
                centralDirectoryOffset === 4294967295
            ) {
                throw new Error("Zip64 archives are not supported.");
            }
            if (centralDirectoryOffset + centralDirectorySize > buffer.length) {
                throw new Error("Zip central directory is truncated.");
            }
            var entries = [];
            var centralPos = centralDirectoryOffset;
            for (var entryIndex = 0; entryIndex < totalEntries; ++entryIndex) {
                if (centralPos + 46 > buffer.length || readU32(buffer, centralPos) !== 33639248) {
                    throw new Error("Zip central directory entry is invalid.");
                }
                var flags = readU16(buffer, centralPos + 8);
                var compression = readU16(buffer, centralPos + 10);
                var crc = readU32(buffer, centralPos + 16);
                var compressedSize = readU32(buffer, centralPos + 20);
                var uncompressedSize = readU32(buffer, centralPos + 24);
                var fileNameLength = readU16(buffer, centralPos + 28);
                var extraLength = readU16(buffer, centralPos + 30);
                var commentLength = readU16(buffer, centralPos + 32);
                var localHeaderOffset = readU32(buffer, centralPos + 42);
                var fileNameStart = centralPos + 46;
                var fileNameEnd = fileNameStart + fileNameLength;
                if (fileNameEnd > buffer.length) {
                    throw new Error("Zip file name is truncated.");
                }
                var rawName = decodeUtf8(buffer.subarray(fileNameStart, fileNameEnd));
                centralPos = fileNameEnd + extraLength + commentLength;
                if (!rawName || rawName.charAt(rawName.length - 1) === "/") {
                    continue;
                }
                if (flags & 1) {
                    throw new Error("Encrypted zip entries are not supported.");
                }
                if (compression !== 0 && compression !== 8) {
                    throw new Error("Unsupported zip compression method.");
                }
                if (localHeaderOffset + 30 > buffer.length || readU32(buffer, localHeaderOffset) !== 67324752) {
                    throw new Error("Zip local file header is invalid.");
                }
                var localNameLength = readU16(buffer, localHeaderOffset + 26);
                var localExtraLength = readU16(buffer, localHeaderOffset + 28);
                var dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;
                if (dataOffset + compressedSize > buffer.length) {
                    throw new Error("Zip entry payload is truncated.");
                }
                var compressedData = buffer.subarray(dataOffset, dataOffset + compressedSize);
                var data = compression === 0 ? new Uint8Array(compressedData) : await inflateRaw(compressedData);
                if (uncompressedSize !== 4294967295 && data.length !== uncompressedSize) {
                    throw new Error("Zip entry size mismatch.");
                }
                if (crc32(data) !== crc) {
                    throw new Error("Zip entry CRC check failed.");
                }
                entries.push({ name: rawName, data });
            }
            return entries;
        }
        function collectWorldFiles(fs, worldPath) {
            var files = [];
            function walk(dirPath, relativePrefix) {
                var entries = [];
                try {
                    entries = fs.readdir(dirPath).slice().sort();
                } catch (e) {
                    return;
                }
                for (var i = 0; i < entries.length; ++i) {
                    var name = entries[i];
                    if (!name || name === "." || name === "..") {
                        continue;
                    }
                    var fullPath = dirPath + "/" + name;
                    var relativePath = relativePrefix ? relativePrefix + "/" + name : name;
                    var stat = null;
                    try {
                        stat = fs.stat(fullPath);
                    } catch (e) {
                        continue;
                    }
                    if (fs.isDir(stat.mode)) {
                        walk(fullPath, relativePath);
                        continue;
                    }
                    var normalizedPath = normalizeArchivePath(relativePath);
                    if (!normalizedPath || /[.]new$/i.test(normalizedPath) || /[.]tmp$/i.test(normalizedPath)) {
                        continue;
                    }
                    try {
                        files.push({ name: normalizedPath, data: toUint8Array(fs.readFile(fullPath)) });
                    } catch (e) {}
                }
            }
            walk(worldPath, "");
            return files;
        }
        function createZip(files) {
            var preparedFiles = [];
            var localBytes = 0;
            var centralBytes = 0;
            var now = new Date();
            var dosTime =
                (((now.getHours() & 31) << 11) |
                    ((now.getMinutes() & 63) << 5) |
                    (Math.floor(now.getSeconds() / 2) & 31)) &
                65535;
            var dosDate =
                ((((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) |
                    (((now.getMonth() + 1) & 15) << 5) |
                    (now.getDate() & 31)) &
                65535;
            for (var i = 0; i < files.length; ++i) {
                var name = normalizeArchivePath(files[i].name);
                if (!name) {
                    continue;
                }
                var data = toUint8Array(files[i].data);
                var nameBytes = encodeUtf8(name);
                var crc = crc32(data);
                var fileRecord = { nameBytes, data, crc, localOffset: localBytes, dosTime, dosDate };
                preparedFiles.push(fileRecord);
                localBytes += 30 + nameBytes.length + data.length;
                centralBytes += 46 + nameBytes.length;
            }
            if (!preparedFiles.length) {
                return new Uint8Array(0);
            }
            var output = new Uint8Array(localBytes + centralBytes + 22);
            var pos = 0;
            for (var j = 0; j < preparedFiles.length; ++j) {
                var localFile = preparedFiles[j];
                localFile.localOffset = pos;
                writeU32(output, pos, 67324752);
                writeU16(output, pos + 4, 20);
                writeU16(output, pos + 6, 2048);
                writeU16(output, pos + 8, 0);
                writeU16(output, pos + 10, localFile.dosTime);
                writeU16(output, pos + 12, localFile.dosDate);
                writeU32(output, pos + 14, localFile.crc);
                writeU32(output, pos + 18, localFile.data.length);
                writeU32(output, pos + 22, localFile.data.length);
                writeU16(output, pos + 26, localFile.nameBytes.length);
                writeU16(output, pos + 28, 0);
                output.set(localFile.nameBytes, pos + 30);
                output.set(localFile.data, pos + 30 + localFile.nameBytes.length);
                pos += 30 + localFile.nameBytes.length + localFile.data.length;
            }
            var centralDirectoryOffset = pos;
            for (var k = 0; k < preparedFiles.length; ++k) {
                var centralFile = preparedFiles[k];
                writeU32(output, pos, 33639248);
                writeU16(output, pos + 4, 20);
                writeU16(output, pos + 6, 20);
                writeU16(output, pos + 8, 2048);
                writeU16(output, pos + 10, 0);
                writeU16(output, pos + 12, centralFile.dosTime);
                writeU16(output, pos + 14, centralFile.dosDate);
                writeU32(output, pos + 16, centralFile.crc);
                writeU32(output, pos + 20, centralFile.data.length);
                writeU32(output, pos + 24, centralFile.data.length);
                writeU16(output, pos + 28, centralFile.nameBytes.length);
                writeU16(output, pos + 30, 0);
                writeU16(output, pos + 32, 0);
                writeU16(output, pos + 34, 0);
                writeU16(output, pos + 36, 0);
                writeU32(output, pos + 38, 0);
                writeU32(output, pos + 42, centralFile.localOffset);
                output.set(centralFile.nameBytes, pos + 46);
                pos += 46 + centralFile.nameBytes.length;
            }
            var centralDirectorySize = pos - centralDirectoryOffset;
            writeU32(output, pos, 101010256);
            writeU16(output, pos + 4, 0);
            writeU16(output, pos + 6, 0);
            writeU16(output, pos + 8, preparedFiles.length);
            writeU16(output, pos + 10, preparedFiles.length);
            writeU32(output, pos + 12, centralDirectorySize);
            writeU32(output, pos + 16, centralDirectoryOffset);
            writeU16(output, pos + 20, 0);
            return output;
        }
        function sanitizeLevelId(fileName) {
            var levelId = String(fileName || "ImportedWorld")
                .replace(/[.]mcworld$/i, "")
                .replace(/[.]zip$/i, "")
                .replace(/[^a-zA-Z0-9_-]/g, "_");
            if (!levelId) {
                levelId = "ImportedWorld";
            }
            return levelId;
        }
        function pathExists(fs, path) {
            try {
                fs.stat(path);
                return true;
            } catch (e) {
                return false;
            }
        }
        function makeUniqueLevelId(fs, basePath, desiredId) {
            var finalId = desiredId;
            var suffix = 0;
            while (pathExists(fs, basePath + "/" + finalId)) {
                suffix++;
                finalId = desiredId + "-" + suffix;
            }
            return finalId;
        }
        function rmTree(fs, path) {
            try {
                var entries = fs.readdir(path);
                for (var i = 0; i < entries.length; ++i) {
                    var entry = entries[i];
                    if (!entry || entry === "." || entry === "..") {
                        continue;
                    }
                    var child = path + "/" + entry;
                    try {
                        var stat = fs.stat(child);
                        if (fs.isDir(stat.mode)) {
                            rmTree(fs, child);
                        } else {
                            fs.unlink(child);
                        }
                    } catch (e) {}
                }
                fs.rmdir(path);
            } catch (e) {}
        }
        async function parseArchive(buffer, limits) {
            var legacyEntries = parseLegacyArchive(buffer, limits);
            if (legacyEntries) {
                return buildImportPlan(legacyEntries, limits);
            }
            var zipEntries = await parseZipArchive(buffer, limits);
            if (!zipEntries) {
                return null;
            }
            return buildImportPlan(zipEntries, limits);
        }
        return {
            collectWorldFiles,
            createZip,
            parseArchive,
            prepareImportEntries: buildImportPlan,
            sanitizeLevelId,
            makeUniqueLevelId,
            rmTree,
        };
    })();
}
function js_web_exportWorld(basePath, levelId) {
    var bp = UTF8ToString(basePath);
    var lid = UTF8ToString(levelId);
    var worldPath = bp + "/" + lid;
    try {
        if (!window.__mcpeWorldArchive || !window.FS) {
            return 0;
        }
        var archive = window.__mcpeWorldArchive;
        var files = archive.collectWorldFiles(window.FS, worldPath);
        if (!files.length) {
            return 0;
        }
        var zipBytes = archive.createZip(files);
        if (!zipBytes.length) {
            return 0;
        }
        var blob = new Blob([zipBytes], { type: "application/zip" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = lid + ".mcworld";
        document.body.appendChild(link);
        link.click();
        if (link.parentNode) {
            link.parentNode.removeChild(link);
        }
        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1e3);
        return 1;
    } catch (e) {
        console.error("World export failed:", e);
        return 0;
    }
}
function js_web_importWorld(basePath) {
    var bp = UTF8ToString(basePath);
    if (!window.__mcpeWorldImportPickerState) {
        window.__mcpeWorldImportPickerState = { cleanup: null };
    }
    var pickerState = window.__mcpeWorldImportPickerState;
    if (pickerState.cleanup) {
        try {
            pickerState.cleanup();
        } catch (e) {}
        pickerState.cleanup = null;
    }
    var cleanedUp = false;
    var fallbackTimer = 0;
    var disposers = [];
    var chooserOverlay = null;
    var chooserCard = null;
    var archiveInput = null;
    var directoryInput = null;
    function clearFallbackTimer() {
        if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = 0;
        }
    }
    function scheduleCleanup(delayMs) {
        clearFallbackTimer();
        fallbackTimer = setTimeout(function () {
            if (!cleanedUp) cleanupPicker();
        }, delayMs);
    }
    function addDisposer(fn) {
        if (typeof fn === "function") {
            disposers.push(fn);
        }
    }
    function cleanupPicker() {
        if (cleanedUp) return;
        cleanedUp = true;
        clearFallbackTimer();
        for (var i = 0; i < disposers.length; ++i) {
            try {
                disposers[i]();
            } catch (e) {}
        }
        disposers.length = 0;
        if (chooserOverlay && chooserOverlay.parentNode) {
            chooserOverlay.parentNode.removeChild(chooserOverlay);
        }
        if (archiveInput && archiveInput.parentNode) {
            archiveInput.parentNode.removeChild(archiveInput);
        }
        if (directoryInput && directoryInput.parentNode) {
            directoryInput.parentNode.removeChild(directoryInput);
        }
        archiveInput = null;
        directoryInput = null;
        chooserCard = null;
        chooserOverlay = null;
        if (pickerState.cleanup === cleanupPicker) {
            pickerState.cleanup = null;
        }
        if (typeof window.__mcpeFlushDeferredCanvasResize === "function") {
            setTimeout(function () {
                window.__mcpeFlushDeferredCanvasResize();
            }, 50);
        }
    }
    function onInputCancel() {
        cleanupPicker();
    }
    function readBlobAsUint8Array(blob) {
        if (blob && typeof blob.arrayBuffer === "function") {
            return blob.arrayBuffer().then(function (buffer) {
                return new Uint8Array(buffer);
            });
        }
        return new Promise(function (resolve, reject) {
            var reader = new FileReader();
            reader.onload = function (ev) {
                resolve(new Uint8Array(ev.target.result));
            };
            reader.onerror = function () {
                reject(new Error("Failed to read file data."));
            };
            reader.readAsArrayBuffer(blob);
        });
    }
    async function collectDirectoryHandleEntries(handle, prefix) {
        var entries = [];
        if (!handle || typeof handle.entries !== "function") {
            return entries;
        }
        for await (var pair of handle.entries()) {
            var name = pair[0];
            var child = pair[1];
            var relativePath = prefix ? prefix + "/" + name : name;
            if (!child) {
                continue;
            }
            if (child.kind === "directory") {
                var nested = await collectDirectoryHandleEntries(child, relativePath);
                for (var i = 0; i < nested.length; ++i) {
                    entries.push(nested[i]);
                }
                continue;
            }
            if (child.kind === "file") {
                var file = await child.getFile();
                entries.push({ name: relativePath, data: await readBlobAsUint8Array(file) });
            }
        }
        return entries;
    }
    async function collectDirectoryInputEntries(fileList) {
        var entries = [];
        var files = fileList ? Array.prototype.slice.call(fileList) : [];
        files.sort(function (a, b) {
            var ap = String((a && (a.webkitRelativePath || a.name)) || "");
            var bp = String((b && (b.webkitRelativePath || b.name)) || "");
            return ap.localeCompare(bp);
        });
        for (var i = 0; i < files.length; ++i) {
            var file = files[i];
            if (!file) {
                continue;
            }
            entries.push({ name: file.webkitRelativePath || file.name, data: await readBlobAsUint8Array(file) });
        }
        return entries;
    }
    async function commitImportedEntries(rawEntries, importName) {
        var archive = window.__mcpeWorldArchive;
        if (!archive || !window.FS || !window.FS.mkdirTree || !window.FS.writeFile || !window.FS.rename) {
            return;
        }
        var limits = {
            maxImportBytes: 128 * 1024 * 1024,
            maxEntryBytes: 64 * 1024 * 1024,
            maxFiles: 1024,
            maxNameBytes: 240,
        };
        var stagingPath = "";
        try {
            var entries = archive.prepareImportEntries(rawEntries, limits);
            if (!entries || !entries.length) {
                return;
            }
            var levelId = archive.sanitizeLevelId(importName || "ImportedWorld");
            var finalId = archive.makeUniqueLevelId(window.FS, bp, levelId);
            var worldPath = bp + "/" + finalId;
            stagingPath = bp + "/" + finalId + ".importing-" + Date.now().toString(36);
            archive.rmTree(window.FS, stagingPath);
            window.FS.mkdirTree(stagingPath);
            for (var i = 0; i < entries.length; ++i) {
                var filePath = stagingPath + "/" + entries[i].name;
                var lastSlash = filePath.lastIndexOf("/");
                if (lastSlash > 0) {
                    window.FS.mkdirTree(filePath.substring(0, lastSlash));
                }
                window.FS.writeFile(filePath, entries[i].data);
            }
            archive.rmTree(window.FS, worldPath);
            window.FS.rename(stagingPath, worldPath);
            stagingPath = "";
            var notifyComplete = function () {
                var len = finalId.length + 1;
                var ptr = Module._malloc(len);
                if (ptr) {
                    Module.stringToUTF8(finalId, ptr, len);
                    Module._mcpe_importComplete(ptr, len);
                } else {
                    Module._mcpe_importComplete(0, 0);
                }
            };
            var rejectUnpersistedImport = function (err) {
                console.error("Import could not be saved:", err);
                try {
                    archive.rmTree(window.FS, worldPath);
                } catch (cleanupErr) {
                    console.error("Import rollback failed:", cleanupErr);
                }
            };
            if (window.MCPEBridge && typeof window.MCPEBridge.syncFS === "function") {
                Promise.resolve(window.MCPEBridge.syncFS(false))
                    .then(function () {
                        notifyComplete();
                    })
                    .catch(function (err) {
                        rejectUnpersistedImport(err);
                    });
            } else {
                rejectUnpersistedImport(new Error("Storage sync coordinator is unavailable."));
            }
        } catch (err) {
            if (stagingPath) {
                try {
                    window.__mcpeWorldArchive.rmTree(window.FS, stagingPath);
                } catch (cleanupErr) {}
            }
            console.error("Import failed:", err);
        }
    }
    async function importArchiveFile(file) {
        if (!file) {
            return;
        }
        var archive = window.__mcpeWorldArchive;
        if (!archive) {
            return;
        }
        var buffer = await readBlobAsUint8Array(file);
        var entries = await archive.parseArchive(buffer, {
            maxImportBytes: 128 * 1024 * 1024,
            maxEntryBytes: 64 * 1024 * 1024,
            maxFiles: 1024,
            maxNameBytes: 240,
        });
        if (!entries || !entries.length) {
            return;
        }
        await commitImportedEntries(entries, file.name);
    }
    async function importDirectoryEntries(rawEntries, importName) {
        if (!rawEntries || !rawEntries.length) {
            return;
        }
        await commitImportedEntries(rawEntries, importName);
    }
    function makeHiddenInput() {
        var input = document.createElement("input");
        input.type = "file";
        input.setAttribute("tabindex", "-1");
        input.style.position = "fixed";
        input.style.left = "0";
        input.style.top = "0";
        input.style.width = "2px";
        input.style.height = "2px";
        input.style.opacity = "0.01";
        input.style.zIndex = "2147483647";
        document.body.appendChild(input);
        return input;
    }
    function closeChooser() {
        if (chooserOverlay) {
            chooserOverlay.style.display = "none";
        }
    }
    async function openDirectoryImport() {
        closeChooser();
        if (window.showDirectoryPicker) {
            try {
                var handle = await window.showDirectoryPicker({ mode: "read" });
                cleanupPicker();
                if (!handle) {
                    return;
                }
                var folderEntries = await collectDirectoryHandleEntries(handle, "");
                await importDirectoryEntries(folderEntries, handle.name || "ImportedWorld");
                return;
            } catch (err) {
                if (err && err.name !== "AbortError") {
                    console.error("Directory import failed:", err);
                }
                cleanupPicker();
                return;
            }
        }
        if (!directoryInput) {
            directoryInput = makeHiddenInput();
            directoryInput.multiple = true;
            directoryInput.setAttribute("webkitdirectory", "");
            directoryInput.setAttribute("directory", "");
            var onDirectoryChange = function (e) {
                var files = e.target.files;
                if (!files || !files.length) {
                    cleanupPicker();
                    return;
                }
                cleanupPicker();
                var rootName = files[0].webkitRelativePath
                    ? files[0].webkitRelativePath.split("/")[0]
                    : "ImportedWorld";
                collectDirectoryInputEntries(files)
                    .then(function (entries) {
                        return importDirectoryEntries(entries, rootName);
                    })
                    .catch(function (err) {
                        console.error("Directory import failed:", err);
                    });
            };
            directoryInput.addEventListener("change", onDirectoryChange, false);
            directoryInput.addEventListener("cancel", onInputCancel, false);
            addDisposer(function () {
                directoryInput.removeEventListener("change", onDirectoryChange, false);
                directoryInput.removeEventListener("cancel", onInputCancel, false);
            });
        }
        scheduleCleanup(18e4);
        try {
            if (typeof directoryInput.showPicker === "function") {
                directoryInput.showPicker();
            } else {
                directoryInput.click();
            }
        } catch (err) {
            var opened = false;
            try {
                directoryInput.click();
                opened = true;
            } catch (err2) {}
            if (!opened) {
                cleanupPicker();
            }
        }
    }
    function openArchiveImport() {
        closeChooser();
        if (!archiveInput) {
            archiveInput = makeHiddenInput();
            archiveInput.accept = ".mcworld,.zip,application/zip,application/x-zip-compressed";
            var onArchiveChange = function (e) {
                var file = e.target.files && e.target.files[0];
                if (!file) {
                    cleanupPicker();
                    return;
                }
                cleanupPicker();
                importArchiveFile(file).catch(function (err) {
                    console.error("Import failed:", err);
                });
            };
            archiveInput.addEventListener("change", onArchiveChange, false);
            archiveInput.addEventListener("cancel", onInputCancel, false);
            addDisposer(function () {
                archiveInput.removeEventListener("change", onArchiveChange, false);
                archiveInput.removeEventListener("cancel", onInputCancel, false);
            });
        }
        scheduleCleanup(18e4);
        try {
            if (typeof archiveInput.showPicker === "function") {
                archiveInput.showPicker();
            } else {
                archiveInput.click();
            }
        } catch (err) {
            var opened = false;
            try {
                archiveInput.click();
                opened = true;
            } catch (err2) {}
            if (!opened) {
                cleanupPicker();
            }
        }
    }
    chooserOverlay = document.createElement("div");
    chooserOverlay.style.position = "fixed";
    chooserOverlay.style.left = "0";
    chooserOverlay.style.top = "0";
    chooserOverlay.style.right = "0";
    chooserOverlay.style.bottom = "0";
    chooserOverlay.style.background = "rgba(0, 0, 0, 0.45)";
    chooserOverlay.style.display = "flex";
    chooserOverlay.style.alignItems = "center";
    chooserOverlay.style.justifyContent = "center";
    chooserOverlay.style.zIndex = "2147483646";
    chooserCard = document.createElement("div");
    chooserCard.style.minWidth = "260px";
    chooserCard.style.maxWidth = "calc(100vw - 32px)";
    chooserCard.style.padding = "18px";
    chooserCard.style.background = "#1a1a1a";
    chooserCard.style.border = "1px solid #4a4a4a";
    chooserCard.style.borderRadius = "12px";
    chooserCard.style.boxShadow = "0 12px 32px rgba(0, 0, 0, 0.35)";
    chooserCard.style.color = "#ffffff";
    chooserCard.style.fontFamily = "sans-serif";
    chooserCard.style.display = "flex";
    chooserCard.style.flexDirection = "column";
    chooserCard.style.gap = "10px";
    var title = document.createElement("div");
    title.textContent = "Import World";
    title.style.fontSize = "18px";
    title.style.fontWeight = "600";
    var subtitle = document.createElement("div");
    subtitle.textContent = "Choose a .mcworld/.zip archive or a folder that contains classic world files.";
    subtitle.style.fontSize = "13px";
    subtitle.style.lineHeight = "1.4";
    subtitle.style.color = "#d0d0d0";
    function makeButton(label) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.style.padding = "10px 12px";
        button.style.borderRadius = "8px";
        button.style.border = "1px solid #5b5b5b";
        button.style.background = "#2a2a2a";
        button.style.color = "#ffffff";
        button.style.font = "inherit";
        button.style.cursor = "pointer";
        button.style.textAlign = "left";
        return button;
    }
    var archiveButton = makeButton("Import World File");
    var directoryButton = makeButton("Import World Folder");
    var cancelButton = makeButton("Cancel");
    cancelButton.style.background = "#202020";
    archiveButton.addEventListener(
        "click",
        function (e) {
            e.preventDefault();
            e.stopPropagation();
            openArchiveImport();
        },
        false
    );
    directoryButton.addEventListener(
        "click",
        function (e) {
            e.preventDefault();
            e.stopPropagation();
            openDirectoryImport();
        },
        false
    );
    cancelButton.addEventListener(
        "click",
        function (e) {
            e.preventDefault();
            e.stopPropagation();
            cleanupPicker();
        },
        false
    );
    chooserOverlay.addEventListener(
        "click",
        function (e) {
            if (e.target === chooserOverlay) {
                cleanupPicker();
            }
        },
        false
    );
    chooserCard.addEventListener(
        "click",
        function (e) {
            e.stopPropagation();
        },
        false
    );
    chooserCard.appendChild(title);
    chooserCard.appendChild(subtitle);
    chooserCard.appendChild(archiveButton);
    chooserCard.appendChild(directoryButton);
    chooserCard.appendChild(cancelButton);
    chooserOverlay.appendChild(chooserCard);
    document.body.appendChild(chooserOverlay);
    addDisposer(function () {
        archiveButton.onclick = null;
        directoryButton.onclick = null;
        cancelButton.onclick = null;
    });
    pickerState.cleanup = cleanupPicker;
    scheduleCleanup(18e4);
}
function orynxMoveWorldFolderNoReplace(sourcePath, destinationPath) {
    var source = UTF8ToString(sourcePath);
    var destination = UTF8ToString(destinationPath);
    try {
        FS.lstat(destination);
        return 0;
    } catch (error) {
        if (!error || error.errno !== 44) return 0;
    }
    try {
        FS.rename(source, destination);
        return 1;
    } catch (error) {
        return 0;
    }
}
var _free,
    _FlushWebBatches,
    _mcpe_pollPendingProxyJoin,
    _mcpe_setAuthState,
    _mcpe_setAuthMessage,
    _mcpe_setMusicLibraryState,
    _onNativeChar,
    _onNativeKey,
    _onNativeTouch,
    _mcpe_tryOpenKeyboardAt,
    _mcpe_tryOpenMusicPickerAt,
    _onNativeMouse,
    _onNativeInputFocusLost,
    _onNativeResize,
    _mcpe_clearDiscoveredServers,
    _mcpe_clearDedicatedDiscoveredServers,
    _mcpe_upsertDiscoveredServer,
    _mcpe_autoJoinServer,
    _mcpe_joinByIp,
    _onNativeInputMode,
    _onNativePointerLockReleased,
    _onNativeEscapeWhilePointerLocked,
    _mcpe_setClientProfile,
    _mcpe_applyRuntimeAuthState,
    _mcpe_reloadCloudOptions,
    _mcpe_applyLocalPlayerCosmetics,
    _mcpe_applyRemotePlayerCosmetics,
    _main,
    _mcpe_setAuthoritativeInfo,
    _mcpe_clearAuthoritativeInfo,
    _mcpe_clearAllAuthoritativeInfo,
    _htons,
    _ntohs,
    _malloc,
    _NotifyWebConnectionClosed,
    _onIncomingPacket,
    _mcpe_importComplete,
    _setThrew,
    __emscripten_stack_restore,
    __emscripten_stack_alloc,
    _emscripten_stack_get_current,
    dynCall_ii,
    dynCall_v,
    dynCall_vii,
    dynCall_viiiiiii,
    dynCall_iiiii,
    dynCall_iiii,
    dynCall_viiii,
    dynCall_viii,
    dynCall_vi,
    dynCall_viiiiiiiii,
    dynCall_iii,
    dynCall_viiff,
    dynCall_viiiiiff,
    dynCall_vif,
    dynCall_vifff,
    dynCall_fi,
    dynCall_viiiii,
    dynCall_iiff,
    dynCall_iiiiii,
    dynCall_iiiiiiiiii,
    dynCall_viiif,
    dynCall_viif,
    dynCall_viffii,
    dynCall_fif,
    dynCall_viiiiii,
    dynCall_viiffffff,
    dynCall_viffffff,
    dynCall_viifff,
    dynCall_viddd,
    dynCall_vidddff,
    dynCall_vifffffi,
    dynCall_viff,
    dynCall_iiffffff,
    dynCall_iiffff,
    dynCall_iifff,
    dynCall_iif,
    dynCall_iiiif,
    dynCall_iiif,
    dynCall_vifi,
    dynCall_viiiff,
    dynCall_vid,
    dynCall_vij,
    dynCall_di,
    dynCall_ji,
    dynCall_fiiii,
    dynCall_iidddddd,
    dynCall_viiffffffi,
    dynCall_viifffff,
    dynCall_viiffff,
    dynCall_fiif,
    dynCall_fii,
    dynCall_iiiff,
    dynCall_viiifffi,
    dynCall_viiiiiiiiii,
    dynCall_iiiiiiiiiii,
    dynCall_iiiiiiiii,
    dynCall_iiiiiii,
    dynCall_vifii,
    dynCall_iiiiiiii,
    dynCall_iiiiiiiiifff,
    dynCall_fiii,
    dynCall_viiiiiiii,
    dynCall_fiff,
    dynCall_fiiiii,
    dynCall_viiiiiif,
    dynCall_iiifff,
    dynCall_iiiiiiifffi,
    dynCall_jiji,
    dynCall_iidiiii,
    dynCall_viijii,
    dynCall_iiiiij,
    dynCall_iiiiid,
    dynCall_iiiiijj,
    dynCall_iiiiiijj,
    memory,
    __indirect_function_table,
    wasmMemory,
    wasmTable;
function assignWasmExports(wasmExports) {
    _free = Module["_free"] = wasmExports["nc"];
    _FlushWebBatches = Module["_FlushWebBatches"] = wasmExports["oc"];
    _mcpe_pollPendingProxyJoin = Module["_mcpe_pollPendingProxyJoin"] = wasmExports["pc"];
    _mcpe_setAuthState = Module["_mcpe_setAuthState"] = wasmExports["qc"];
    _mcpe_setAuthMessage = Module["_mcpe_setAuthMessage"] = wasmExports["rc"];
    _mcpe_setMusicLibraryState = Module["_mcpe_setMusicLibraryState"] = wasmExports["sc"];
    _onNativeChar = Module["_onNativeChar"] = wasmExports["tc"];
    _onNativeKey = Module["_onNativeKey"] = wasmExports["uc"];
    _onNativeTouch = Module["_onNativeTouch"] = wasmExports["vc"];
    _mcpe_tryOpenKeyboardAt = Module["_mcpe_tryOpenKeyboardAt"] = wasmExports["wc"];
    _mcpe_tryOpenMusicPickerAt = Module["_mcpe_tryOpenMusicPickerAt"] = wasmExports["xc"];
    _onNativeMouse = Module["_onNativeMouse"] = wasmExports["yc"];
    _onNativeInputFocusLost = Module["_onNativeInputFocusLost"] = wasmExports["zc"];
    _onNativeResize = Module["_onNativeResize"] = wasmExports["Ac"];
    _mcpe_clearDiscoveredServers = Module["_mcpe_clearDiscoveredServers"] = wasmExports["Bc"];
    _mcpe_clearDedicatedDiscoveredServers = Module["_mcpe_clearDedicatedDiscoveredServers"] = wasmExports["Cc"];
    _mcpe_upsertDiscoveredServer = Module["_mcpe_upsertDiscoveredServer"] = wasmExports["Dc"];
    _mcpe_autoJoinServer = Module["_mcpe_autoJoinServer"] = wasmExports["Ec"];
    _mcpe_joinByIp = Module["_mcpe_joinByIp"] = wasmExports["Fc"];
    _onNativeInputMode = Module["_onNativeInputMode"] = wasmExports["Gc"];
    _onNativePointerLockReleased = Module["_onNativePointerLockReleased"] = wasmExports["Hc"];
    _onNativeEscapeWhilePointerLocked = Module["_onNativeEscapeWhilePointerLocked"] = wasmExports["Ic"];
    _mcpe_setClientProfile = Module["_mcpe_setClientProfile"] = wasmExports["Jc"];
    _mcpe_applyRuntimeAuthState = Module["_mcpe_applyRuntimeAuthState"] = wasmExports["Kc"];
    _mcpe_reloadCloudOptions = Module["_mcpe_reloadCloudOptions"] = wasmExports["Lc"];
    _mcpe_applyLocalPlayerCosmetics = Module["_mcpe_applyLocalPlayerCosmetics"] = wasmExports["Mc"];
    _mcpe_applyRemotePlayerCosmetics = Module["_mcpe_applyRemotePlayerCosmetics"] = wasmExports["Nc"];
    _main = Module["_main"] = wasmExports["Oc"];
    _mcpe_setAuthoritativeInfo = Module["_mcpe_setAuthoritativeInfo"] = wasmExports["Pc"];
    _mcpe_clearAuthoritativeInfo = Module["_mcpe_clearAuthoritativeInfo"] = wasmExports["Qc"];
    _mcpe_clearAllAuthoritativeInfo = Module["_mcpe_clearAllAuthoritativeInfo"] = wasmExports["Rc"];
    _htons = wasmExports["Sc"];
    _ntohs = wasmExports["Tc"];
    _malloc = Module["_malloc"] = wasmExports["Uc"];
    _NotifyWebConnectionClosed = Module["_NotifyWebConnectionClosed"] = wasmExports["Vc"];
    _onIncomingPacket = Module["_onIncomingPacket"] = wasmExports["Wc"];
    _mcpe_importComplete = Module["_mcpe_importComplete"] = wasmExports["Xc"];
    _setThrew = wasmExports["Yc"];
    __emscripten_stack_restore = wasmExports["Zc"];
    __emscripten_stack_alloc = wasmExports["_c"];
    _emscripten_stack_get_current = wasmExports["$c"];
    dynCall_ii = wasmExports["ad"];
    dynCall_v = wasmExports["bd"];
    dynCall_vii = wasmExports["cd"];
    dynCall_viiiiiii = wasmExports["dd"];
    dynCall_iiiii = wasmExports["ed"];
    dynCall_iiii = wasmExports["fd"];
    dynCall_viiii = wasmExports["gd"];
    dynCall_viii = wasmExports["hd"];
    dynCall_vi = wasmExports["id"];
    dynCall_viiiiiiiii = wasmExports["jd"];
    dynCall_iii = wasmExports["kd"];
    dynCall_viiff = wasmExports["dynCall_viiff"];
    dynCall_viiiiiff = wasmExports["dynCall_viiiiiff"];
    dynCall_vif = wasmExports["dynCall_vif"];
    dynCall_vifff = wasmExports["dynCall_vifff"];
    dynCall_fi = wasmExports["dynCall_fi"];
    dynCall_viiiii = wasmExports["dynCall_viiiii"];
    dynCall_iiff = wasmExports["dynCall_iiff"];
    dynCall_iiiiii = wasmExports["dynCall_iiiiii"];
    dynCall_iiiiiiiiii = wasmExports["dynCall_iiiiiiiiii"];
    dynCall_viiif = wasmExports["dynCall_viiif"];
    dynCall_viif = wasmExports["dynCall_viif"];
    dynCall_viffii = wasmExports["dynCall_viffii"];
    dynCall_fif = wasmExports["dynCall_fif"];
    dynCall_viiiiii = wasmExports["dynCall_viiiiii"];
    dynCall_viiffffff = wasmExports["dynCall_viiffffff"];
    dynCall_viffffff = wasmExports["dynCall_viffffff"];
    dynCall_viifff = wasmExports["dynCall_viifff"];
    dynCall_viddd = wasmExports["dynCall_viddd"];
    dynCall_vidddff = wasmExports["dynCall_vidddff"];
    dynCall_vifffffi = wasmExports["dynCall_vifffffi"];
    dynCall_viff = wasmExports["dynCall_viff"];
    dynCall_iiffffff = wasmExports["dynCall_iiffffff"];
    dynCall_iiffff = wasmExports["dynCall_iiffff"];
    dynCall_iifff = wasmExports["dynCall_iifff"];
    dynCall_iif = wasmExports["dynCall_iif"];
    dynCall_iiiif = wasmExports["dynCall_iiiif"];
    dynCall_iiif = wasmExports["dynCall_iiif"];
    dynCall_vifi = wasmExports["dynCall_vifi"];
    dynCall_viiiff = wasmExports["dynCall_viiiff"];
    dynCall_vid = wasmExports["dynCall_vid"];
    dynCall_vij = wasmExports["dynCall_vij"];
    dynCall_di = wasmExports["dynCall_di"];
    dynCall_ji = wasmExports["dynCall_ji"];
    dynCall_fiiii = wasmExports["dynCall_fiiii"];
    dynCall_iidddddd = wasmExports["dynCall_iidddddd"];
    dynCall_viiffffffi = wasmExports["dynCall_viiffffffi"];
    dynCall_viifffff = wasmExports["dynCall_viifffff"];
    dynCall_viiffff = wasmExports["dynCall_viiffff"];
    dynCall_fiif = wasmExports["dynCall_fiif"];
    dynCall_fii = wasmExports["dynCall_fii"];
    dynCall_iiiff = wasmExports["dynCall_iiiff"];
    dynCall_viiifffi = wasmExports["dynCall_viiifffi"];
    dynCall_viiiiiiiiii = wasmExports["dynCall_viiiiiiiiii"];
    dynCall_iiiiiiiiiii = wasmExports["dynCall_iiiiiiiiiii"];
    dynCall_iiiiiiiii = wasmExports["dynCall_iiiiiiiii"];
    dynCall_iiiiiii = wasmExports["dynCall_iiiiiii"];
    dynCall_vifii = wasmExports["dynCall_vifii"];
    dynCall_iiiiiiii = wasmExports["dynCall_iiiiiiii"];
    dynCall_iiiiiiiiifff = wasmExports["dynCall_iiiiiiiiifff"];
    dynCall_fiii = wasmExports["dynCall_fiii"];
    dynCall_viiiiiiii = wasmExports["dynCall_viiiiiiii"];
    dynCall_fiff = wasmExports["dynCall_fiff"];
    dynCall_fiiiii = wasmExports["dynCall_fiiiii"];
    dynCall_viiiiiif = wasmExports["dynCall_viiiiiif"];
    dynCall_iiifff = wasmExports["dynCall_iiifff"];
    dynCall_iiiiiiifffi = wasmExports["dynCall_iiiiiiifffi"];
    dynCall_jiji = wasmExports["dynCall_jiji"];
    dynCall_iidiiii = wasmExports["dynCall_iidiiii"];
    dynCall_viijii = wasmExports["dynCall_viijii"];
    dynCall_iiiiij = wasmExports["dynCall_iiiiij"];
    dynCall_iiiiid = wasmExports["dynCall_iiiiid"];
    dynCall_iiiiijj = wasmExports["dynCall_iiiiijj"];
    dynCall_iiiiiijj = wasmExports["dynCall_iiiiiijj"];
    memory = wasmMemory = wasmExports["kc"];
    __indirect_function_table = wasmTable = wasmExports["mc"];
}
var wasmImports = {
    $: ___cxa_throw,
    nb: ___syscall_accept4,
    Ib: ___syscall_faccessat,
    C: ___syscall_fcntl64,
    Db: ___syscall_ftruncate64,
    ub: ___syscall_getdents64,
    Hb: ___syscall_ioctl,
    zb: ___syscall_lstat64,
    yb: ___syscall_mkdirat,
    Ab: ___syscall_newfstatat,
    ya: ___syscall_openat,
    mb: ___syscall_recvfrom,
    sb: ___syscall_renameat,
    wa: ___syscall_rmdir,
    lb: ___syscall_sendto,
    Bb: ___syscall_stat64,
    tb: ___syscall_unlinkat,
    Jb: __abort_js,
    qb: __emscripten_throw_longjmp,
    vb: __localtime_js,
    xb: __tzset_js,
    Ob: _alBufferData,
    Zb: _alDeleteBuffers,
    _b: _alDeleteSources,
    Tb: _alDistanceModel,
    Pb: _alGenBuffers,
    Sb: _alGenSources,
    m: _alGetError,
    y: _alGetSourcei,
    Ea: _alListenerf,
    Y: _alListenerfv,
    Rb: _alSource3f,
    Qb: _alSourcePlay,
    k: _alSourcef,
    ga: _alSourcei,
    Wb: _alcCloseDevice,
    Ub: _alcCreateContext,
    Xb: _alcDestroyContext,
    ha: _alcMakeContextCurrent,
    Vb: _alcOpenDevice,
    ac: bootstrap_webgl,
    _a: _eglSwapBuffers,
    da: _emscripten_asm_const_async_on_main_thread,
    J: _emscripten_asm_const_double,
    j: _emscripten_asm_const_int,
    za: _emscripten_date_now,
    E: _emscripten_get_now,
    rb: _emscripten_resize_heap,
    $b: _emscripten_set_main_loop,
    hc: _emscripten_set_mousemove_callback_on_thread,
    fc: _emscripten_set_wheel_callback_on_thread,
    Nb: _emscripten_sleep,
    ob: _environ_get,
    pb: _environ_sizes_get,
    R: _fd_close,
    Fb: _fd_read,
    Cb: _fd_seek,
    Eb: _fd_sync,
    xa: _fd_write,
    p: _glActiveTexture,
    L: _glAlphaFunc,
    T: _glBindBuffer,
    q: _glBindTexture,
    i: _glBlendFunc,
    Fa: _glBufferData,
    I: _glClear,
    Ja: _glClearColor,
    N: _glClientActiveTexture,
    e: _glColor4f,
    Q: _glColorMask,
    Ga: _glColorPointer,
    ta: _glCullFace,
    D: _glDeleteBuffers,
    W: _glDeleteTextures,
    B: _glDepthFunc,
    l: _glDepthMask,
    ua: _glDepthRangef,
    b: _glDisable,
    t: _glDisableClientState,
    ja: _glDrawArrays,
    a: _glEnable,
    u: _glEnableClientState,
    Oa: _glFinish,
    r: _glFogf,
    la: _glFogfv,
    U: _glFogx,
    A: _glGenBuffers,
    ca: _glGenTextures,
    ia: _glGenerateMipmap,
    H: _glGetFloatv,
    Wa: _glGetString,
    Z: _glIsEnabled,
    aa: _glLineWidth,
    o: _glLoadIdentity,
    n: _glMatrixMode,
    jc: _glMultMatrixf,
    K: _glOrthof,
    Ia: _glPixelStorei,
    G: _glPolygonOffset,
    f: _glPopMatrix,
    g: _glPushMatrix,
    gc: _glReadPixels,
    d: _glRotatef,
    h: _glScalef,
    X: _glScissor,
    _: _glTexCoordPointer,
    V: _glTexEnvi,
    ba: _glTexImage2D,
    v: _glTexParameteri,
    s: _glTexSubImage2D,
    c: _glTranslatef,
    ka: _glVertexPointer,
    ma: _glViewport,
    z: invoke_ii,
    M: invoke_iii,
    S: invoke_iiii,
    Da: invoke_iiiii,
    na: invoke_v,
    P: invoke_vi,
    w: invoke_vii,
    F: invoke_viii,
    Gb: invoke_viiii,
    Yb: invoke_viiiiiii,
    wb: invoke_viiiiiiiii,
    Na: js_begin_web_photo_capture,
    kb: js_download_binary_file,
    O: js_end_web_photo_capture,
    Va: js_ensure_abyss_leaderboard,
    fa: js_force_multiplayer_shutdown,
    ra: js_force_touch_default_on_startup,
    Ra: js_get_abyss_leaderboard_count,
    Qa: js_get_abyss_leaderboard_entry,
    Ta: js_get_abyss_leaderboard_error,
    Pa: js_get_abyss_leaderboard_player,
    Ua: js_get_abyss_leaderboard_status,
    Sa: js_get_abyss_leaderboard_warning,
    ic: js_get_client_uuid,
    va: js_get_screen_height,
    Ha: js_get_screen_width,
    La: js_get_web_photo_capture_state,
    $a: js_hide_keyboard,
    jb: js_jukebox_play,
    fb: js_jukebox_set_listener_position,
    eb: js_jukebox_set_muted,
    gb: js_jukebox_set_volume,
    ib: js_jukebox_stop,
    hb: js_jukebox_stop_all,
    Ca: js_notify_server_state,
    Xa: js_open_url,
    ec: js_register_mouse_button_handlers,
    dc: js_register_touch_handlers,
    bc: js_report_startup_ready,
    sa: js_request_local_player_cosmetics,
    Ya: js_request_remote_player_cosmetics,
    qa: js_retry_abyss_leaderboard,
    Ma: js_save_web_photo_capture,
    Ba: js_send_packet,
    pa: js_set_default_keyboard_mode,
    x: js_set_multiplayer_transport_state,
    oa: js_set_sign_keyboard_mode,
    cb: js_setup_visibility_sync,
    ab: js_show_keyboard,
    Ka: js_submit_abyss_score,
    Za: js_supports_touchscreen,
    cc: js_sync_game_pointer_lock,
    ea: js_sync_game_pointer_lock_immediate,
    db: js_user_prompt,
    bb: js_vibrate,
    Mb: js_web_exportWorld,
    Lb: js_web_importWorld,
    Aa: js_world_archive_bootstrap,
    Kb: orynxMoveWorldFolderNoReplace,
};
function invoke_ii(index, a1) {
    var sp = stackSave();
    try {
        return dynCall_ii(index, a1);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_v(index) {
    var sp = stackSave();
    try {
        dynCall_v(index);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_vii(index, a1, a2) {
    var sp = stackSave();
    try {
        dynCall_vii(index, a1, a2);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_viiiiiii(index, a1, a2, a3, a4, a5, a6, a7) {
    var sp = stackSave();
    try {
        dynCall_viiiiiii(index, a1, a2, a3, a4, a5, a6, a7);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_iiiii(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
        return dynCall_iiiii(index, a1, a2, a3, a4);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_iiii(index, a1, a2, a3) {
    var sp = stackSave();
    try {
        return dynCall_iiii(index, a1, a2, a3);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_viiii(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
        dynCall_viiii(index, a1, a2, a3, a4);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_viiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9) {
    var sp = stackSave();
    try {
        dynCall_viiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_viii(index, a1, a2, a3) {
    var sp = stackSave();
    try {
        dynCall_viii(index, a1, a2, a3);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_vi(index, a1) {
    var sp = stackSave();
    try {
        dynCall_vi(index, a1);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function invoke_iii(index, a1, a2) {
    var sp = stackSave();
    try {
        return dynCall_iii(index, a1, a2);
    } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
    }
}
function callMain() {
    var entryFunction = _main;
    var argc = 0;
    var argv = 0;
    try {
        var ret = entryFunction(argc, argv);
        exitJS(ret, true);
        return ret;
    } catch (e) {
        return handleException(e);
    }
}
function run() {
    if (runDependencies > 0) {
        dependenciesFulfilled = run;
        return;
    }
    preRun();
    if (runDependencies > 0) {
        dependenciesFulfilled = run;
        return;
    }
    function doRun() {
        Module["calledRun"] = true;
        if (ABORT) return;
        initRuntime();
        preMain();
        Module["onRuntimeInitialized"]?.();
        var noInitialRun = Module["noInitialRun"] || false;
        if (!noInitialRun) callMain();
        postRun();
    }
    if (Module["setStatus"]) {
        Module["setStatus"]("Running...");
        setTimeout(() => {
            setTimeout(() => Module["setStatus"](""), 1);
            doRun();
        }, 1);
    } else {
        doRun();
    }
}
var wasmExports;
createWasm();
run();
