<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let delay: number = 10;
  export let triggerFactor: number = 2;
  export let retentionFactor: number = 1;
  export let scanningTime: number = 120;

  let countdown: number | null = null;
  let intervalId: number | null = null;

  const dispatch = createEventDispatcher();

  const handleStart = () => {
    if (countdown !== null) {
        clearInterval(intervalId!);
        intervalId = null;
        countdown = null;
        return;
    }

    countdown = delay;
    intervalId = setInterval(() => {
      if (countdown !== null && countdown > 0) {
        countdown--;
      } else {
        clearInterval(intervalId!);
        intervalId = null;
        dispatch('start', { delay, triggerFactor, retentionFactor, scanningTime });
        dispatch('close'); // Close the popup after dispatching start
      }
    }, 1000);
  };

  const handleClose = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    dispatch('close');
  };
</script>

<div class="fixed inset-0 text-gray-100 bg-black bg-opacity-50 flex items-center justify-center">
  <div class="bg-black p-8 rounded-lg">
    <h2 class="text-lg font-bold mb-4">Automatically Update Thresholds</h2>
    <div class="grid grid-cols-2 gap-4">
      <label for="triggerFactor">Trigger factor:</label>
      <input type="number" id="triggerFactor" bind:value={triggerFactor} class="text-black border rounded px-2 py-1" />
      <label for="retentionFactor">Retention factor:</label>
      <input type="number" id="retentionFactor" bind:value={retentionFactor} class="text-black border rounded px-2 py-1" />
      <label for="scanningTime">Scanning time (s):</label>
      <input type="number" id="scanningTime" bind:value={scanningTime} class="text-black border rounded px-2 py-1" />
      <label for="delay">Delay (s):</label>
      <input type="number" id="delay" bind:value={delay} class="text-black border rounded px-2 py-1" />
    </div>
    <div class="mt-4 flex justify-end">
      <button on:click={handleClose} class="mr-2 px-4 py-2 rounded bg-gray-300 hover:bg-gray-400">Close</button>
      <button on:click={handleStart} class="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">
        {#if countdown !== null}
          Starting in {countdown}...
        {:else}
          Start
        {/if}
      </button>
    </div>
  </div>
</div>
