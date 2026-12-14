import { Icon } from "solid-heroicons";
import { ellipsisVertical } from "solid-heroicons/outline";
import { presentationChartLine, trash, user } from "solid-heroicons/solid-mini";
import {
    getPickedChampionKey,
    getVisibleChampionKey,
    useDraft,
} from "../../contexts/DraftContext";
import { Team } from "@draftgap/core/src/models/Team";
import { ROLES, Role } from "@draftgap/core/src/models/Role";
import { linkByStatsSite } from "../../utils/sites";
import { useUser } from "../../contexts/UserContext";
import { useDraftAnalysis } from "../../contexts/DraftAnalysisContext";
import { useDataset } from "../../contexts/DatasetContext";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuIcon,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "../common/DropdownMenu";
import { ContextMenuContent } from "../common/ContextMenu";
import { cn } from "../../utils/style";
import { buttonVariants } from "../common/Button";
import { For, Show } from "solid-js";
import { RoleIcon } from "../icons/roles/RoleIcon";
import { championName, t } from "../../utils/i18n";

export function PickOptions(props: { team: Team; index: number }) {
    return (
        <div class="absolute right-0 top-0 transition-opacity [@media(hover:hover)]:opacity-40 group-hover/pick:opacity-100 has-focus-visible:opacity-100 has-data-expanded:opacity-100">
            <DropdownMenu>
                <DropdownMenuTrigger>
                    <button
                        class={cn(
                            buttonVariants({ variant: "transparent" }),
                            "px-1 py-2",
                        )}
                    >
                        <Icon path={ellipsisVertical} class="h-7" />
                    </button>
                </DropdownMenuTrigger>
                <PickOptionsContent team={props.team} index={props.index} />
            </DropdownMenu>
        </div>
    );
}

export function PickOptionsContent(props: { team: Team; index: number }) {
    return (
        <DropdownMenuContent>
            <PickOptionsItems team={props.team} index={props.index} />
        </DropdownMenuContent>
    );
}

export function PickOptionsContextMenuContent(props: {
    team: Team;
    index: number;
}) {
    return (
        <ContextMenuContent>
            <PickOptionsItems team={props.team} index={props.index} />
        </ContextMenuContent>
    );
}

function PickOptionsItems(props: { team: Team; index: number }) {
    const { config } = useUser();
    const { dataset } = useDataset();
    const { pickChampion, allyTeam, opponentTeam } = useDraft();

    const { allyTeamComp, opponentTeamComp, setAnalysisPick, analyzeHovers } =
        useDraftAnalysis();

    const teamPicks = () => (props.team === "ally" ? allyTeam : opponentTeam);
    const teamComp = () =>
        props.team === "ally" ? allyTeamComp() : opponentTeamComp();

    const champion = () => {
        const key = getVisibleChampionKey(
            teamPicks()[props.index],
            analyzeHovers(),
        );
        return key ? dataset()?.championData[key] : undefined;
    };

    return (
        <>
            <DropdownMenuLabel>
                {champion()
                    ? championName(champion()!, config)
                    : t(config, "pickNumber", {
                          number: props.index + 1,
                      })}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem
                    disabled={!champion()}
                    onSelect={() =>
                        pickChampion(
                            props.team,
                            props.index,
                            undefined,
                            undefined,
                        )
                    }
                >
                    <DropdownMenuIcon path={trash} />
                    <span>{t(config, "reset")}</span>
                    <DropdownMenuShortcut>R</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!champion()} asChild>
                    <a
                        target="_blank"
                        class="flex items-center w-full"
                        href={
                            champion()
                                ? linkByStatsSite(
                                      config.defaultStatsSite,
                                      champion()!.id,
                                      [...teamComp().entries()].find(
                                          ([, value]) =>
                                              value ===
                                              teamPicks()[props.index]
                                                  .championKey,
                                      )![0] as Role,
                                  )
                                : "#"
                        }
                    >
                        <DropdownMenuIcon path={user} />
                        <span>{config.defaultStatsSite}</span>
                        <DropdownMenuShortcut>B</DropdownMenuShortcut>
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={!champion()}
                    onSelect={() =>
                        setAnalysisPick({
                            team: props.team,
                            championKey: teamPicks()[props.index].championKey!,
                        })
                    }
                >
                    <DropdownMenuIcon path={presentationChartLine} />
                    <span>{t(config, "analysis")}</span>
                    <DropdownMenuShortcut>F</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <div class="flex px-1.5 justify-around">
                    <For each={ROLES}>
                        {(role) => (
                            <button
                                class={cn(
                                    buttonVariants({
                                        variant: "transparent",
                                    }),
                                    "px-1.5 relative",
                                )}
                                onClick={() =>
                                    pickChampion(
                                        props.team,
                                        props.index,
                                        getPickedChampionKey(
                                            teamPicks()[props.index],
                                        ),
                                        role,
                                        {
                                            updateSelection: false,
                                            resetFilters: false,
                                            reportEvent: false,
                                            updateView: false,
                                        },
                                    )
                                }
                            >
                                <RoleIcon
                                    role={role}
                                    class={cn("h-6 w-6 text-neutral-500", {
                                        "text-white":
                                            teamPicks()[props.index].role ===
                                            role,
                                    })}
                                />
                                <Show
                                    when={
                                        teamPicks()[props.index].role === role
                                    }
                                >
                                    <div class="h-[3px] w-full bg-neutral-50 -bottom-1.5 absolute left-0 rounded-t-full" />
                                </Show>
                            </button>
                        )}
                    </For>
                </div>
            </DropdownMenuGroup>
        </>
    );
}
