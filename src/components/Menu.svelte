<script lang="ts">
	import { userStorage, userCountStorage } from '@/lib/storage';
	import { sendMessage, type UserCount } from '@/lib/message';
	import type { UserJSON } from "@/lib/user";

	import logoutIcon from '@/assets/logout.svg';

	let userCount = $state<UserCount | null>(null);
	$effect(() => {return userCountStorage.watch((readCount) => {userCount = readCount;});});

	let userInfo = $state<UserJSON | null>(null);
	$effect(() => {return userStorage.watch((readInfo) => {userInfo = readInfo;});});

    let userIcon = $derived(
        userInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${userInfo?.icon}`
            : "",
    );
	let inQueue = $derived(userInfo?.inQueue ?? false);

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
</script>

<main class="ggsr-menu">
	<div class="top-container">
		{#if userInfo}
			<span class="user-info">
				<img class="user-icon" alt="" src="{userIcon}"/><p class="user-name">{userInfo?.name}</p>
			</span>
			<button title="logout" onclick={handleLogout} class="logout-button"><img class="logout-icon" alt="logout" src={logoutIcon}/></button>
		{/if}
	</div>
	<div class="button-container">
		{#if !userInfo}
			<button onclick={handleSignin} class="menu-button signin-button">Sign In</button>
		{:else}
			{#if inQueue}
				<button onclick={leaveQueue} class="menu-button in-queue-button" data-hover="⏹ Stop">
					<span class="queue-message">
						<div class="loading-spinner"></div>
						<span>Searching...</span>
					</span>
				</button>
			{:else}
				<button onclick={joinQueue} class="menu-button join-queue-button">Find Game</button>
			{/if}
			<button onclick={playGhost} class="menu-button play-ghost-button">Play Ghost</button>
			<!-- <button class="menu-button match-history-button">Match History</button>
			<button class="menu-button leaderboard-button">Leaderboard</button> -->
		{/if}
	</div>
	<div class="logo">
		<div class="logo-ggsr">
			GG<br>SR
		</div>
		<div class="logo-duels">DUELS</div>
	</div>
	{#if userInfo && userCount}
	<div class="ggsr-user-count">
		<span class="ggsr-online-count">Online: {userCount.online ?? 0}</span>
		<span class="ggsr-inqueue-count">In Queue: {userCount.inQueue ?? 0}</span>
		<span class="ggsr-ingame-count">In Game: {userCount.inGame ?? 0}</span>
	</div>
	{/if}
</main>

<style>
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
		border-radius: 1em;
		color:#ebebf5da;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
		box-shadow: 0 0 2em 1em rgba(0, 0, 0, 0.5),
		0 0 0 2px white;
	}
	.user-info {
		font-weight:500;
		font-style:italic;
		display: flex;
		align-items: center;
		border: 2px solid rgba(255, 255, 255, 0.2);
		border-radius: 1em;
		padding: 0.25em;
		height: 2.2em;
		margin: .5em;
		font-weight: bold;
		font-style: normal;
		line-height: 0;
		font-size: 1em;
	}
	.top-container {
		position: absolute;
		top: 0;
		width: 100%;
		display: flex;
		justify-content: left;
		align-items: center;
	}
	.button-container {
		position: absolute;
		width:60%;
		height:60%;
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
	.user-icon {
		height: 100%;
		margin-right: 0.5em;
		border-radius: 100%;
	}
	.logout-button {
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
	.logo {
		position: absolute;
		bottom: 0;
		left:0;
		margin: 0.5em;
		line-height: 0.9;
		text-align: center;
		display: flex;
		align-items: center;
		font-size: 1.25em;
		user-select: none;
	}
	.logo-ggsr {
		font-weight: 900;
		-webkit-text-stroke: .25em red;
		paint-order: stroke fill;
	}
	.logo-duels {
		font-weight: bold;
		margin-left: 0.4em;
		font-style: italic;
		letter-spacing: 0.05em;
		-webkit-text-stroke: .25em #4a23999d;
		paint-order: stroke fill;
        text-shadow: .2em .25em .25em #4a23999d,
                     0 1px 0 rgba(24, 24, 77, 0.941);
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
