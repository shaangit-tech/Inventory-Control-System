import { Routes } from "@angular/router";
import { InventoryListComponent } from "./list/inventory-list/inventory-list.component";
import { authGuard } from "../../core/auth/auth.guard";
import { InventoryEditComponent } from "./edit/inventory-edit/inventory-edit.component";


export const inventoryRoutes: Routes = [
    { path: '', component: InventoryListComponent, canActivate: [authGuard] },
    { path: 'new', component: InventoryEditComponent, canActivate: [authGuard] },
    { path: 'edit/:id', component: InventoryEditComponent, canActivate: [authGuard] }
]