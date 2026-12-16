import './styles/tokens.css';
import './styles/fonts.css';
import './styles/reset.css';
import './styles/base.css';
import { mount } from 'svelte';
import App from './App.svelte';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Missing #app mount point');
}

// Dev-only component gallery (?gallery). import.meta.env.DEV is false in production builds,
// so the branch and the dynamic import are removed and no gallery chunk is emitted.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('gallery')) {
  void import('./dev/Gallery.svelte').then(({ default: Gallery }) => mount(Gallery, { target }));
} else {
  mount(App, { target });
}
