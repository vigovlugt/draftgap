import { Component, onMount } from "solid-js";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { useMedia } from "../../hooks/useMedia";
import { useUser } from "../../contexts/UserContext";
import { t } from "../../utils/i18n";
import { createUpdateAvailableToast } from "../../utils/toast";

export const UpdateDialog: Component = () => {
    const { isDesktop } = useMedia();
    const { config } = useUser();

    onMount(async () => {
        if (!isDesktop) return;

        const update = await check();
        if (!update) return;

        console.log("Update available:", update);
        createUpdateAvailableToast(
            async () => {
                await update.downloadAndInstall();
                await relaunch();
            },
            {
                title: t(config, "updateAvailable"),
                content: t(config, "updateAvailableToastBody"),
                dismissText: t(config, "notNow"),
                okText: t(config, "update"),
            },
        );
    });

    return null;
};
