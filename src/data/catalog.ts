import { Product } from '../types';
import { EXPANDED_CATALOG_SEED, PART2_ASSETS } from './initialStoreData';

export const ASSETS = PART2_ASSETS;

export const PRODUCTS: Product[] = EXPANDED_CATALOG_SEED.map((item) => ({
  ...item,
  allowDirectBag: true,
}));
