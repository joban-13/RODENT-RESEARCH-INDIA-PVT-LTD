
import { Species, Strain, AnimalInventory } from './types';

export const SPECIES_STRAINS: Record<Species, Strain[]> = {
  [Species.MICE]: ['Swiss Albino', 'C57BL/6', 'CD1', 'Hamster', 'BALB/c'],
  [Species.RAT]: ['Wistar', 'S.D'],
  [Species.GUINEA_PIG]: ['Pigmented', 'Albino'],
  [Species.RABBIT]: ['New Zealand White', 'New Zealand Black', 'Dutch', 'Gray-Giant', 'Chinchilla']
};

export const INITIAL_INVENTORY: AnimalInventory[] = [
  { id: '1', species: Species.MICE, strain: 'Swiss Albino' as Strain, maleCount: 250, femaleCount: 250, lastUpdated: new Date().toISOString() },
  { id: '2', species: Species.MICE, strain: 'C57BL/6' as Strain, maleCount: 160, femaleCount: 160, lastUpdated: new Date().toISOString() },
  { id: '3', species: Species.RAT, strain: 'Wistar' as Strain, maleCount: 75, femaleCount: 75, lastUpdated: new Date().toISOString() },
  { id: '4', species: Species.RABBIT, strain: 'New Zealand White' as Strain, maleCount: 20, femaleCount: 25, lastUpdated: new Date().toISOString() },
];
