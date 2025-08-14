import { Category } from "../../categories/services/category.service";

export interface InventoryItem {
    id: number;
    name: string;
    quantity: number;
    price: number;
    categoryId: number;
    category?: Category;
  }