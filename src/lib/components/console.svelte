<script lang="ts">
  import type { LD2410sSerialStore } from "$lib/ld2410/messageStream";
  import { onMount } from "svelte";
  import Panel from "./panel.svelte";

  export let serialStore: LD2410sSerialStore;

  type Message = {
    direction: "READ" | "WRITE";
    text?: string;
    status?: "SUCCESS" | "FAILURE";
    payload: Uint8Array;
  };

  let codes: Message[] = [];
  let monitoringActive = true;
  let scrollToBottom: boolean = true;
  let showRawPayload: boolean = false;
  let showPresenceReports: boolean = false;
  let outputDiv: HTMLDivElement;

  function omitRawPayloadProperty<T extends { rawPayload?: Uint8Array }>(obj: T): Omit<T, 'rawPayload'> {
    // Destructure the 'rawPayload' property (if it exists) and collect the rest
    const { rawPayload, ...rest } = obj;
    return rest as Omit<T, 'rawPayload'>;
  }
  const codesToHex = (c: Uint8Array): string =>
    Array.from(c)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(" ");

  onMount(() => {
    serialStore.subscribe((event) => {
      let code: Message | undefined;
      switch (event.type) {
        case "READ":
          if (showRawPayload) {
            code = {
              direction: "READ",
              payload: event.payload,
            };
          }
          break;
        case "WRITE":
          code = {
            direction: "WRITE",
            payload: event.payload,
          };
          break;
        default:
          if (!showPresenceReports && (event.type === "MINIMAL_DATA_FRAME" || event.type === "STANDARD_DATA_FRAME")) {
            break;
          }
          const withoutRawPayload = 'rawPayload' in event ? omitRawPayloadProperty(event) : event;
          code = {
            direction: "READ",
            text: JSON.stringify(withoutRawPayload),
            status: "status" in event ? event.status : undefined,
            payload: (('rawPayload' in event) ? event.rawPayload : undefined) || new Uint8Array(0),
          }
          break;
      }
      if (code && monitoringActive) {
        codes = [...codes, code].slice(-500);
        if (scrollToBottom) {
          outputDiv.scrollTop = outputDiv.scrollHeight;
        }
      }
    });
  });
</script>

<Panel
  title="Serial Console"
  class="col-start-[col-1-start] col-end-[col-2-end]"
>
  <label>
    <input type="checkbox" bind:checked={monitoringActive} />
    Active
  </label>

  <label>
    <input type="checkbox" bind:checked={scrollToBottom} />
    Keep scrolled to bottom
  </label>

  <label>
    <input type="checkbox" bind:checked={showPresenceReports} />
    Include presence reports
  </label>

  <label>
    <input type="checkbox" bind:checked={showRawPayload} />
    Shaw raw payload
  </label>

  <div
    class="text-sm font-mono h-[300px] overflow-y-scroll"
    bind:this={outputDiv}
  >
    {#each codes as code}
      <div
        class:text-right={code.direction === "WRITE"}
        class:text-blue-400={code.direction === "WRITE"}
      >
        {#if code.text}
          <span 
            class:text-gray-500={!code.status}
            class:text-green-200={code.status == "SUCCESS"}
            class:text-red-200={code.status == "FAILURE"}
          >{code.text}</span><br />
        {/if}
        {codesToHex(code.payload)}
      </div>
    {/each}
  </div>
</Panel>
