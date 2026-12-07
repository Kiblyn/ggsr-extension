<script lang="ts">
	import { userStorage, userCountStorage } from '@/lib/storage';
	import { sendMessage, type UserCount, type PlayerData, type GameSummary } from '@/lib/message';
	import type { UserJSON } from "@/lib/user";

	import logoutIcon from '@/assets/logout.svg';
    import Logo from './Logo.svelte';
    import RankBadge from './RankBadge.svelte';
    import Leaderboard from './Leaderboard.svelte';
	import History from './History.svelte';

	let userCount = $state<UserCount | null>(null);
	$effect(() => {return userCountStorage.watch((readCount) => {userCount = readCount;});});

	let userInfo = $state<UserJSON | null>(null);
	$effect(() => {return userStorage.watch((readInfo) => {userInfo = readInfo;});});

    let userIcon = $derived(
        userInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${userInfo?.icon}`
            : "",
    );
	let joinedQueue: number | null = $derived(userInfo?.joinedQueue ?? null);
	let currentPage = $state<string>("default");
	let leaderboard = $state<PlayerData[] | null>(null);
	let history = $state<GameSummary[] | null>(null);

	let nowSeconds = $state<number>((performance.timeOrigin + performance.now()) / 1000);

	$effect(() => {
		const interval = setInterval(() => {
			nowSeconds = (performance.timeOrigin + performance.now()) / 1000;
		}, 1000);
		return () => clearInterval(interval);
	});

	async function handleSignin() {
		const { success, msg } = await sendMessage('signIn');
		if (!success) {
			console.error("Sign in failed:", msg);
		}
	}

	async function joinQueue() {
		const { success, msg } = await sendMessage('joinQueue');
		if (!success) {
			console.error("Join queue failed:", msg);
		}
	}
	async function leaveQueue() {
		const { success, msg } = await sendMessage('leaveQueue');
		if (!success) {
			console.error("Leave queue failed:", msg);
		}
	}

	async function playGhost() {
		const { success: s, msg: m } = await sendMessage('leaveQueue');
		if (!s) {
			console.error("Couldn't exit queue:", m);
			return;
		}
		const { success, msg } = await sendMessage('playGhost');
		if (!success) {
			console.error("Play ghost failed:", msg);
		}
	}

	async function handleLogout() {
		const { success, msg } = await sendMessage('logout');
		if (!success) {
			console.error("Logout failed:", msg);
		}
	}

	async function fetchHistory() {
		const { success, msg, history: hst } = await sendMessage('fetchHistory');
		if (!success) {
			console.error("Fetch history failed:", msg);
		} else if (!hst) {
			console.error("Fetch history returned no data");
		} else {
			currentPage = "history";
			history = hst;
		}
	}

	async function fetchLeaderboard() {
		const { success, msg, leaderboard: lb } = await sendMessage('fetchLeaderboard');
		if (!success) {
			console.error("Fetch leaderboard failed:", msg);
		} else if (!lb) {
			console.error("Fetch leaderboard returned no data");
		} else {
			currentPage = "leaderboard";
			leaderboard = lb;
		}
	}
</script>

<main class="ggsr-menu">
	{#if currentPage === "default"}
	<div class="ggsr_top-container">
		{#if userInfo}
			<span class="ggsr_user-info">
				{#if userInfo.rating !== undefined}
					<RankBadge rating={userInfo.rating} size="4em"/>
				{/if}
				<img class="ggsr_user-icon" alt="" src="{userIcon}"/><p class="ggsr_user-name">{userInfo?.name}</p>
			</span>
			<button title="logout" onclick={handleLogout} class="ggsr_logout-button"><img class="logout-icon" alt="logout" src={logoutIcon}/></button>
		{/if}
	</div>
	<div class="ggsr_button-container">
		{#if !userInfo}
			<button onclick={handleSignin} class="menu-button signin-button">Sign In</button>
		{:else}
			{#if joinedQueue}
				<button onclick={leaveQueue} class="menu-button in-queue-button" data-hover="⏹ Stop">
					<span class="queue-message">
						<div class="loading-spinner"></div>
						<span>Searching...</span>
					</span>
				</button>
				{#if (nowSeconds - joinedQueue) > 90}
					<button onclick={playGhost} class="menu-button play-ghost-button">Play a Ghost</button>
				{/if}
			{:else}
				<button onclick={joinQueue} class="menu-button join-queue-button">Find a Game</button>
			{/if}
			<button class="menu-button fetch-history-button" onclick={fetchHistory}>Match History</button>
			<button class="menu-button leaderboard-button" onclick={fetchLeaderboard}>Leaderboard</button>
		{/if}
	</div>
	<div class="ggsr-logo-container">
		<Logo size="2.5em" textSize="1.75em"/>
	</div>
	{#if userInfo && userCount}
	<div class="ggsr-user-count">
		<span class="ggsr-online-count">Online: {userCount.online ?? 0}</span>
		<span class="ggsr-inqueue-count">In Queue: {userCount.inQueue ?? 0}</span>
		<span class="ggsr-ingame-count">In Game: {userCount.inGame ?? 0}</span>
	</div>
	{/if}
	{:else if currentPage === "leaderboard"}
		<div class="ggsr_leaderboard-container">
			<Leaderboard {leaderboard} onExit={() => { leaderboard = null; currentPage = "default"; }}/>
		</div>
	{:else if currentPage === "history"}
		<div class="ggsr_history-container">
			<History {history} onExit={() => { history = null; currentPage = "default"; }}/>
		</div>
	{/if}
</main>

<style>
	.ggsr_leaderboard-container {
		height: 100%;
		width: 100%;
		display: flex;
		justify-content: left;
		align-items: center;
	}
	.ggsr_history-container {
		height: 100%;
		width: 100%;
		display: flex;
		justify-content: left;
		align-items: center;
	}
	.ggsr-logo-container {
		position: absolute;
		bottom: 0;
		left: 0;
	}
	.ggsr-user-count {
		position: absolute;
		bottom: 0;
		width: 100%;
		height: 6em;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: flex-end;
		margin-right: 0.5em;
		padding: 0.2em;
	}
	.ggsr-menu {
		position:absolute;
		top:0;
		left:0;
		margin: 2.5%;
		width: calc(100% - 12px);
		height: calc(100% - 12px);
		display:flex;
		justify-content: center;
		align-items: center;
		background: #211a4c;
		/* background: linear-gradient( 0deg, var(--ds-color-blue-80) 0%, var(--ds-color-purple-90) 100%); */
		border-radius: 1em;
		color:#ebebf5da;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
		box-shadow: 0 0 2em 1em rgba(0, 0, 0, 0.5),
		0 0 0 2px white;
	}
	.ggsr_user-info {
		font-weight:500;
		font-style:italic;
		display: flex;
		align-items: center;
		border: 2px solid rgba(255, 255, 255, 0.2);
		border-radius: 1em;
		padding: 0.25em;
		height: 2.2em;
		font-weight: bold;
		font-style: normal;
		line-height: 0;
		font-size: 1em;
		gap: 0.35em;
	}
	.ggsr_top-container {
		position: absolute;
		top: 0;
		width: 100%;
		display: flex;
		justify-content: left;
		align-items: center;
	}
	.ggsr_button-container {
		position: absolute;
		width:50%;
		height:70%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 1.25em;
	}
	.menu-button {
		position: relative;
		overflow: hidden;
		padding: 0 1em;
		height: 2.5em;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		border-radius: 8px;
		font-weight: 500;
		font-size: 1.3em;
		width: 100%;
		border: none;
		cursor: pointer;
		background: linear-gradient(to top, rgba(20, 20, 25, 0.545), #211a4c);
		box-shadow: 0 -2px .5em rgba(0, 0, 0, 0.3);
		color:#ebebf5da;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
		transition: border-color 0.25s;
		font-family: inherit;
		z-index: 0;
	}
	.menu-button::before {
		content: "";
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, rgba(20, 20, 25, 0.545), #211a4c);
		opacity: 0;
		transition: opacity 0.2s ease-in;
		z-index: -1;
	}
	.menu-button:hover::before {
		opacity: 1;
	}
	.menu-button:hover {
		box-shadow: 0 2px .5em rgba(0, 0, 0, 0.3);
		opacity: 0.8;
	}
	.menu-button::after {
		content: attr(data-hover);
		position: absolute;
		inset: 0;
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: center;
		opacity: 0;
		transition: opacity 0.2s ease-in;
	}
	.menu-button:hover::after {
		opacity: 1;
	}
	.queue-message {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		width: 100%;
		transition: opacity 0.2s ease-in;
	}
	.menu-button:hover .queue-message {
		opacity: 0;
	}
	.ggsr_user-icon {
		height: 100%;
		border-radius: 100%;
	}
	.ggsr_logout-button {
		margin-top: 0.5em;
		padding: 0;
		background: none;
		border: none;
	}
	.logout-icon {
		height: 2.5em;
		cursor: pointer;
		color: white;
		user-select: none;
	}
    .loading-spinner {
		box-sizing: border-box;
		height: 45%;
		width: auto;
		border: 0.3em solid;
		aspect-ratio: 1 / 1;
		border-top-color: #ffffff; 
		border-right-color: rgba(255, 255, 255, 0.5);
		border-bottom-color: rgba(255, 255, 255, 0.25);
		border-left-color: rgba(255, 255, 255, 0.15);
		border-radius: 100%;
		translate: -50% 0;
		animation: spin 0.6s ease-in   infinite;
    }
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
