<script lang="ts">
    import type {
  LD2410ReadPayload,
        LD2410WritePayload,
    } from "$lib/ld2410/types";
    import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
    import { onMount } from "svelte";
    import RangeInput from "./rangeInput.svelte";

    const gatesCount = 16;
    export let serialStore: LD2410sSerialStore;
    export let sendCommandWithAck : (payload: LD2410WritePayload) => Promise<LD2410ReadPayload | undefined>;

    let holdThresholds: number[] = [];
    let triggerThesholds: number[] = [];

    onMount(() => {
        serialStore.subscribe((e) => {
            switch(e.type) {
                case "READ_HOLD_THRESHOLD_PARAMETER_ACK":
                  // initial 45,42,33,32,28,28,28,28,28,28,28,28,28,28,28,28
                  holdThresholds = e.holdThresholds ?? []
                  break;
                case "READ_TRIGGER_THRESHOLD_PARAMETER_ACK":
                  // initial 48,42,36,34,32,31,31,31,31,31,31,31,31,31,31,31
                  triggerThesholds = e.triggerThresholds ?? [];
                  break;
            }
        })
    });

    const readTriggerThresholdParameter = async () => {
        await sendCommandWithAck({ type: "READ_HOLD_THRESHOLD_PARAMETER" });
        await sendCommandWithAck({ type: "READ_TRIGGER_THRESHOLD_PARAMETER" });
    };

    const handleTriggerThresholdChange = async (trigger: number, value: number) => {
        var newThresholds = new Array(16);
        newThresholds[trigger] = value;
        await sendCommandWithAck({
            type: "WRITE_TRIGGER_THRESHOLD_PARAMETER",
            triggerThreshold: newThresholds,
        });
    }

    const handleHoldThresholdChange = async (trigger: number, value: number) => {
        var newThresholds = new Array(16);
        newThresholds[trigger] = value;
        await sendCommandWithAck({
            type: "WRITE_HOLD_THRESHOLD_PARAMETER",
            holdThreshold: newThresholds,
        });
    }
</script>

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={readTriggerThresholdParameter}>Thresholds levels</button>
  
{#if holdThresholds.length === gatesCount && triggerThesholds.length == gatesCount}
  <table>
    <thead>
      <tr>
        <th></th>
        <th>Trigger</th>
        <th>Hold</th>
      </tr>
      </thead>
      <tbody>
    {#each holdThresholds as holdThreshold, index}
      <tr>
        <td>
          {index}
        </td>
        <td>
          <RangeInput
              min={0}
              max={0xffff}
              bind:value={triggerThesholds[index]}
              label={""}
              on:validChange={(event) => handleTriggerThresholdChange(index, event.detail)}
          />
        </td>
        <td>
          <RangeInput
              min={0}
              max={0xffff}
              bind:value={holdThreshold}
              label={""}
              on:validChange={(event) => handleHoldThresholdChange(index, event.detail)}
          />
        </td>
      </tr>
    {/each}
    </tbody>
  </table>
{/if}
