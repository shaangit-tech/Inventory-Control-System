import { Routes } from "@angular/router";
import { CategoryListComponent } from "./category-list/category-list.component";
import { CategoryEditComponent } from "./category-edit/category-edit.component";

export const categoryRoutes: Routes = [
    { path: '', component: CategoryListComponent },
    { path: 'new', component: CategoryEditComponent },
    { path: 'edit/:id', component: CategoryEditComponent }
];