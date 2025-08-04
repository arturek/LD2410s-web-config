<script lang="ts">
  import { decodeByteArrayToData } from "$lib/ld2410/decode";
  import type {
    MinimalDataFramePayload,
    StandardDataFramePayload,
    InvalidPayload,
  } from "$lib/ld2410/types";
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import { onMount } from "svelte";
  import Panel from "./panel.svelte";

  export let serialStore: LD2410sSerialStore; 

  const maxDistanceCm = 600;
  const gates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
  let state:
    | MinimalDataFramePayload
    | StandardDataFramePayload
    | InvalidPayload = { type: "INVALID", length: 0, };

  let stationaryTargetDetected = false;
  let maxGateValue = 1;

  const resetMaxGateValue = () => {
    maxGateValue = 1;
  };

  onMount(() => {
    serialStore.subscribe((e) => {
      if (e.type === "MINIMAL_DATA_FRAME" || e.type === "STANDARD_DATA_FRAME") {
        state = e;
      } else {
        // state = { type: "UNKNOWN", length: 0 };
      }

      if (e.type === "STANDARD_DATA_FRAME") {
        maxGateValue = Math.max(maxGateValue, ...e.energyValuesForGates);
      }
    });
  });

  $: {
    stationaryTargetDetected =
      (state.type === "MINIMAL_DATA_FRAME" || state.type === "STANDARD_DATA_FRAME") &&
        state.targetDetected;
  }
</script>

<Panel title="Output" class="col-start-[col-1-start] col-end-[col-1-end]">
  {#if state.type === "MINIMAL_DATA_FRAME" || state.type === "STANDARD_DATA_FRAME"}
    <dl>
      <dt class="inline uppercase text-xs text-gray-400">Target detection</dt>
      <dd class="hidden">{state.targetState}</dd>

      <div class="flex justify-around uppercase text-xs text-gray-400">
        <div
          class="py-2 px-4"
          class:bg-gray-500={state.targetDetected}
          class:text-white={!state.targetDetected}
          class:text-green-500={state.targetDetected}
          class:font-bold={state.targetDetected}
        >
          {state.targetDetected ? "Target detected" : "No target detected"}
        </div>
      </div>

      <dt class="mt-4 uppercase text-xs text-gray-400">Detection distance</dt>
      <dd>
        <span class="text-green-500 font-bold text-xl"
          >{state.objectDistanceCm}</span
        >cm
      </dd>

      <div class="w-full relative border border-green-500 h-4">
        <div
          style={`width: ${(state.objectDistanceCm / maxDistanceCm) * 100}%`}
          class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-green-500"
        />
      </div>

      <!-- <dt class="mt-4 uppercase text-xs text-gray-400">
        Movement target distance
      </dt>
      <dd>
        <span class="text-red-500 font-bold text-xl"
          >{state.objectDistanceCm}</span
        >cm
      </dd>

      <div class="w-full relative border border-red-500 h-4">
        <div
          style={`width: ${
            (state.objectDistanceCm / maxDistanceCm) * 100
          }%`}
          class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-red-500"
        />
      </div> -->

      {#if state.type === "STANDARD_DATA_FRAME"}
        <table
          class="border-separate [border-spacing:1rem]"
          style="width: 100%;"
        >
          <thead>
            <tr>
              <th />
              <th on:click={resetMaxGateValue}>Motion value (max {maxGateValue})</th>
              <!-- <th>Rest value</th> -->
            </tr>
          </thead>
          {#each gates as i}
            <tr>
              <td class="uppercase text-xs text-gray-400">Gate {i}</td>
              <td
                ><span class="hidden">Gate {i} motion sensitivity</span>
                <div class="w-full relative border border-blue-500 h-4">
                  <div
                    style={`width: ${state.energyValuesForGates[i] * 100 / maxGateValue}%`}
                    class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-blue-500"
                  />
                </div>
                <div class="text-sm font-bold text-grey-100">
                  {state.energyValuesForGates[i]}
                </div>
              </td>
              <!-- <td>
                <span class="hidden">Gate {i} rest sensitivity</span>
                <div class="w-full relative border border-blue-500 h-4">
                  <div
                    style={`width: ${state.sensitivity[i].rest}%`}
                    class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-blue-500"
                  />
                </div>

                <div class="text-sm font-bold text-grey-100">
                  {state.sensitivity[i].rest}
                </div>
              </td> -->
            </tr>
          {/each}
        </table>
      {/if}
    </dl>
  {:else}
    Unknown state
  {/if}
</Panel>
