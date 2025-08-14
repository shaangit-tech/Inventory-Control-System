import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { InventoryItem } from '../models/inventory-item.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7202/api/Inventory';

  constructor() { }

  getItems(categoryId: number = 0, page: number = 1, size: number = 5): Observable<{ items: InventoryItem[]; total: number }> {
    let params = new HttpParams()
      .set('categoryId', categoryId.toString())
      .set('page', page)
      .set('size', size);

    // if (categoryId && categoryId > 0) {
    //   debugger;
    //   params = params.set('categoryId', categoryId.toString());
    // }

    return this.http.get<{ items: InventoryItem[]; total: number }>(this.apiUrl, { params });
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`);
  }

  getCategorySummary(): Observable<{ category: string; count: number }[]> {
    return this.http.get<{ category: string; count: number }[]>(`${this.apiUrl}/category-summary`);
  }

  getDashboardSummary(): Observable<{ totalItems: number; lowStock: number }> {
    return this.http.get<{ totalItems: number; lowStock: number }>(`${this.apiUrl}/dashboard-summary`);
  }

  getItem(id: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.apiUrl}/${id}`);
  }

  addItem(item: InventoryItem): Observable<any> {
    return this.http.post(this.apiUrl, item);
  }

  updateItem(item: InventoryItem): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${item.id}`, item);
  }

  deleteItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
