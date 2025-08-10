<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let value: number;
  export let min: number = 0;
  export let max: number = 100;
  export let step: number = 1;
  export let label: string = 'Enter a number'; 
  export let id: string = 'rangeInput'; // ID for accessibility

  const dispatch = createEventDispatcher();

  $: isValid = value >= min && value <= max;
  
  $: errorMessage = isValid
    ? ''
    : `Value must be between ${min} and ${max}.`;

  $: inputClass = isValid ? 'border-gray-300' : 'border-red-500';

  $: {
    if (isValid) {
      dispatch('validChange', value);
    }
  }
</script>

<style>
  /* Basic Tailwind-like classes for styling, assuming Tailwind is available */
  .input-group {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
  .label {
    display: block;
    font-size: 0.875rem; /* text-sm */
    font-weight: medium;
    color: #4b5563; /* text-gray-700 */
    margin-bottom: 0.5rem;
  }
  .input-field {
    display: block;
    border-width: 1px;
    border-style: solid;
    border-radius: 0.375rem; /* rounded-md */
    outline: none;
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  }
  .border-gray-300 {
    border-color: #d1d5db;
  }
  .border-red-500 {
    border-color: #ef4444;
  }
  .error-message {
    color: #ef4444; /* text-red-500 */
    font-size: 0.875rem; /* text-sm */
    margin-top: 0.25rem;
  }
</style>

<div class="input-group">
  <label for={id} class="block">{label}:</label>
  <input
    type="number"
    {id}
    bind:value={value}
    class="input-field bg-transparent border-2 px-2 py-1 rounded border-gray-500 {inputClass}"
    min={min}
    max={max}
    step={step}
  />
  {#if errorMessage}
    <p class="error-message" title="{errorMessage}">❌</p>
  {/if}
</div>
