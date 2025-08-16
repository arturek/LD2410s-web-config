export type EventHandler<T> = (eventData: T) => void | Promise<void>;

// Define a generic class that will manage callbacks for a specific type
export class EventQueue<T> {
  private handlers: EventHandler<T>[] = [];
  private current: T | undefined;
  private events: T[] = [];

  /**
   * Registers a new event handler.
   */
  public register(handler: EventHandler<T>): void {
    this.handlers.push(handler);
  }

  public unregister(handler: EventHandler<T>) {
    const index = this.handlers.indexOf(handler);
    if (index !== -1) {
        this.handlers.splice(index, 1);
    }
  }

  /**
   * Triggers all registered handlers with the given data.
   */
  public trigger(eventData: T): void {
    this.events.push(eventData);
    if (this.current) {
        return;
    }

    (async () => {
        await Promise.resolve();
        this.current = this.events.shift();
        let current  = this.current;
        while (current !== undefined) {
            this.handlers.forEach(h => h(current as T));
            // const promises = this.handlers.map(handler => Promise.resolve(handler(current as T)));
            // try {
            //     await Promise.all(promises);
            // } catch (error) {
            //     console.warn(`Error processing event {current}: {error}`);
            // }
            this.current = this.events.shift();
            current = this.current;
        }
    })();
  }
}
