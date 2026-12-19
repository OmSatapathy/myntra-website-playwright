/** Single import point for specs:  import { test, expect } from '../fixtures'; */
export { test } from './network.fixture'; // network -> flows -> pages
export { expect } from '@playwright/test';
export type { SearchResponse, Product } from './network.fixture';
