import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { InventoryItem } from '../../models/inventory-item.model';
import { InventoryService } from '../../services/inventory.service';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { DeleteConfirmDialogComponent } from '../../dialogs/delete-confirm-dialog.component';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Category, CategoryService } from '../../../categories/category.service';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { interval } from 'rxjs/internal/observable/interval';
import { switchMap } from 'rxjs/internal/operators/switchMap';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatCardModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule,
    MatIconModule, MatTableModule, MatPaginatorModule, MatSortModule, MatDialogModule, MatSnackBarModule, MatTabsModule],
  templateUrl: './inventory-list.component.html',
  styleUrl: './inventory-list.component.scss'
})
export class InventoryListComponent implements OnInit {
  dataSource = new MatTableDataSource<InventoryItem>([]);
  displayedColumns: string[] = ['name', 'quantity', 'price', 'category', 'actions'];
  isLoading = false;

  categories: Category[] = [];
  selectedCategoryId: number = 0;

  totalItems = 0;
  pageSize = 5;
  currentPage = 0;

  private service = inject(InventoryService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;


  ngOnInit(): void {
    this.loadCategories();
    this.loadItems();

    interval(10000).subscribe(() => this.loadItems());

    this.route.queryParams.subscribe(params => {
      // const categoryName = params['category'];
      // if (categoryName) {
      //   const match = this.categories.find(c => c.name === categoryName);
      //   if (match) this.selectedCategoryId = match.id;
      // }
    });
  }

  loadCategories() {
    this.categoryService.getAll().subscribe(cats => {
      this.categories = [{ id: 0, name: 'All' }, ...cats];

      // Now handle query param
      const categoryName = this.route.snapshot.queryParamMap.get('category');
      if (categoryName) {
        const match = this.categories.find(c => c.name === categoryName);
        if (match) {
          this.selectedCategoryId = match.id;
        }
      }

      this.loadItems(); // Load items after category selection
    });
  }

  loadItems() {
    this.isLoading = true;
    this.service.getItems(this.selectedCategoryId, this.currentPage + 1, this.pageSize).subscribe({
      next: (res) => {
        this.dataSource.data = res.items;
        this.totalItems = res.total;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading = false;
      },
      error: () => {
        this.snack.open('Failed to load inventory.', 'Dismiss', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  applyFilter(event: Event) {
    const value = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.filter = value;
    this.dataSource.filterPredicate = (data, filter) =>
      data.name.toLowerCase().includes(filter) ||
      (data.category?.name?.toLowerCase().includes(filter) ?? false);
  }

  onCategoryChange(categoryId: number) {
    this.selectedCategoryId = categoryId;
    this.loadItems();
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadItems();
  }

  // selectedCategory = 'All';

  // onTabChange(event: MatTabChangeEvent) {
  //   debugger;
  //   const tabLabel = event.tab.textLabel;
  //   this.selectedCategory = tabLabel;
  //   this.applyCategoryFilter();
  // }

  // applyCategoryFilter() {
  //   debugger;
  //   this.dataSource.filterPredicate = (data, filter) => {
  //     const name = data.category?.name?.toLowerCase();
  //     return filter === 'All' || name === filter.toLowerCase();
  //   };
  //   this.dataSource.filter = this.selectedCategory;
  // }

  deleteItem(id: number) {
    const dialogRef = this.dialog.open(DeleteConfirmDialogComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.service.deleteItem(id).subscribe(() => {
          this.dataSource.data = this.dataSource.data.filter(item => item.id !== id);
        });
      }
    });
  }

  exportToExcel() {
    const worksheet = XLSX.utils.json_to_sheet(this.dataSource.filteredData);
    const workbook = { Sheets: { 'Inventory': worksheet }, SheetNames: ['Inventory'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    FileSaver.saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), 'Inventory.xlsx');
  }

  exportToPDF() {
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['Name', 'Qty', 'Price']],
      body: this.dataSource.filteredData.map(i => [i.name, i.quantity, i.price]),
    });
    doc.save('Inventory.pdf');
  }

}
