import type { Action } from 'svelte/action';

export const click: Action<HTMLElement, (e: MouseEvent) => void> = (node, handler) => {
  let currentHandler = handler;

  const listener = (e: MouseEvent) => currentHandler?.(e);
  node.addEventListener('click', listener);

  return {
    update(newHandler) {
      currentHandler = newHandler;
    },
    destroy() {
      node.removeEventListener('click', listener);
    }
  };
};