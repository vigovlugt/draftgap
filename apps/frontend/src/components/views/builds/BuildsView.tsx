import { Show } from "solid-js";
import { Team } from "@draftgap/core/src/models/Team";
import { ViewTabs } from "../../common/ViewTabs";
import { getPickedChampionKey, useDraft } from "../../../contexts/DraftContext";
import { overflowEllipsis } from "../../../utils/strings";
import { BuildView } from "./BuildView";
import { useBuild } from "../../../contexts/BuildContext";
import { useDataset } from "../../../contexts/DatasetContext";
import { Dialog } from "../../common/Dialog";
import { BuildAnalysisDialog } from "../../dialogs/BuildAnalysisDialog";
import { useUser } from "../../../contexts/UserContext";
import { championName, t } from "../../../utils/i18n";

export const BuildsViewTabs = (props: { team: Team }) => {
    const { allyTeam, opponentTeam } = useDraft();
    const { dataset } = useDataset();
    const { buildPick, setBuildPick } = useBuild();
    const { config } = useUser();

    const team = () => (props.team === "ally" ? allyTeam : opponentTeam);

    return (
        <ViewTabs
            tabs={new Array(5)
                .fill(null)
                .map((_, i) => i)
                .filter((i) => getPickedChampionKey(team()[i]) !== undefined)
                .map((i) => ({
                    value: { team: props.team, index: i },
                    label: overflowEllipsis(
                        championName(
                            dataset()!.championData[team()[i].championKey!],
                            config,
                        ),
                        10,
                    ),
                }))}
            selected={buildPick()}
            onChange={setBuildPick}
            equals={(a, b) => a?.team === b?.team && a?.index === b?.index}
            class="w-auto! border-b-0!"
        />
    );
};

export const BuildsView = () => {
    const {
        buildPick,
        selectedEntity,
        setSelectedEntity,
        showSelectedEntity,
        buildAnalysisResult,
    } = useBuild();
    const { config } = useUser();

    return (
        <>
            <div class="flex justify-between bg-primary xl:px-8 border-b border-neutral-700">
                <BuildsViewTabs team="ally" />
                <BuildsViewTabs team="opponent" />
            </div>
            <div class="py-5 px-4 xl:px-8 h-full overflow-y-auto">
                <Show
                    when={buildPick()}
                    fallback={
                        <div class="text-neutral-500 text-2xl text-center grid place-items-center h-full">
                            {t(config, "selectChampionToViewBuild")}
                        </div>
                    }
                >
                    <BuildView />
                </Show>
            </div>
            <Show
                when={selectedEntity() !== undefined && buildAnalysisResult()}
            >
                <Dialog
                    open={showSelectedEntity()}
                    onOpenChange={() => setSelectedEntity(undefined)}
                >
                    <BuildAnalysisDialog />
                </Dialog>
            </Show>
        </>
    );
};
