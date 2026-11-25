import { mount } from 'svelte';

import Menu from '@/components/Menu.svelte';

import './main.css';

const menu = mount(Menu, {
  target: document.getElementById('menu')!,
});

export default menu;
