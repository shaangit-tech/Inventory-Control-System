import { Component, inject, OnInit } from '@angular/core';
import { InventoryItem } from '../../models/inventory-item.model';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InventoryService } from '../../services/inventory.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { Category, CategoryService } from '../../../categories/services/category.service';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatCardModule, MatSelectModule],
  templateUrl: './inventory-edit.component.html',
  styleUrl: './inventory-edit.component.scss'
})
export class InventoryEditComponent implements OnInit {
  item = {
    id: 0,
    name: '',
    quantity: 0,
    price: 0,
    categoryId: 0
  };

  isEdit = false;
  categories: Category[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  constructor(private inventoryService: InventoryService, private categoryService: CategoryService) { }

  ngOnInit(): void {
    this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.inventoryService.getItem(+id).subscribe(item => {
        this.item = item;
      });
    }
  }

  loadCategories() {
    this.categoryService.getAll().subscribe(res => {
      this.categories = res;
    })
  }

  save() {
    debugger;
    if (!this.item.name || this.item.quantity < 0 || this.item.price < 0) {
      alert('Please fill in all fields correctly.');
      return;
    }

    if (this.isEdit) {
      this.inventoryService.updateItem(this.item).subscribe(() => {
        this.router.navigate(['/inventory']);
      });
    } else {
      this.inventoryService.addItem(this.item).subscribe(() => {
        this.router.navigate(['/inventory']);
      });
    }

    // const request$ = this.isEdit
    //   ? this.inventoryService.updateItem(this.item)
    //   : this.inventoryService.addItem(this.item);

    // request$.subscribe(() => this.router.navigate(['/inventory']));
  }

}
