<script lang="ts">
    import {
        userStorage,
        guessesStorage,
        chatStorage,
        gameStorage
    } from "@/lib/storage";
    import type { GameJSON, GuessesJSON } from "@/lib/game";
    import type { UserJSON } from "@/lib/user";
    import { sendMessage, type ChatMessageData } from "@/lib/message";

    let { seedToken } = $props();
    const DEFAULT_ROUND_COUNT = 5;
    const RECENT_MESSAGE_LIMIT = 5;
    const RECENT_MESSAGE_TIME = 10;
    let game = $state<GameJSON | null>(null);
    let guesses = $state<GuessesJSON | null>(null);
    let chat = $state<ChatMessageData[] | null>(null);
    let userInfo = $state<UserJSON | null>(null);
    let keybinds = $state<any | null>(null);
    let removedUI = $state(false);
    let now = $state((performance.timeOrigin + performance.now()) / 1000);

    onMount(async () => {userInfo = await userStorage.read();});
    $effect(() => {
        if (!userInfo?.id) return;
        keybinds = JSON.parse(window.localStorage.getItem(`__GEOGUESSR_KEY_BINDINGS__${userInfo.id}`) ?? 'null');
    });

    $effect(() => {return gameStorage.watch((g) => {game = g;}, seedToken); });
    $effect(() => {return guessesStorage.watch((g) => {guesses = g;}, seedToken);});
    $effect(() => {return chatStorage.watch((c) => {chat = c;}, seedToken);});

    $effect(() => {
        const interval = setInterval(() => {
            now = (performance.timeOrigin + performance.now()) / 1000;
        }, 43);
        return () => clearInterval(interval);
    });

    let startTime = $derived(game?.startTime ?? undefined);
    let timer = $derived(startTime ? now - startTime : 0);
    let timerSeconds = $derived(Math.floor(timer));
    let minutes = $derived(Math.floor(timerSeconds / 60));
    let seconds = $derived((timer % 60).toFixed(2));
    let formatted = $derived(
        `${minutes.toString().padStart(1, "0")}:${seconds.toString().padStart(5, "0")}`,
    );
    $effect(() => {
        if (!removedUI && timer) {
            const el = document.querySelector<HTMLElement>('[data-qa="toggle-hide-game-hud"]')
            if (!el) return;
            el.remove();
            removedUI = true;
        }
    });
    let countDown = $derived(timer < 0 ? Math.floor(-timer) : null);

    let gameStarted = $derived(!!game && startTime && now > startTime);
    let lastGuessTime = $derived(guesses?.lastGuessTime ?? undefined);
    let roundTimer = $derived(
        lastGuessTime ? Math.max(0, now - lastGuessTime) : 0,
    );
    let roundMinutes = $derived(Math.floor(roundTimer / 60));
    let roundSeconds = $derived(Math.floor(roundTimer % 60));
    let roundFormatted = $derived(
        `${roundMinutes.toString().padStart(1, "0")}:${roundSeconds.toString().padStart(2, "0")}`,
    );

    let opponentCurrentRound = $derived(game?.opponentCurrentRound ?? 0);
    let opponentInfo = $derived(game?.opponentInfo ?? undefined);
    let opponentName = $derived(opponentInfo?.name ?? "");
    let opponentIcon = $derived(
        opponentInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${opponentInfo?.icon}`
            : "",
    );

    let userIcon = $derived(
        userInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${userInfo?.icon}`
            : "",
    );
    let currentRound = $derived(guesses?.currentRound ?? 0);
    let roundCount = $derived(game?.roundCount ?? DEFAULT_ROUND_COUNT);
    let roundTimes = $derived(guesses?.roundTimes ?? Array(roundCount).fill(0));
    let formattedRoundTimes = $derived(
        roundTimes.map((t) => {
            const minutes = Math.floor(t / 60);
            const seconds = Math.floor(t % 60);
            return `${minutes.toString().padStart(1, "0")}:${seconds.toString().padStart(2, "0")}`;
        }),
    );
    let roundScores = $derived(guesses?.scores ?? []);
    let playerRounds = $derived(
        [...Array(roundCount).keys()].map((i) =>
            currentRound > i
                ? roundScores?.[i] !== 5000
                    ? "missed"
                    : "finished"
                : currentRound === i
                  ? "current"
                  : "upcoming",
        ),
    );
    let playerTimes = $derived(
        [...Array(roundCount).keys()].map((i) =>
            currentRound > i
                ? formattedRoundTimes[i]
                : currentRound === i
                  ? roundFormatted
                  : "",
        ),
    );
    let opponentScores = $derived(game?.opponentScores ?? []);
    let opponentRounds = $derived(
        [...Array(roundCount).keys()].map((i) =>
            opponentCurrentRound > i
                ? opponentScores?.[i] !== 5000
                    ? "missed"
                    : "finished"
                : opponentCurrentRound === i
                  ? "current"
                  : "upcoming",
        ),
    );
    let continued = $state(false);
    let gameFinished = $derived(game?.status === "finished");
    let endScreen = $derived(!continued && gameFinished)
    let lost = $derived(gameFinished && game?.winner && game?.winner !== userInfo?.id);
    let won = $derived(gameFinished && game?.winner && game?.winner === userInfo?.id);
    let draw = $derived(gameFinished && !game?.winner);
    let message = $derived(won ? "YOU WIN" : lost ? "YOU LOSE" : draw ? "DRAW" : "");
    let info = $derived(
        won ? "Congratulations!" : lost ? "Better luck next time!" : draw ? "Fair play" : "",
    );
    let timerEnd = $state<string | null>(null);
    $effect(() => {
        if (timerEnd === null && currentRound === roundCount) {
            timerEnd = formatted;
        }
    });
    let finalTimer = $derived(timerEnd ?? formatted);

    let chatMessages = $derived(chat ? chat : [])
    let chatActive = $state(false);
    let recentMessages = $derived(chatMessages.filter((msg) => timerSeconds - msg.time <= RECENT_MESSAGE_TIME).slice(-RECENT_MESSAGE_LIMIT));
    let visibleMessages = $derived(chatActive ? chatMessages : recentMessages);
    let chatEl = $state<HTMLElement>();
    let inputEl = $state<HTMLElement>();
    let chatInput = $state("");
    let hasVotedDraw = $state(false)
    $effect(() => {if (gameFinished && !hasVotedDraw) hasVotedDraw = true;});

    async function openChat() {
        chatActive = true;
        await tick();
        inputEl?.focus();
    }

    async function handleDrawVote() {
        if (hasVotedDraw || !userInfo?.id) return;
        const { success, msg } = await sendMessage("drawVote", { seedToken });
        if (!success) console.error(msg); else hasVotedDraw = true;
    }

    function onPointerDown(e: PointerEvent) {
        if (!gameStarted) e.preventDefault();
        if (chatActive && chatEl && !e.composedPath().includes(chatEl)) chatActive = false;
    }

    function onKeyDown(e: KeyboardEvent) {
        const chatKey = keybinds?.bindings?.openChat ?? "Enter";
        if (!chatActive && e.code == chatKey) {
            e.preventDefault();
            openChat();
        }
    }
    
    async function handleChatInput(key: string) {
        switch (key) {
            case "Escape":
                chatActive = false;
                break;
            case "Enter":
                if (!userInfo?.id || !chatInput || !chatInput.trim()) return;
                const chatData: ChatMessageData = { playerId: userInfo.id, msgType: "text", content: chatInput, time: timer };
                const { success, msg } = await sendMessage("chat", { seedToken, chatData });
                if (!success) console.error(msg);
                chatInput = "";
                break;
        }
    }

    function animateGuess(rounds: HTMLElement, initialRound: number) {
        let currentRound = initialRound;

        async function runAnimation() {
            await tick();
            const finished = rounds.querySelectorAll(
                ".ggsr_round[data-status='finished'], .ggsr_round[data-status='missed']",
            );
            const prev = finished[finished.length - 1];
            const current = rounds.querySelector(
                `.ggsr_round[data-status='current']`,
            );
            if (!prev || !current) return;
            const icon = rounds.querySelector("img");
            const info = rounds.querySelector(".ggsr_player_info");
            const all = [rounds, prev, icon, info, current];
            all.forEach((el) => {
                el?.getAnimations().forEach((animation) => animation.cancel());
            });
            const oldColor = "var(--ds-color-yellow-50)";
            const newColor =
                prev.getAttribute("data-status") === "finished"
                    ? "var(--ds-color-green-70)"
                    : "var(--ds-color-red-70)";
            const holdOldColorPrev = prev.animate(
                [{ backgroundColor: oldColor }, { backgroundColor: oldColor }],
                { duration: 400, fill: "forwards" },
            );
            const oldColor2 =
                "linear-gradient(to bottom, oklch(from var(--ds-color-black-100) l c h/25%) 0, oklch(from var(--ds-color-black-100) l c h/15%) 2rem)";
            const holdOldColorCurrent = current.animate(
                [
                    { backgroundColor: oldColor2 },
                    { backgroundColor: oldColor2 },
                ],
                { duration: 1000, fill: "forwards" },
            );

            const start: (Animation | undefined)[] = [
                rounds.animate([{ height: "3.2em" }], {
                    duration: 400,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate(
                    [{ width: "calc(1.5 * 100%/var(--round-count))" }],
                    { duration: 400, easing: "ease-in-out", fill: "forwards" },
                ),
                icon?.animate(
                    [{ width: "2.5em", transform: "translateX(-10%)" }],
                    { duration: 400, easing: "ease-in-out", fill: "forwards" },
                ),
                info?.animate([{ width: "3.5em" }], {
                    duration: 400,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate([{ transform: "translateY(10%)" }], {
                    delay: 400,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate(
                    [
                        { backgroundColor: oldColor },
                        { backgroundColor: newColor },
                    ],
                    {
                        delay: 600,
                        duration: 300,
                        easing: "ease-out",
                        fill: "forwards",
                    },
                ),
            ];
            await Promise.all(start.map((animation) => animation?.finished));
            holdOldColorPrev?.cancel();

            await prev.animate([{ transform: "translateY(0%)" }], {
                duration: 100,
                easing: "ease-in-out",
                fill: "forwards",
            })?.finished;

            const end: (Animation | undefined)[] = [
                rounds.animate([{ height: "2em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                icon?.animate([{ width: "1.5em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                info?.animate([{ width: "5em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                current.animate(
                    [
                        { backgroundColor: oldColor2 },
                        { backgroundColor: "var(--ds-color-yellow-50)" },
                    ],
                    {
                        delay: 200,
                        duration: 400,
                        easing: "ease-in-out",
                        fill: "forwards",
                    },
                ),
                prev.animate([{ width: "calc(100%/var(--round-count))" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
            ];
            await Promise.all(end.map((animation) => animation?.finished));
            holdOldColorCurrent?.cancel();
            all.forEach((el) => el?.getAnimations().forEach((a) => a.cancel()));
        }
        return {
            update(newRound: number) {
                if (newRound > currentRound) {
                    currentRound = newRound;
                    runAnimation();
                }
            },
        };
    }
</script>

<svelte:window onpointerdowncapture={onPointerDown} onkeydowncapture={onKeyDown} />

{#if endScreen}
    <div class="ggsr_end_overlay" class:ggsr_win_overlay={won} class:ggsr_lose_overlay={lost} class:ggsr_draw_overlay={draw}>
        <div class="ggsr_end_overlay_content">
            <div class="ggsr_end_overlay_message">
                <p class="ggsr_end_overlay_message_main">{message}</p>
                <p class="ggsr_end_overlay_message_info">{info}</p>
            </div>
            <div class="ggsr_end_overlay_buttons">
                <button
                    class="ggsr_button"
                    onclick={() => {
                        continued = true;
                    }}><p class="ggsr_button_text">CONTINUE</p></button
                >
                <!-- <button class="ggsr_button">
                    <p class="ggsr_button_text">RESULTS</p>
                </button> -->
            </div>
        </div>
    </div>
{/if}
<aside class="ggsr_chat">
    <div class="ggsr_chat_container">
        <div class="ggsr_chat_log">
            <div class="ggsr_chat_log_root" class:ggsr_active={chatActive}>
                <div class="ggsr_chat_scroll_container">
                    {#each [...visibleMessages].reverse() as message, index (index)}
                    <div class="ggsr_message_container" class:ggsr_self={message.playerId === userInfo?.id}>
                        <div class="ggsr_message_icon">
                            <img
                                class="ggsr_message_icon_img"
                                alt=""
                                loading="lazy"
                                decoding="async"
                                src="{message.playerId === userInfo?.id ? userIcon : opponentIcon}"
                            />
                        </div>
                        <div class="ggsr_message_content">
                            <span class="ggsr_message_name">{message.playerId === userInfo?.id ? "You" : opponentName}</span>
                            <span class="ggsr_message_text" class:ggsr_notification={message.msgType == "notification"}>
                                {#if message.msgType == "notification"}
                                    <span class="ggsr_notification_icon">ℹ</span>
                                {/if}
                                    {message.content}
                            </span>
                        </div>
                    </div>
                    {/each}
                </div>
            </div>
        </div>
        <div class="ggsr_chat_input" bind:this={chatEl}>
            <div class="ggsr_chat_input_root" class:ggsr_active={chatActive}>
                <button class="ggsr_chat_collapsed_button" class:ggsr_hidden={chatActive} onclick={openChat}>
                    <img
                        class="ggsr_chat_icon"
                        alt=""
                        width="24"
                        height="24"
                        loading="lazy"
                        decoding="async"
                        src="/static/_start/chat-and-emote-icon-BSl9qY05.svg"
                    />
                </button>
                <div class="ggsr_chat_input_container">
                    <div class="ggsr_text_input_container">
                        <input class="ggsr_text_input" bind:this={inputEl} bind:value={chatInput} type="text"
                                placeholder="Type a message..." onkeydown={(e) => handleChatInput(e.key)}
                        />
                    </div>
                </div>
                <div class="ggsr_chat_actions">
                    {#if gameStarted}
                        {#if !hasVotedDraw}<button title="Draw vote" class="ggsr_chat_action_button" onclick={handleDrawVote}>Draw vote</button>{/if}
                        <!-- <button title="Seed change" class="ggsr_chat_action_button">Seed change</button> -->
                    {/if}
                </div>
            </div>
        </div>
    </div>
</aside>
{#if !gameStarted}
<div class="ggsr_start_screen">
    <div class="ggsr_start_header">
        <div class="ggsr_title">GGSR DUELS</div>
        <div class="ggsr_opponent-info">
            Your opponent is <img class="opponent-icon" src="{opponentIcon}" alt=""/>{opponentName}
        </div>
    </div>
    <div class="ggsr_timer">
        {countDown === 0 ? 'GOOD LUCK!' : countDown ?? ''}
    </div>
</div>
{:else}
    <div class="ggsr_match_container" style:--round-count={roundCount}>
        <div class="ggsr_top_info" style="">
            <span class="ggsr_match_info" style="text-align: left;"
                >⚔️GGSR Duels</span
            >
            <span
                class="ggsr_match_info"
                style="text-align: right; justify-content: right; gap: 0.5em;"
                >VS
                <img
                    alt="[]"
                    src={opponentIcon}
                    style="border-radius: 100%; width: 1.6em; vertical-align: middle;"
                />{opponentName}</span
            >
        </div>
        <div class="ggsr_rounds_container">
            <div style="display: inline-block; width: {6 + 4 * roundCount}em;">
                <div class="ggsr_player_rounds" style="height: 3.2em;">
                    <div class="ggsr_player_info" style="width: 3.5em;">
                        <img
                            alt="You"
                            src={userIcon}
                            style="border-radius: 100%; width: 2.5em;"
                        />
                    </div>
                    <ul class="ggsr_rounds_list" style="width: 100%;">
                        {#each playerRounds as round, index (index)}
                            <li class="ggsr_round" data-status={round}>
                                {playerTimes[index]}
                            </li>
                        {/each}
                    </ul>
                </div>
                <div
                    class="ggsr_player_rounds ggsr_opponent_rounds"
                    use:animateGuess={opponentCurrentRound}
                >
                    <div class="ggsr_player_info ggsr_opponent_info">
                        <img
                            class="ggsr_opponent_icon"
                            alt="Opp"
                            src={opponentIcon}
                        />
                    </div>
                    <ul class="ggsr_rounds_list">
                        {#each opponentRounds as round, index (index)}
                            <li
                                class="ggsr_round ggsr_opponent_round"
                                data-status={round}
                            ></li>
                        {/each}
                    </ul>
                </div>
            </div>
            <div class="ggsr_timer_total">
                {finalTimer}
            </div>
        </div>
    </div>
{/if}

<style>
    .ggsr_notification {
        font-style: italic;
        color:rgb(200, 200, 200);
    }
    .ggsr_notification_icon {
        margin-right: 0.5em;
        width: 1.2em;
        height: 1.2em;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        border-radius: 100%;
        color: white;
        font-weight: bold;
        background: rgba(0, 0, 0, 0.4);
        border: 2px solid white;
    }
    .ggsr_start_header {
        display: flex;
        top: 2em;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        position:absolute;
    }
    .ggsr_title {
        font-size: 8em;
        font-weight:800;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    }
    .ggsr_timer {
        font-size: 10em;
        text-align: center;
    }
    .opponent-icon {
        width: 2em;
        height: 2em;
        vertical-align: middle;
        border-radius: 100%;
        margin-right: 0.2em;
        margin-left: 0.5em;
    }
    .ggsr_start_screen {
        position: absolute;
        z-index: 100;
        background: linear-gradient( 180deg, var(--ds-color-purple-100) 0%, var(--ds-color-black-100) 100% );
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
    }
    .ggsr_chat {
        --ggsr-chat-bottom: min(80%, max(365px, 50%));
        z-index: 1000;
        height: 100%;
        display: flex;
        pointer-events: none;
        position: absolute;
        align-items: flex-end;
        z-index: 101;
        bottom: var(--ggsr-chat-bottom);
    }
    .ggsr_chat_container {
        align-items: flex-start;
        pointer-events: none;
        width: min-content;
        max-width: 100svw;
        min-height: 0;
        height: calc(min(100% - var(--ggsr-chat-bottom), 20em));
        display: flex;
        flex-direction: column;
    }
    .ggsr_chat_log {
        border-top-left-radius: 2rem;
        border-top-right-radius: 2rem;
        height: 100%;
        width: 100%;
        min-height: 50%;
        max-height: none;
        padding: .5rem;
        flex: none;
        align-self: flex-end;
        padding-bottom: 0;
    }
    .ggsr_chat_log_root {
        border-radius: 1.5rem;
        width: 100%;
        height: 100%;
        transition: opacity .2s;
        pointer-events: none;
    }
    .ggsr_chat_scroll_container {
        width: 100%;
        height: 100%;
        max-height: 100%;
        padding: .75rem;
        scrollbar-width: none;
        -webkit-mask-image: linear-gradient(to bottom, transparent, black .75rem, black .75rem, transparent);
        mask-image: linear-gradient(to bottom, transparent, black .75rem, black calc(100% - .75rem), transparent);
        flex-direction: column-reverse;
        justify-content: flex-start;
        overscroll-behavior: contain;
        display: flex;
        bottom: 0;
        overflow-y: hidden;
    }
    .ggsr_chat_log_root.ggsr_active .ggsr_chat_scroll_container {
        overflow-y: scroll;
        pointer-events: auto;
    }
    .ggsr_chat_log_root.ggsr_active {
        opacity: 1;
        pointer-events: auto;
    }
    .ggsr_chat_input {
        border-bottom-left-radius: 2rem;
        border-bottom-right-radius: 2rem;
        padding: 0.5rem;
        padding-top: 0;
    }
    .ggsr_chat_input_root {
        width: 22rem;
        background: 0 0;
        border-radius: 1.625rem;
        padding: .5rem;
        transition: background-color .2s ease-out,box-shadow .2s ease-out;
        position: relative;
    }
    .ggsr_chat_input_root.ggsr_active {
        backdrop-filter: blur(.3125rem);
        background: var(--ds-color-black-80);
        box-shadow: 0 16px 28px #0009;
    }
    .ggsr_chat_input_root:not(.ggsr_active) .ggsr_chat_input_container,
    .ggsr_chat_input_root:not(.ggsr_active) .ggsr_chat_actions { display: none; }
    .ggsr_chat_actions {
        pointer-events: all;
        align-items: center;
        gap: .375rem;
        padding: .5rem 0 .25rem;
        display: flex;
    }
    .ggsr_chat_action_button {
        color: var(--ds-color-white-60);
        transition: background .15s, color .15s;
        height: 2rem;
        font-size: var(--font-size-12);
        text-transform: uppercase;
        cursor: pointer;
        background: 0 0;
        border: 0;
        border-radius: 4.875rem;
        align-items: center;
        gap: .375rem;
        padding: 0 .75rem;
        font-style: italic;
        font-weight: 700;
        display: flex;
    }
    .ggsr_chat_action_button:hover {
        color: var(--ds-color-white-100);
        background: var(--ds-color-white-10);
    }
    .ggsr_chat_input_container {
        background: var(--ds-color-black-100);
        pointer-events: all;
        min-width: 2.5rem;
        height: 2.5rem;
        box-shadow: 0 0 0 2px var(--ds-color-brand-50);
        border-radius: 1.25rem;
        justify-content: center;
        align-items: center;
        width: 100%;
        display: inline-flex;
        position: relative;
    }
    .ggsr_text_input_container {
        width: 21rem;
        align-items: center;
        height: 100%;
        padding: 0 1rem;
        display: flex;
    }
    .ggsr_text_input {
        height: 100%;
        background: var(--ds-color-black-100);
        color: var(--ds-color-white-100);
        font-family: var(--default-font);
        border: 0;
        flex-grow: 1;
    }
    .ggsr_chat_collapsed_button {
        background: var(--ds-color-black-60);
        cursor: pointer;
        min-width: 2.5rem;
        height: 2.5rem;
        border-radius: 1.25rem;
        align-items: center;
        display: inline-flex;
        position: relative;
        pointer-events: auto;
    }
    .ggsr_chat_collapsed_button:hover {
        background-color: #000c;
    }
    .ggsr_chat_icon {
        pointer-events: none;
        box-sizing: content-box;
        padding: .5rem;
    }
    .ggsr_message_container {
        background: linear-gradient(to right, #000c, transparent);
        font-weight: 700;
        transition: opacity .3s ease-out;
        padding: .25rem;
        margin: .125rem;
        border-radius: 1rem;
        align-items: center;
        display: flex;
    }
    .ggsr_message_container.ggsr_self {
        background: linear-gradient(to right, #433286cc, transparent);
    }
    .ggsr_message_icon {
        width: 1.5rem;
        height: 1.5rem;
        min-width: 1.5rem;
        margin-right: .5rem;
        overflow: hidden;
        box-shadow: 1px 1px 24px var(--ds-color-black-40);
        text-shadow: .0625rem .0625rem var(--ds-color-black-100);
        border-radius: 50%;
        position: relative;
    }
    .ggsr_message_icon_img {
        border-radius: 50%;
        object-fit: contain;
        width: 100%;
        height: 100%;
        position: absolute;
        inset: 0;
    }
    .ggsr_message_content {
        overflow-wrap: anywhere;
        word-break: normal;
        line-height: 1.25rem;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.408);
    }
    .ggsr_message_name {
        margin-right: .25rem;
        color: #cfcfcf;
        text-transform: uppercase;
        font-weight: 400;
        font-size: .6875rem;
        letter-spacing: .03125;
        white-space: nowrap;
        text-overflow: ellipsis;
        max-width: 6rem;
        vertical-align: middle;
        display: inline-block;
        overflow: hidden;
    }
    .ggsr_message_text {
        margin: 0 .25rem;
        font-size: .75rem;
    }
    .ggsr_match_container {
        position: absolute;
        display: flex;
        flex-direction: column;
        left: auto;
        border-radius: 0.75rem;
        background: var(--ds-color-purple-90);
        box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.5);
        top: 1rem;
        right: 1rem;
        z-index: 2000;
        pointer-events: none;
    }
    .ggsr_rounds_container {
        display: flex;
        height: fit-content;
        padding: 0.8em;
        padding-right: 0;
    }
    .ggsr_top_info {
        align-items: center;
        display: inline-flex;
        position: relative;
        height: 2.5rem;
        border-bottom: 0.0625rem solid var(--ds-color-purple-80);
    }
    .ggsr_match_info {
        position: absolute;
        left: 0;
        right: 0;
        font-size: medium;
        box-sizing: border-box;
        padding: 0 1rem;
        overflow: hidden;
        font-style: italic;
        font-weight: 700;
        white-space: nowrap;
        text-overflow: ellipsis;
        display: inline-flex;
        align-items: center;
        color: var(--ds-color-white-100);
    }
    .ggsr_player_rounds {
        display: flex;
        align-items: center;
    }
    .ggsr_player_info {
        position: relative;
        display: flex;
        height: 100%;
        align-items: center;
        margin-left: 0.25em;
        justify-content: center;
    }
    .ggsr_rounds_list {
        gap: 0.1em;
        transform: skew(-10deg, 0);
        height: 100%;
        width: 100%;
        padding: 0.5em 0;
        margin-left: 0.25em;
        display: inline-flex;
    }
    .ggsr_round {
        box-shadow:
            0 calc(0.625 * var(--surface-unit, 1rem))
                calc(1.25 * var(--surface-unit, 1rem)) 0 rgba(0, 0, 0, 0.15)
                inset,
            0 calc(-0.0625 * var(--surface-unit, 1rem))
                calc(0.0625 * var(--surface-unit, 1rem)) 0 rgba(0, 0, 0, 0.55),
            0 calc(0.0625 * var(--surface-unit, 1rem))
                calc(0.0625 * var(--surface-unit, 1rem)) 0
                var(--ds-color-white-10);
        border: white;
        border-width: 5px;
        inset: 0;
        display: inline-flex;
        font-variant-numeric: tabular-nums;
        align-items: center;
        font-size: 1rem;
        width: calc(100% / var(--round-count));
        justify-content: center;
        height: 100%;
        border-radius: 0.3em;
        text-shadow:
            1px 2px 2px #4a23999d,
            0 1px 0 rgba(24, 24, 77, 0.941);
    }
    .ggsr_round[data-status="current"] {
        background-color: var(--ds-color-yellow-50);
    }
    .ggsr_round[data-status="finished"] {
        background-color: var(--ds-color-green-70);
    }
    .ggsr_round[data-status="missed"] {
        background-color: var(--ds-color-red-70);
    }
    .ggsr_round[data-status="upcoming"] {
        background-color: linear-gradient(
            to bottom,
            oklch(from var(--ds-color-black-100) l c h/25%) 0,
            oklch(from var(--ds-color-black-100) l c h/15%) 2rem
        );
    }
    .ggsr_timer_total {
        position: relative;
        translate: none;
        width: 5em;
        align-items: center;
        display: inline-flex;
        justify-content: center;
        font-size: xx-large;
        font-variant-numeric: tabular-nums;
        text-align: center;
        font-style: italic;
        font-weight: 700;
        color: var(--ds-color-white-100);
        text-shadow:
            0 0 0.625rem var(--ds-color-brand-70),
            0 0 0.625rem var(--ds-color-brand-70);
    }
    .ggsr_button {
        background-color: var(--ds-color-black-80);
        color: var(--ds-color-white-100);
        border: none;
        border-radius: 1rem;
        cursor: pointer;
        font-weight: 700;
        line-height: 1;
        width: 10em;
        height: 3em;
        transition: background-color 0.3s ease;
        container-type: size;
    }
    .ggsr_button_text {
        font-size: 50cqh;
        line-height: 1;
    }
    .ggsr_button:hover {
        background-color: var(--ds-color-black-100);
    }
    .ggsr_end_overlay {
        z-index: 10000;
        display: flex;
        position: absolute;
        align-items: center;
        justify-content: center;
        height: 100%;
        width: 100%;
        opacity: 0.9;
    }
    .ggsr_win_overlay {
        background: linear-gradient(
            30deg,
            var(--ds-color-green-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_lose_overlay {
        background: linear-gradient(
            30deg,
            var(--ds-color-red-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_draw_overlay {
        background: linear-gradient(
            30deg,
            var(--ds-color-yellow-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_end_overlay_content {
        width: 100%;
        height: 50%;
        align-items: center;
        display: flex;
        justify-content: center;
        flex-direction: column;
    }
    .ggsr_end_overlay_message {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        container-type: size;
    }
    .ggsr_end_overlay_message_main {
        font-size: 50cqh;
        line-height: 1;
        font-weight: 700;
    }
    .ggsr_end_overlay_message_info {
        font-size: 10cqh;
        line-height: 1;
        font-weight: 700;
    }
    .ggsr_end_overlay_buttons {
        width: 100%;
        height: 20%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10%;
    }
    .ggsr_opponent_icon {
        border-radius: 100%;
        width: 1.5em;
    }
    .ggsr_opponent_info {
        width: 5em;
        justify-content: right;
        transition: all 0.5s ease;
    }
    .ggsr_opponent_rounds {
        height: 2em;
    }
    .ggsr_hidden {
        display: none;
    }
</style>
