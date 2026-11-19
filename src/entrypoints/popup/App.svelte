<script lang="ts">
  import { click } from '@/lib/events';
  import { sendMessage } from '@/lib/message';

  async function handleSignup() {
    const { success, msg } = await sendMessage('startSignup');
    if (!success) {
      console.error("Signup failed:", msg);
    }
  }

  async function joinQueue() {
    const { success, msg } = await sendMessage('joinQueue');
    if (!success) {
      console.error("Join queue failed:", msg);
    }
  }
</script>

<main>
  <div>
    <button use:click={handleSignup} class="signup-button">Sign Up</button>
    <button use:click={joinQueue} class="join-queue-button">Join Queue</button>
  </div>
</main>

<style>
  .signup-button {
    padding: 0.5em 1em;
    font-size: 1em;
    cursor: pointer;
  }

  .logo {
    height: 6em;
    padding: 1.5em;
    will-change: filter;
    transition: filter 300ms;
  }
  .logo:hover {
    filter: drop-shadow(0 0 2em #54bc4ae0);
  }
  .logo.svelte:hover {
    filter: drop-shadow(0 0 2em #ff3e00aa);
  }
  .read-the-docs {
    color: #888;
  }
</style>
