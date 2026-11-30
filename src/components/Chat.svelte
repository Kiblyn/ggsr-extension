<script lang="ts">
    import type { ChatMessageData } from "@/lib/message.ts";
    import { sendMessage } from "@/lib/message.ts";
   let {
        seedToken,
        messages = [],
        userId,
        userIcon,
        opponentIcon,
        opponentName,
        timer,
        keybinds,
        canDrawVote,
        onDrawVote
    }: {
        seedToken: string;
        messages?: ChatMessageData[];
        userId?: string;
        userIcon: string;
        opponentIcon: string;
        opponentName: string;
        timer: number;
        keybinds: any;
        canDrawVote: boolean;
        onDrawVote: () => void;
    } = $props(); 

    const RECENT_MESSAGES_DISPLAYED = 5;
    const RECENT_MESSAGE_TIME = 10;
    const MAX_MESSAGE_LENGTH = 200;
    const MAX_RECENT_MESSAGES_SENT = 5;

    let timerSeconds = $derived(Math.floor(timer));
    let chatActive = $state(false);
    let recentMessages = $derived(messages.filter((msg) => timerSeconds - msg.time <= RECENT_MESSAGE_TIME).slice(-RECENT_MESSAGES_DISPLAYED));
    let recentMessagesSent = $derived(recentMessages.filter((msg) => msg.playerId === userId).length);
    let visibleMessages = $derived(chatActive ? messages : recentMessages);
    let chatEl = $state<HTMLElement>();
    let inputEl = $state<HTMLElement>();
    let chatInput = $state("");

    async function openChat() {
        chatActive = true;
        await tick();
        inputEl?.focus();
    }

    function onPointerDown(e: PointerEvent) {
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
                if (!userId || !chatInput || !chatInput.trim() || recentMessagesSent >= MAX_RECENT_MESSAGES_SENT) return;
                const chatData: ChatMessageData = { playerId: userId, msgType: "text", content: chatInput, time: timer };
                const { success, msg } = await sendMessage("chat", { seedToken, chatData });
                if (!success) console.error(msg);
                chatInput = "";
                break;
        }
    }
</script>

<svelte:window onpointerdowncapture={onPointerDown} onkeydowncapture={onKeyDown} />

<aside class="ggsr_chat">
    <div class="ggsr_chat_container">
        <div class="ggsr_chat_log">
            <div class="ggsr_chat_log_root" class:ggsr_active={chatActive}>
                <div class="ggsr_chat_scroll_container">
                    {#each [...visibleMessages].reverse() as message, index (index)}
                    <div class="ggsr_message_container" class:ggsr_self={message.playerId === userId}>
                        <div class="ggsr_message_icon">
                            <img
                                class="ggsr_message_icon_img"
                                alt=""
                                loading="lazy"
                                decoding="async"
                                src="{message.playerId === userId ? userIcon : opponentIcon}"
                            />
                        </div>
                        <div class="ggsr_message_content">
                            <span class="ggsr_message_name">{message.playerId === userId ? "You" : opponentName}</span>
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
                                maxlength={MAX_MESSAGE_LENGTH}
                        />
                    </div>
                </div>
                <div class="ggsr_chat_actions">
                    {#if canDrawVote}<button title="Draw vote" class="ggsr_chat_action_button" onclick={onDrawVote}>Draw vote</button>{/if}
                    <!-- <button title="Seed change" class="ggsr_chat_action_button">Seed change</button> -->
                </div>
            </div>
        </div>
    </div>
</aside>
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
    .ggsr_hidden {
        display: none;
    }
</style>