import { Icon } from "solid-heroicons";
import {
    Component,
    createEffect,
    createSignal,
    For,
    Match,
    Show,
    Switch,
} from "solid-js";
import DraftTable from "./components/draft/DraftTable";
import BanTable from "./components/draft/BanTable";
import { RoleFilter } from "./components/draft/RoleFilter";
import { Search } from "./components/draft/Search";
import { TeamSelector } from "./components/draft/TeamSelector";
import { TeamSidebar } from "./components/draft/TeamSidebar";
import { MobileTeamStrip } from "./components/draft/MobileTeamStrip";
import { cog_6Tooth } from "solid-heroicons/solid";
import AnalysisView from "./components/views/analysis/AnalysisView";
import { LolClientStatusBadge } from "./components/draft/LolClientStatusBadge";
import { useLolClient } from "./contexts/LolClientContext";
import { FilterMenu } from "./components/draft/FilterMenu";
import { formatDistance } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ViewTabs } from "./components/common/ViewTabs";
import { BuildsView } from "./components/views/builds/BuildsView";
import { useDraftView } from "./contexts/DraftViewContext";
import { useUser } from "./contexts/UserContext";
import { useDataset } from "./contexts/DatasetContext";
import { LoadingIcon } from "./components/icons/LoadingIcon";
import { DialogTrigger, Dialog } from "./components/common/Dialog";
import SettingsDialog from "./components/dialogs/SettingsDialog";
import { FAQDialog } from "./components/dialogs/FAQDialog";
import { DesktopAppDialog } from "./components/dialogs/DesktopAppDialog";
import { UpdateDialog } from "./components/dialogs/UpdateDialog";
import { OptionsDropdownMenu } from "./components/OptionsMenu";
import { useDraftAnalysis } from "./contexts/DraftAnalysisContext";
import { useDraft } from "./contexts/DraftContext";
import { ChampionDraftAnalysisDialog } from "./components/dialogs/ChampionDraftAnalysisDialog";
import { AnalyzeHoverToggle } from "./components/draft/AnalyzeHoverToggle";
import { useMedia } from "./hooks/useMedia";
import { buttonVariants } from "./components/common/Button";
import { cn } from "./utils/style";
import { formatPatch } from "./utils/strings";
import { LanguageDropdownMenu } from "./components/LanguageMenu";
import { t } from "./utils/i18n";

const App: Component = () => {
    const { config } = useUser();
    const { currentDraftView, setCurrentDraftView } = useDraftView();
    const { dataset, isLoaded, isError } = useDataset();
    const { analysisPick, setAnalysisPick, showAnalysisPick } =
        useDraftAnalysis();
    const { startLolClientIntegration, stopLolClientIntegration } =
        useLolClient();
    const { isDesktop, isMobileLayout } = useMedia();
    const { selection } = useDraft();
    const isBanning = () => selection.type === "ban";

    createEffect(() => {
        if (config.disableLeagueClientIntegration) {
            stopLolClientIntegration();
        } else {
            startLolClientIntegration();
        }
    });

    const [showSettings, setShowSettings] = createSignal(false);
    const [showFAQ, setShowFAQ] = createSignal(false);
    const [showDownloadModal, setShowDownloadModal] = createSignal(false);

    const timeAgo = () =>
        dataset()
            ? formatDistance(new Date(dataset()!.date), new Date(), {
                  addSuffix: true,
                  locale: config.language === "zh_CN" ? zhCN : undefined,
              })
            : "";

    const MainView = () => {
        return (
            <div
                class="bg-[#101010] flex-1 overflow-auto overflow-x-hidden h-full flex flex-col"
                style={{
                    "scroll-behavior": "smooth",
                }}
            >
                <Switch>
                    <Match when={isError()}>
                        <div class="flex justify-center items-center h-full text-2xl text-red-500">
                            {t(config, "unexpectedError")}
                        </div>
                    </Match>
                    <Match when={!isLoaded()}>
                        <div class="flex justify-center items-center h-full text-2xl">
                            <LoadingIcon class="animate-spin h-10 w-10" />
                        </div>
                    </Match>
                    <Match when={isLoaded()}>
                        <Show when={showAnalysisPick() && analysisPick()}>
                            {(pick) => (
                                <Dialog
                                    open={showAnalysisPick()}
                                    onOpenChange={(open) => {
                                        if (!open) setAnalysisPick(undefined);
                                    }}
                                >
                                    <ChampionDraftAnalysisDialog
                                        championKey={pick().championKey}
                                        team={pick().team}
                                        openChampionDraftAnalysisModal={(
                                            team,
                                            championKey,
                                        ) =>
                                            setAnalysisPick({
                                                team,
                                                championKey,
                                            })
                                        }
                                    />
                                </Dialog>
                            )}
                        </Show>
                        <div class="flex flex-col min-h-full flex-1">
                            <ViewTabs
                                tabs={viewTabs()}
                                selected={currentDraftView().type}
                                onChange={(type) =>
                                    setCurrentDraftView({ type })
                                }
                                class="hidden lg:block xl:px-8"
                            />
                            <Switch>
                                <Match
                                    when={currentDraftView().type == "draft"}
                                >
                                    <div class="py-3 lg:py-5 px-4 xl:px-8 h-full overflow-y-hidden flex flex-col">
                                        <MobileTeamStrip />
                                        <div class="mb-4 flex gap-4">
                                            <Search />
                                            <div class="hidden lg:flex">
                                                <TeamSelector />
                                            </div>
                                            <RoleFilter class="hidden lg:inline-flex" />
                                            <div class="hidden lg:inline-flex gap-3">
                                                <FilterMenu />
                                                <Show when={isDesktop}>
                                                    <AnalyzeHoverToggle />
                                                </Show>
                                            </div>
                                        </div>
                                        <div class="flex justify-end mb-4 gap-4 lg:hidden">
                                            <RoleFilter class="w-full" />
                                            <FilterMenu />
                                            <AnalyzeHoverToggle />
                                        </div>
                                        <Show
                                            when={isBanning()}
                                            fallback={<DraftTable />}
                                        >
                                            <BanTable />
                                        </Show>
                                    </div>
                                </Match>
                                <Match
                                    when={
                                        currentDraftView().type === "analysis"
                                    }
                                >
                                    <div class="py-5 px-4 xl:px-8 h-full overflow-y-auto">
                                        <AnalysisView />
                                    </div>
                                </Match>
                                <Match
                                    when={currentDraftView().type === "builds"}
                                >
                                    <BuildsView />
                                </Match>
                            </Switch>
                        </div>
                    </Match>
                </Switch>
            </div>
        );
    };

    const viewTabs = () =>
        [
            { label: t(config, "draft"), value: "draft" },
            { label: t(config, "draftAnalysis"), value: "analysis" },
            ...(config.enableBetaFeatures
                ? ([{ label: t(config, "builds"), value: "builds" }] as const)
                : []),
        ] as const;

    return (
        <div
            class="h-screen flex flex-col"
            style={{
                height: "calc(var(--vh, 1vh) * 100)",
            }}
        >
            <UpdateDialog />
            <Dialog open={showFAQ()} onOpenChange={setShowFAQ}>
                <FAQDialog />
            </Dialog>
            <header class="bg-primary px-1 py-0 border-b border-neutral-700 flex justify-between">
                <h1 class="text-4xl sm:text-5xl mr-2 ml-1 mt-1 mb-[0.4rem] font-semibold tracking-wide">
                    DRAFTGAP
                </h1>
                <div class="flex items-center gap-4">
                    <div class="text-xs text-neutral-400 hidden md:flex flex-col text-right uppercase">
                        <span>
                            {t(config, "patch", {
                                version: formatPatch(dataset()?.version),
                            })}
                        </span>
                        <span>
                            {t(config, "lastUpdated", { time: timeAgo() })}
                        </span>
                    </div>
                    <Dialog
                        open={showDownloadModal()}
                        onOpenChange={setShowDownloadModal}
                    >
                        <DesktopAppDialog open={showDownloadModal()} />
                    </Dialog>
                    <LolClientStatusBadge
                        setShowDownloadModal={setShowDownloadModal}
                    />
                    <div class="flex gap-1">
                        <LanguageDropdownMenu />
                        <Dialog
                            open={showSettings()}
                            onOpenChange={setShowSettings}
                        >
                            <DialogTrigger
                                class={cn(
                                    buttonVariants({
                                        variant: "transparent",
                                    }),
                                    "px-1 py-2",
                                )}
                            >
                                <Icon path={cog_6Tooth} class="w-7" />
                            </DialogTrigger>
                            <SettingsDialog />
                        </Dialog>
                        <OptionsDropdownMenu
                            setShowSettings={setShowSettings}
                            setShowFAQ={setShowFAQ}
                        />
                    </div>
                </div>
            </header>
            <Show
                when={isMobileLayout()}
                fallback={
                    <main
                        class="h-full grid overflow-hidden"
                        style={{
                            "grid-template-columns": "1fr 4fr 1fr",
                            "grid-template-rows": "100%",
                        }}
                    >
                        <TeamSidebar team="ally" />

                        <MainView />

                        <TeamSidebar team="opponent" />
                    </main>
                }
            >
                <main class="h-full overflow-hidden">
                    <MainView />
                </main>
                <nav class="bg-primary border-t border-neutral-700 flex">
                    <For each={viewTabs()}>
                        {(tab) => (
                            <button
                                class="flex-1 py-3 uppercase font-semibold text-neutral-500"
                                classList={{
                                    "text-neutral-50!":
                                        currentDraftView().type === tab.value,
                                }}
                                onClick={() =>
                                    setCurrentDraftView({ type: tab.value })
                                }
                            >
                                {tab.value === "analysis"
                                    ? t(config, "analysis")
                                    : tab.label}
                            </button>
                        )}
                    </For>
                </nav>
            </Show>
        </div>
    );
};

export default App;
