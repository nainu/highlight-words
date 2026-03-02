declare module "sortablejs" {
  interface SortableOptions {
    handle?: string;
    ghostClass?: string;
    animation?: number;
    onEnd?: (evt: { oldIndex?: number; newIndex?: number }) => void;
    [key: string]: unknown;
  }

  interface Sortable {
    destroy(): void;
  }

  interface SortableConstructor {
    create(el: HTMLElement, options?: SortableOptions): Sortable;
  }

  const Sortable: SortableConstructor;
  export default Sortable;
}
