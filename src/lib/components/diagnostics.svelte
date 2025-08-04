<script lang="ts">
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import { onMount } from "svelte";

  export let serialStore: LD2410sSerialStore;

  let firmwareVersion: string | undefined;
  let serialNumber: string | undefined;
  let protocolVersion: number | undefined;

  onMount(() => {
    serialStore.subscribe((e) => {
      switch (e.type) {
        case "READ_SERIAL_NUMBER_ACK":
          serialNumber = e.serialNumber;
          break;
        case "READ_FIRMWARE_VERSION_ACK":
          firmwareVersion = `${e.majorVersion}.${e.minorVersion}.${e.patchVersion}`;
          break;
        case "ENABLE_CONFIGURATION_COMMAND_ACK":
          protocolVersion = e.protocolVersion;
          break;
      }
    });
  });
  
</script>

<div
  class="col-start-[col-2-start] col-end-[col-2-end] flex justify-end items-center"
>
  <dl class="flex flex-col items-end mr-4 text-sm">
    <div>
      <dt class="inline uppercase text-xs text-gray-400">Firmware version</dt>
      <dd class="inline font-bold">{firmwareVersion}</dd>
    </div>

    <div>
      <dt class="inline uppercase text-xs text-gray-400">Mac address</dt>
      <dd class="inline font-bold">{serialNumber}</dd>
    </div>

    <div>
      <dt class="inline uppercase text-xs text-gray-400">Protocol version</dt>
      <dd class="inline font-bold">{protocolVersion}</dd>
    </div>
  </dl>

  <button
    class="bg-red-600 border rounded-sm border-red-500 hover:bg-red-500 active:bg-red-700 px-2 py-1"
    on:click={() => serialStore.disconnect()}>Disconnect</button
  >
</div>
