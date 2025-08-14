import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { InventoryService } from './inventory.service';

describe('InventoryService', () => {
  let service: InventoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],   // replaces HttpClient with mock version
      providers: [InventoryService]
    });
    service = TestBed.inject(InventoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());   // ensures no outstanding HTTP requests remain

  it('should retrieve inventory items', () => {
    const mockResponse = {
      items: [
        { id: 1, name: 'Mobile', quantity: 10, price: 1000 }
      ],
      total: 1
    };

    // Call service
    service.getItems().subscribe(res => {
      expect(res.items.length).toBe(1);
      expect(res.items[0].name).toBe('Mobile');
      expect(res.total).toBe(1);
    });

    // Expect a GET call to the correct endpoint
    const req = httpMock.expectOne(req =>
      req.method === 'GET' &&
      req.url.includes('/api/Inventory')
    );
    expect(req.request.method).toBe('GET');

    // Respond with mock data
    req.flush(mockResponse);
  });

});
