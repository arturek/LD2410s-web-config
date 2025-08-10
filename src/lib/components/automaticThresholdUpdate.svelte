<script lang="ts">
    import type {
        LD2410WritePayload,
    } from "$lib/ld2410/types";
    import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
    import { onMount } from "svelte";

    export let serialStore: LD2410sSerialStore;
    export let sendCommandWithAck : (payload?: LD2410WritePayload) => Promise<void>;

    let triggerFactor = false;
    let retentionFactor = false;
    let scanningTime = false;

    let thresholdGenerationProgress: number | undefined;

    const startAutoThresholdUpdate = async () => {
        await sendCommandWithAck({
            type: "AUTOMATICALLY_UPDATE_THRESHOLD",
            triggerFactor,
            retentionFactor,
            scanningTime,
        })
    }

    onMount(() => {
        serialStore.subscribe((e) => {
            switch(e.type) {
                case "AUTOMATIC_THRESHOLD_DATA_FRAME":
                    thresholdGenerationProgress = e.thresholdGenerationProgress;
                    break;
            }
        })
    });
</script>

<label for="triggerFactor">
<input
  id="triggerFactor"
  type="checkbox"
  bind:value={triggerFactor}>
  Trigger factor
</label>

<label for="retentionFactor">
<input
  id="retentionFactor"
  type="checkbox"
  bind:value={retentionFactor}>
  Retention factor
</label>

<label for="scanningTime">
<input
  id="scanningTime"
  type="checkbox"
  bind:value={scanningTime}>
  Scanning time
</label>

<button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={startAutoThresholdUpdate}>Start automatically update thresholds</button
>

{#if thresholdGenerationProgress === 100}
  Threshold generation completed.
{/if}
{#if thresholdGenerationProgress}
  Threshold generation in progress ({thresholdGenerationProgress}%)
{/if}
