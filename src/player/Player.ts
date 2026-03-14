import { STARTING_GOLD } from '../config.ts';
import type { Unit } from '../entities/Unit.ts';
import type { Building } from '../entities/Building.ts';
import type { ResourceNode } from '../entities/ResourceNode.ts';

export class Player {
  id: string;
  gold: number;
  units: Unit[] = [];
  buildings: Building[] = [];
  mines: ResourceNode[] = [];

  constructor(id: string = 'player') {
    this.id = id;
    this.gold = STARTING_GOLD;
  }

  addGold(amount: number): void {
    this.gold += amount;
  }

  spendGold(amount: number): boolean {
    if (this.gold < amount) return false;
    this.gold -= amount;
    return true;
  }

  canAfford(cost: number): boolean {
    return this.gold >= cost;
  }

  addUnit(unit: Unit): void {
    this.units.push(unit);
  }

  removeUnit(unit: Unit): void {
    this.units = this.units.filter(u => u !== unit);
  }

  addBuilding(building: Building): void {
    this.buildings.push(building);
  }

  addMine(mine: ResourceNode): void {
    this.mines.push(mine);
  }
}
