<template>
    <div>
        <v-alert v-if="result" :type="result.type" class="mb-4">
            {{ result.text }}
        </v-alert>

        <v-progress-linear
            v-if="state === 'loading'"
            indeterminate
            color="primary"
        ></v-progress-linear>

        <template v-else-if="state === 'failed'">
            <p class="mb-4">
                Could not load the available versions: {{ reason }}. Your browser
                needs internet access for this.
            </p>
            <v-btn @click="load">Try again</v-btn>
        </template>

        <p v-else-if="releases.length === 0">
            There is no version which can be installed directly yet. Use the
            <a :href="releasesPage" target="_blank">downloads</a> and the manual
            update instead.
        </p>

        <template v-else>
            <v-select
                v-model="selected"
                :items="options"
                label="Version"
                hide-details
            ></v-select>
            <div v-if="release?.notes" class="notes text-body-2 mt-4">
                {{ release.notes }}
            </div>
            <v-alert v-if="isDowngrade" type="warning" class="mt-4">
                This version is older than the installed one. Your settings might
                get reset.
            </v-alert>
            <v-btn
                class="mt-4"
                color="primary"
                :disabled="selected === current"
                @click="install"
            >
                {{ selected === current ? "Installed" : `Install ${selected}` }}
            </v-btn>
        </template>

        <v-dialog :model-value="step !== null" persistent max-width="500">
            <v-card :title="`Installing version ${selected}`">
                <v-card-text>
                    <p class="mb-4">
                        {{ stepText }} Keep this page open and do not disconnect
                        the device from power.
                    </p>
                    <v-progress-linear
                        color="primary"
                        :indeterminate="progress === 0"
                        :model-value="progress"
                    ></v-progress-linear>
                </v-card-text>
            </v-card>
        </v-dialog>
    </div>
</template>

<script>
import axios from "axios";
import {
    RELEASES_PAGE,
    compare_versions,
    download_release,
    fetch_releases,
} from "@/releases";

const POLL_INTERVAL = 2000;
const RESTART_TIMEOUT = 2 * 60 * 1000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default {
    name: "SoftwareUpdate",
    props: {
        current: { type: String, default: null },
        uptime: { type: Number, default: 0 },
        // Number of bytes the device has received
        uploaded: { type: Number, default: 0 },
    },
    emits: ["finished"],
    data() {
        return {
            state: "loading", // loading, failed or ready
            reason: "",
            releases: [],
            selected: null,
            step: null, // download, upload, restart or null
            downloadProgress: 0,
            size: 0,
            result: null,
            releasesPage: RELEASES_PAGE,
        };
    },
    computed: {
        options() {
            return this.releases.map(({ version, date, prerelease }) => ({
                value: version,
                title:
                    `${version} (${new Date(date).toLocaleDateString()})` +
                    (prerelease ? " – pre-release" : "") +
                    (version === this.current ? " – installed" : ""),
            }));
        },
        release() {
            return this.releases.find((r) => r.version === this.selected);
        },
        isDowngrade() {
            return (
                this.current != null &&
                this.selected != null &&
                compare_versions(this.selected, this.current) < 0
            );
        },
        stepText() {
            return {
                download: "Downloading.",
                upload: "Sending to the device.",
                restart: "Restarting the device.",
            }[this.step];
        },
        progress() {
            switch (this.step) {
                case "download":
                    return this.downloadProgress;
                case "upload":
                    return Math.min((this.uploaded / this.size) * 100, 100);
                default:
                    return 0;
            }
        },
    },
    created() {
        this.load();
    },
    methods: {
        async load() {
            this.state = "loading";
            try {
                this.releases = await fetch_releases();
                this.selected = (
                    this.releases.find((r) => !r.prerelease) ?? this.releases[0]
                )?.version;
                this.state = "ready";
            } catch (error) {
                this.reason = error.message;
                this.state = "failed";
            }
        },
        async install() {
            const version = this.selected;
            this.result = null;
            this.downloadProgress = 0;
            this.step = "download";
            window.addEventListener("beforeunload", this.preventUnload);
            try {
                const software = await download_release(
                    version,
                    (progress) => (this.downloadProgress = progress)
                );
                this.size = software.size;
                this.step = "upload";
                await this.upload(software);
                this.step = "restart";
                await this.waitForVersion(version);
                this.result = {
                    type: "success",
                    text: `Version ${version} was installed. The page will reload now!`,
                };
                // The new software might come with a new UI
                setTimeout(() => window.location.reload(), 3000);
            } catch (error) {
                this.result = {
                    type: "error",
                    text: `Update failed: ${error.message}`,
                };
            } finally {
                this.step = null;
                window.removeEventListener("beforeunload", this.preventUnload);
                this.$emit("finished");
            }
        },
        async upload(software) {
            const formData = new FormData();
            formData.append("data", software, "RNGBridge.bin");
            try {
                await axios.post("/ota", formData);
            } catch (error) {
                if (error.response) {
                    throw new Error(error.response.data || error.message, {
                        cause: error,
                    });
                }
                // The device might restart before the response arrives, the version check will tell
            }
        },
        /**
         * Wait until the device has restarted and check which version is running
         */
        async waitForVersion(version) {
            const uptime = this.uptime;
            const deadline = Date.now() + RESTART_TIMEOUT;
            while (Date.now() < deadline) {
                await delay(POLL_INTERVAL);
                let state;
                try {
                    state = (
                        await axios.get("/api/state", { timeout: POLL_INTERVAL })
                    ).data;
                } catch {
                    continue; // Not reachable while restarting
                }
                if (state.ver === version) {
                    return;
                }
                if (state.up < uptime) {
                    throw new Error(`Version ${state.ver} is still running`);
                }
            }
            throw new Error(
                "The device did not restart. Check its power and WiFi connection, then reload this page"
            );
        },
        preventUnload(event) {
            event.preventDefault();
        },
    },
};
</script>

<style scoped>
.notes {
    max-height: 250px;
    overflow-y: auto;
    white-space: pre-wrap;
}
</style>
