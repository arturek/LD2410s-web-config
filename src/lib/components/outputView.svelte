<script lang="ts">
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import { onMount } from "svelte";
  import Panel from "./panel.svelte";

  export let serialStore: LD2410sSerialStore; 

  const maxDistanceCm = 600;
  //const gates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
  let targetInfoReceived = true;
  let targetDistance = 0;
  let targetDetected = false;
  let energyValuesForGates : number[] | undefined;

  let maxGateValue = 1;

  const resetMaxGateValue = () => {
    maxGateValue = 1;
    if (energyValuesForGates) {
      energyValuesForGates = new Array(energyValuesForGates.length);
    }
      // for(let i = 0; i < e.energyValuesForGates.length; i++) {
      //   e.energyValuesForGates[i] = 0;
      // }
  };

  onMount(() => {
    serialStore.subscribe((e) => {
      if (e.type === "MINIMAL_DATA_FRAME") {
        targetInfoReceived = true;
        targetDetected = e.targetDetected;
        targetDistance = e.objectDistanceCm;
        energyValuesForGates = undefined;
      } else if (e.type == "STANDARD_DATA_FRAME") {
        targetInfoReceived = true;
        targetDetected = e.targetDetected;
        targetDistance = e.objectDistanceCm;
        energyValuesForGates = e.energyValuesForGates;
        maxGateValue = Math.max(maxGateValue, ...energyValuesForGates);
      }
    });
  });

  // $: {
  //   stationaryTargetDetected =
  //     (state.type === "MINIMAL_DATA_FRAME" || state.type === "STANDARD_DATA_FRAME") &&
  //       state.targetDetected;
  // }
</script>

<Panel title="Output" class="col-start-[col-1-start] col-end-[col-1-end]">
  {#if targetInfoReceived}
    <dl>
      <dt class="inline uppercase text-xs text-gray-400">Target detection</dt>
      <!-- <dd class="hidden">{state.targetState}</dd> -->

      <div class="flex justify-around uppercase text-xs text-gray-400">
        <div
          class="py-2 px-4"
          class:bg-gray-500={targetDetected}
          class:text-white={!targetDetected}
          class:text-green-500={targetDetected}
          class:font-bold={targetDetected}
        >
          {targetDetected ? "Target detected" : "No target detected"}
        </div>
      </div>

      <dt class="mt-4 uppercase text-xs text-gray-400">Detection distance</dt>
      <dd>
        <span class="text-green-500 font-bold text-xl"
          >{targetDistance}</span
        >cm
      </dd>

      <div class="w-full relative border border-green-500 h-4">
        <div
          style={`width: ${(targetDistance / maxDistanceCm) * 100}%`}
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

      {#if energyValuesForGates}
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
          {#each energyValuesForGates as value, index}
            <tr>
              <td class="uppercase text-xs text-gray-400">Gate {index}</td>
              <td
                ><span class="hidden">Gate {index} motion sensitivity</span>
                <div class="w-full relative border border-blue-500 h-4">
                  <div
                    style={`width: ${value * 100 / maxGateValue}%`}
                    class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-blue-500"
                  />
                </div>
                <div class="text-sm font-bold text-grey-100">
                  {value}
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
