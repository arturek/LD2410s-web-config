<script lang="ts">
  import {
    createSerialReadStore,
    type SerialStore,
  } from "$lib/stores/serialRead";
  import {
    createLd2410sReadStore,
    type LD2410sSerialStore,
  } from "$lib/ld2410/messageStream";
  import Configurator from "./configurator.svelte";
  import ConnectionScreen from "./connectionScreen.svelte";

  
  // let serialReadStore: SerialStore | null = null;
  let ld2410sSerialStore: LD2410sSerialStore | null = null;

  const openPort = async (baudRate: number) => {
    const port = await navigator.serial.requestPort();
    var serialReadStore = createSerialReadStore(port, baudRate);
    ld2410sSerialStore = createLd2410sReadStore(serialReadStore);
    await ld2410sSerialStore.connect();
    ld2410sSerialStore.subscribe((event) => {
      if (event.type === "DISCONNECT") {
        ld2410sSerialStore = null;
      }
    });
  };
</script>

{#if ld2410sSerialStore != null}
  <Configurator serialStore={ld2410sSerialStore} />
{:else}
  <ConnectionScreen {openPort} />
{/if}
