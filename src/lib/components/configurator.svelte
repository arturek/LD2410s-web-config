<script lang="ts">
  // import type { SerialStore } from "$lib/stores/serialRead";
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import Console from "./console.svelte";
  import Diagnostics from "./diagnostics.svelte";
  import OutputView from "./outputView.svelte";
  import Parameters from "./parameters.svelte";

  export let serialStore: LD2410sSerialStore;
</script>

<Diagnostics {serialStore} />

<OutputView {serialStore} />

<Parameters {serialStore} />

<Console {serialStore} />
