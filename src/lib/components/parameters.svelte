<script lang="ts">
  import { encodePayloadToByteArray } from "$lib/ld2410/encode";
  import type {
    LD2410WritePayload,
    ReadCommonParameterCommandAckPayload,
    WriteGenericParameterCommandPayload,
  } from "$lib/ld2410/types";
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import { onMount } from "svelte";
  import Panel from "./panel.svelte";
  // import { browser } from "$app/environment";
  import RangeInput from "./rangeInput.svelte";
  import ThresholdParameterControl from "./thresholdParameterControl.svelte";
  import AutoThresholdUpdateModal from "./autoThresholdUpdateModal.svelte";

  export let serialStore: LD2410sSerialStore;
  let formElement: HTMLFormElement;

  let latestCommonParameters: ReadCommonParameterCommandAckPayload | undefined = undefined;
  let newCommonParameters: WriteGenericParameterCommandPayload | undefined = undefined;
  
  let useCommandMode: boolean = true;
  let useCommandAckMode: boolean = true;

  let nearestDistanceGate = 0;
  let farthestDistanceGate = 0;
  let unattendedDelayTime = 0;
  let frequencyOfStatusReporting = 0;
  let frequencyOfDistanceReporting = 0;
  
  let initSucceeded = false;

  const initSensor = async () => {
    await sendCommandWithAck(undefined);
  };

  const enterConfigurationMode = () => {
    serialStore.write(
      encodePayloadToByteArray({ type: "ENABLE_CONFIGURATION_COMMAND" })
    );
  };

  const exitConfigurationMode = () => {
    serialStore.write(
      encodePayloadToByteArray({ type: "END_CONFIGURATION_COMMAND" })
    );
  };

  const sendCommand = (payload?: LD2410WritePayload) => {
    if (useCommandMode) {
      enterConfigurationMode();
    }
    if(payload)
    {
      serialStore.write(encodePayloadToByteArray(payload));
    }
    if (useCommandMode) {
      exitConfigurationMode();
    }
  };

  const sendCommandWithAck = async (payload?: LD2410WritePayload) => {
      await serialStore.writeCommand(payload);
  };

  const getFirmwareVersion = async () => {
    await sendCommandWithAck({ type: "READ_FIRMWARE_VERSION" });
  };

  const readSerialNumber = async () => {
    await sendCommandWithAck({ type: "READ_SERIAL_NUMBER" });
  };

  const readCommonParameters = async () => {
    await sendCommandWithAck({ type: "READ_COMMON_PARAMETER" });
  };

  const readTriggerThresholdParameter = async () => {
    await sendCommandWithAck({ type: "READ_TRIGGER_THRESHOLD_PARAMETER" });
  };

  const readHoldThresholdParameter = async () => {
    await sendCommandWithAck({ type: "READ_HOLD_THRESHOLD_PARAMETER" });
  };

  const gates = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

  const onGateMotionSensitivityChange =
    (gate: (typeof gates)[number]) => (event: Event) => {
      // if (sensitivity == null) {
      //   throw new Error("Sensitivity was not defined so could not be updated");
      // }

      const target = event.target as HTMLInputElement;
      const motionSensitivity = parseInt(target.value);

      // enterConfigurationMode();
      // serialStore.write(
      //   encodePayloadToByteArray({
      //     type: "RANGE_GATE_SENSITIVITY",
      //     gate,
      //     motionSensitivity,
      //     staticSensitivity: sensitivity[gate].rest,
      //   })
      // );
      // exitConfigurationMode();
    };

  const onGateStaticSensitivityChange =
    (gate: (typeof gates)[number]) => (event: Event) => {
      // if (sensitivity == null) {
      //   throw new Error("Sensitivity was not defined so could not be updated");
      // }

      const target = event.target as HTMLInputElement;
      const staticSensitivity = parseInt(target.value);

      // enterConfigurationMode();
      // serialStore.write(
      //   encodePayloadToByteArray({
      //     type: "RANGE_GATE_SENSITIVITY",
      //     gate,
      //     motionSensitivity: sensitivity[gate].motion,
      //     staticSensitivity,
      //   })
      // );
      // exitConfigurationMode();
    };

  const readAllParameters = () => {
    // does not require entering configuration mode
    // getFirmwareVersion();
    
    // enterConfigurationMode();
    // readSerialNumber();
    // readCommonParameters();
    // readTriggerThresholdParameter();
    // // // readHoldThresholdParameter();
    // // // getMacAddress();
    // // // readParameters();
    // // // enterEngineeringMode();
    // exitConfigurationMode();
  };

  const clamp = (value: number, min: number, max: number): number => {
    return Math.min(Math.max(value, min), max);
  };

  function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  onMount(() => {
    serialStore.subscribe(async (e) => {
      switch(e.type) {
        case "CONNECT":
          await getFirmwareVersion();
          if (!initSucceeded) {
            await getFirmwareVersion();
          }

          if (initSucceeded) {
            readSerialNumber();
          }
          break;
        case "READ_FIRMWARE_VERSION_ACK":
          initSucceeded = true;
          break;
        case "READ_COMMON_PARAMETER_ACK":
          if (e.status === "SUCCESS") {
            console.log("Received common parameters", e);
            nearestDistanceGate = e.nearestDistanceGate ?? -1;
            farthestDistanceGate = e.farthestDistanceGate ?? -1;
            unattendedDelayTime = e.unattendedDelayTime ?? -1;
            frequencyOfDistanceReporting = ((e.frequencyOfDistanceReporting ?? -1) + 1) * 0.5;
            frequencyOfStatusReporting = ((e.frequencyOfStatusReporting ?? -1) + 1) * 0.5;

            latestCommonParameters = e;
            if (newCommonParameters == null) {
              newCommonParameters = {
                type: "WRITE_GENERIC_PARAMETER",
                farthestDistanceGate: e.farthestDistanceGate ?? -1,
                nearestDistanceGate: e.nearestDistanceGate ?? -1,
                unattendedDelayTime: e.unattendedDelayTime ?? -1,
                frequencyOfStatusReporting: e.frequencyOfStatusReporting ?? -1,
                frequencyOfDistanceReporting: e.frequencyOfDistanceReporting ?? -1,
                respondSpeed: e.respondSpeed === 10 ? 10 : 5,
              };
            }
          }
          else {
            console.warn("Failed to read common parameters");
          }
          break;
        case "READ":
        case "MINIMAL_DATA_FRAME":
          break;
      }
    });
  });

  const onTimeoutChange = (e: Event) => {
    // const target = e.target as HTMLInputElement;
    // if (
    //   maximumMovingDistanceGate == null ||
    //   maximumStaticDistanceGate == null ||
    //   timeout == null
    // ) {
    //   throw Error("Not distance");
    // }

    // if (!target.validity.valid) {
    //   formElement.reportValidity();
    //   return;
    // }

    // enterConfigurationMode();
    // serialStore.write(
    //   encodePayloadToByteArray({
    //     type: "MAXIMUM_DISTANCE_GATE",
    //     maximumMovingDistanceGate,
    //     maximumStaticDistanceGate,
    //     timeout,
    //   })
    // );
    // exitConfigurationMode();
  };

  const switchOutputMode = async (standardOutputMode: boolean) => {
    // should not require entering configuration mode, but does not seem to work that way
    await sendCommandWithAck({
      type: "SWITCH_OUTPUT_MODE",
      standardOutputMode,
    });
  };

  const switchToMinimalOutputMode = async () => {
    await switchOutputMode(false);
  };
  const switchToStandardOutputMode = async () => {
    await switchOutputMode(true);
  };

  const writeCommonParameters = () => {
    if (newCommonParameters == null) {
      return;
    }

    sendCommandWithAck(newCommonParameters);
  }

  let showAutoThresholdUpdateModal = false;

  const openAutoThresholdUpdateModal = () => {
    showAutoThresholdUpdateModal = true;
  };

  const handleAutoThresholdUpdateStart = async (event: CustomEvent) => {
    const { triggerFactor, retentionFactor, scanningTime } = event.detail;
    console.log(`Starting auto threshold update with params: ${triggerFactor}, ${retentionFactor}, ${scanningTime}`);
    showAutoThresholdUpdateModal = false;
    await sendCommandWithAck({ 
      type: "AUTOMATICALLY_UPDATE_THRESHOLD",
      triggerFactor,
      retentionFactor,
      scanningTime,
    });
  };

  const handleNearestGateChange = async () => {
    await sendCommandWithAck({
      type: "WRITE_GENERIC_PARAMETER",
      nearestDistanceGate: nearestDistanceGate,
    });
  };

  const handleFarthestDistanceGateGateChange = async () => {
    await sendCommandWithAck({
      type: "WRITE_GENERIC_PARAMETER",
      farthestDistanceGate: farthestDistanceGate,
    });
  };

  const handleUnattendedDelayTimeChange = async () => {
    await sendCommandWithAck({
      type: "WRITE_GENERIC_PARAMETER",
      unattendedDelayTime: unattendedDelayTime,
    });
  };

  const frequencyMapToNumber = (freq: number): number =>
    clamp(freq, 0.5, 8.5) / 0.5 - 0.5;

  const handleFrequencyOfDistanceReportingChange = async () => {
    await sendCommandWithAck({
      type: "WRITE_GENERIC_PARAMETER",
      frequencyOfDistanceReporting: frequencyMapToNumber(frequencyOfDistanceReporting),
    });
  };

  const handleFrequencyOfStatusReportingChange = async () => {
    await sendCommandWithAck({
      type: "WRITE_GENERIC_PARAMETER",
      frequencyOfStatusReporting: frequencyMapToNumber(frequencyOfStatusReporting),
    });
  };
</script>

<Panel
  title="Configuration Parameters"
  class="col-start-[col-2-start] col-end-[col-2-end]"
>
  <div class="flex items-center mb-4">
    <input
      type="checkbox"
      id="commandMode"
      bind:checked={useCommandMode}
      class="form-checkbox h-5 w-5 text-blue-600 rounded"
    />
    <label for="commandMode" class="ml-2 text-gray-700">Use command mode</label>
  </div>
  <div class="flex items-center mb-4">
    <input
      type="checkbox"
      id="commandAckMode"
      bind:checked={useCommandAckMode}
      class="form-checkbox h-5 w-5 text-blue-600 rounded"
    />
    <label for="commandAckMode" class="ml-2 text-gray-700">Use Ack command mode</label>
  </div>

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={initSensor}>Init</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={enterConfigurationMode}>Start configuration</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={exitConfigurationMode}>End configuration</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={readSerialNumber}>Read serial number</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={getFirmwareVersion}>Get Firmaware version</button
  >
  
  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={openAutoThresholdUpdateModal}>Start automatically update thresholds</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={readHoldThresholdParameter}>Hold threshold</button>

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={readTriggerThresholdParameter}>Trigger threshold</button>
  
  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={readAllParameters}>Reload all</button
  >

  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={switchToMinimalOutputMode}>Minimal Output Mode</button
  >
  <button
    class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
    on:click={switchToStandardOutputMode}>Standard Output Mode</button
  >

    <form bind:this={formElement}>

    <button
      class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
      on:click={readCommonParameters}>Read Common Parameters</button
    >
    {#if newCommonParameters != null && latestCommonParameters != null}
      <RangeInput
        id="nearestDistanceGate"
        label="The nearest distance gate"
        bind:value={nearestDistanceGate}
        min={0}
        max={16}
        on:validChange={handleNearestGateChange}
      />
      <RangeInput
        id="farthestDistanceGateDistanceGate"
        label="The farthest distance gate"
        bind:value={farthestDistanceGate}
        min={1}
        max={16}
        on:validChange={handleFarthestDistanceGateGateChange}
      />
      <RangeInput
        id="unattendedDelayTime"
        label="The unattended delay time"
        bind:value={unattendedDelayTime}
        min={10}
        max={120}
        on:validChange={handleUnattendedDelayTimeChange}
      />
      <RangeInput
        id="frequencyOfStatusReporting"
        label="Frequency of status reporting (Hz)"
        bind:value={frequencyOfStatusReporting}
        min={0.5}
        max={8}
        step={0.5}
        on:validChange={handleFrequencyOfStatusReportingChange}
      />
      <RangeInput
        id="frequencyOfDistanceReporting"
        label="Frequency of distance reporting (Hz)"
        bind:value={frequencyOfDistanceReporting}
        min={0.5}
        max={8}
        step={0.5}
        on:validChange={handleFrequencyOfDistanceReportingChange}
      />

      <label class="block">
        Respond speed:
        <select
          class="bg-transparent border-2 px-2 py-1 rounded border-gray-500"
          bind:value={newCommonParameters.respondSpeed}
          required
        >
          <option value="5">Normal</option>
          <option value="10">Fast</option>
        </select>
        ({latestCommonParameters.respondSpeed === 5 ? "Normal"
         : latestCommonParameters.respondSpeed == 10 ? "Fast"
         : latestCommonParameters.respondSpeed?.toString()})
      </label>

      <button
        class="hover:bg-blue-500 active:bg-blue-700 bg-blue-600 border rounded-sm border-blue-500 px-2 py-1"
        on:click={writeCommonParameters}>Write common parameters</button
      >
    {/if}

    <ThresholdParameterControl
      sendCommandWithAck={sendCommandWithAck}
      serialStore={serialStore}
      />


    <!-- <label class="block">
      Maximum static distance gate:
      <input
        class="bg-transparent border-2 px-2 py-1 rounded border-gray-500"
        type="number"
        min="1"
        max="8"
        step="1"
        bind:value={maximumStaticDistanceGate}
        on:change={onTimeoutChange}
        required
      />
    </label> -->

    <!-- {#if sensitivity != null}
      <table class="border-separate [border-spacing:1rem]">
        <thead>
          <tr>
            <th />
            <th>Motion sensitivity</th>
            <th>Rest sensitivity</th>
          </tr>
        </thead>
        {#each gates as i}
          <tr>
            <td class="uppercase text-xs text-gray-400">Gate {i}</td>
            <td
              ><label class="flex flex-col items-center"
                ><span class="hidden">Gate {i} motion sensitivity</span><input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  bind:value={sensitivity[i].motion}
                  on:change={onGateMotionSensitivityChange(i)}
                />
                <div class="text-sm font-bold text-grey-100">
                  {sensitivity[i].motion}
                </div></label
              >
            </td>
            <td>
              <label class="flex flex-col items-center"
                ><span class="hidden">Gate {i} rest sensitivity</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  disabled={i === 0 || i === 1}
                  bind:value={sensitivity[i].rest}
                  on:change={onGateStaticSensitivityChange(i)}
                />
                <div class="text-sm font-bold text-grey-100">
                  {sensitivity[i].rest}
                </div></label
              >
            </td>
          </tr>
        {/each}
      </table>
    {/if} -->
  </form>
  {#if showAutoThresholdUpdateModal}
    <AutoThresholdUpdateModal
      on:close={() => (showAutoThresholdUpdateModal = false)}
      on:start={handleAutoThresholdUpdateStart}
    />
  {/if}
</Panel>