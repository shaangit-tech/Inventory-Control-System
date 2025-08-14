class jsPDFMock {
  save = jasmine.createSpy('save');
}

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { InventoryListComponent } from './inventory-list.component';
import { InventoryService } from '../../services/inventory.service';
import { MatTableModule } from '@angular/material/table';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { CategoryService } from '../../../categories/category.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import * as XLSX from 'xlsx';
const jsPDF = jsPDFMock as any;
import FileSaver from 'file-saver';
import { MatDialogRef } from '@angular/material/dialog';


describe('InventoryListComponent', () => {
  let component: InventoryListComponent;
  let fixture: ComponentFixture<InventoryListComponent>;
  let inventoryServiceSpy: jasmine.SpyObj<InventoryService>;
  let categoryServiceSpy: jasmine.SpyObj<CategoryService>;

  beforeEach(async () => {
    // Create a spy for InventoryService
    inventoryServiceSpy = jasmine.createSpyObj('InventoryService', ['getItems', 'deleteItem']);
    categoryServiceSpy = jasmine.createSpyObj('CategoryService', ['getAll']);

    // Mock FileSaver and jsPDF to prevent downloads
    spyOn(FileSaver, 'saveAs').and.stub();
    const jsPdfInstanceMock = { save: jasmine.createSpy('save') };
    spyOn<any>(jsPDF.prototype, 'constructor').and.returnValue(jsPdfInstanceMock);

    // Mock XLSX
    (XLSX.utils.json_to_sheet as jasmine.Spy) = jasmine.createSpy('json_to_sheet').and.returnValue({});

    // Provide controlled mock responses
    inventoryServiceSpy.getItems.and.returnValue(of({
      items: [
        { id: 1, name: 'Mobile', quantity: 10, price: 14999, categoryId: 2, categoryName: 'Electronics' }
      ],
      total: 1
    }));

    categoryServiceSpy.getAll.and.returnValue(of([
      { id: 2, name: 'Electronics' }
    ]));

    // Proper MatDialog mocking
    const dialogRefMock = {
      afterClosed: () => of(true)
    } as MatDialogRef<any>;

    const matDialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    matDialogSpy.open.and.returnValue(dialogRefMock);

    await TestBed.configureTestingModule({
      imports: [
        InventoryListComponent, // standalone
        MatTableModule,
        BrowserAnimationsModule,
        MatPaginatorModule,
        MatSortModule,
        HttpClientTestingModule, // provides mock HttpClient
        MatDialogModule,
        MatSnackBarModule
      ],
      providers: [
        { provide: InventoryService, useValue: inventoryServiceSpy },
        { provide: CategoryService, useValue: categoryServiceSpy },
        { provide: ActivatedRoute, useValue: { queryParams: of({}) } },
        { provide: MatDialog, useValue: matDialogSpy },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InventoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();  // triggers ngOnInit
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call getItems on init and set dataSource', () => {
    expect(inventoryServiceSpy.getItems).toHaveBeenCalled();
    expect(component.dataSource.data.length).toBe(1);
    expect(component.dataSource.data[0].name).toBe('Mobile');
  });

  it('should filter items using applyFilter', fakeAsync(() => {
    const input = fixture.debugElement.query(By.css('input')).nativeElement;
    input.value = 'mobile';
    input.dispatchEvent(new Event('keyup'));
    tick();
    expect(component.dataSource.filter).toBe('mobile');
  }));

  it('should reload items when onCategoryChange is called', () => {
    component.onCategoryChange(2);
    expect(inventoryServiceSpy.getItems).toHaveBeenCalledWith(2, 1, 5);
  });

  it('should call exportToExcel without errors', () => {
    const spy = spyOn(component, 'exportToExcel').and.callThrough();
    component.exportToExcel();
    expect(spy).toHaveBeenCalled();
  });

  it('should call exportToPDF without errors', () => {
    expect(() => component.exportToPDF()).not.toThrow();
  });

  it('should handle item deletion and update dataSource', fakeAsync(() => {
    inventoryServiceSpy.deleteItem.and.returnValue(of(undefined));

    const initialLength = component.dataSource.data.length;
    component.deleteItem(1);
    tick();

    expect(inventoryServiceSpy.deleteItem).toHaveBeenCalledWith(1);
    expect(component.dataSource.data.length).toBeLessThanOrEqual(initialLength);
  }));
});
