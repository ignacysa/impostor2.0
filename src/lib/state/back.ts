// Android back button and app-to-background handling.
// Handlers form a stack: the most recently pushed one runs first and returns true when it consumed the press
// (a dialog closes, a card closes...). If none does, the phase default runs (handleBack below).
// Native listeners are registered only inside Capacitor; in the browser only visibilitychange is used.
// @capacitor/app loads its web implementation lazily and only when a method is called on the web, which never
// happens here, so importing it issues no request.
import { App } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { game } from './game.svelte';

/** Returns true if it handled the press (stops further handling). */
export type BackHandler = () => boolean;

const handlers: BackHandler[] = [];

/**
 * Registers a handler on top of the stack; returns the function that removes it.
 * In a component: `$effect(() => pushBackHandler(() => { close(); return true; }))` (only while open).
 */
export function pushBackHandler(handler: BackHandler): () => void {
  handlers.push(handler);
  return () => {
    const index = handlers.lastIndexOf(handler);
    if (index !== -1) {
      handlers.splice(index, 1);
    }
  };
}

/**
 * One back press: pushed handlers top-down, then the default for the phase:
 * pending "Koniec gry" dialog → dismiss it; setup → minimize the app (never exit, so a stray press loses
 * nothing); draw → close the open card, else ask to end the round; voting → ask to end the round;
 * results → nothing (only the on-screen buttons leave the results).
 */
export function handleBack(): void {
  for (let i = handlers.length - 1; i >= 0; i -= 1) {
    if (handlers[i]?.()) {
      return;
    }
  }
  if (game.abortRequested) {
    game.cancelAbort();
    return;
  }
  switch (game.phase) {
    case 'setup':
      if (Capacitor.isNativePlatform()) {
        App.minimizeApp().catch((error: unknown) => console.warn('[back] minimizeApp failed', error));
      }
      return;
    case 'draw':
      if (game.openCard !== null) {
        game.closeCard();
      } else {
        game.requestAbort();
      }
      return;
    case 'voting':
      game.requestAbort();
      return;
    case 'results':
      // Ignored on purpose: a stray back press must not hide the results before everyone has read them.
      // "Menu" and "Następna runda" are the only ways out.
      return;
  }
}

/** The open card must not stay visible when the phone leaves the hands of the player (app in background). */
function onBackground(): void {
  game.closeCard();
}

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    onBackground();
  }
}

/** Installs the listeners; call once when the app mounts. Returns the cleanup. */
export function initBackButton(): () => void {
  document.addEventListener('visibilitychange', onVisibilityChange);
  const pending: Promise<PluginListenerHandle>[] = [];
  if (Capacitor.isNativePlatform()) {
    // With a backButton listener registered Capacitor no longer closes the app on back.
    pending.push(App.addListener('backButton', handleBack));
    pending.push(
      App.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          onBackground();
        }
      }),
    );
  }
  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    for (const handle of pending) {
      void handle.then((h) => h.remove());
    }
  };
}
