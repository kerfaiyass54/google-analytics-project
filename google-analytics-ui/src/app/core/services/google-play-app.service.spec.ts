import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { GooglePlayAppService } from './google-play-app.service';

describe('GooglePlayAppService', () => {
  let service: GooglePlayAppService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GooglePlayAppService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates an application using the API payload', () => {
    const payload = { app: 'Calendar' } as never;
    service.create(payload).subscribe(response => expect(response.app).toBe('Calendar'));

    const request = http.expectOne('http://localhost:8880/api/google-play-apps');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush({ app: 'Calendar' } as never);
  });

  it('requests application details by id', () => {
    service.getDetails(12).subscribe(response => expect(response.id).toBe(12));

    const request = http.expectOne('http://localhost:8880/api/google-play-apps/12');
    expect(request.request.method).toBe('GET');
    request.flush({ id: 12 } as never);
  });

  it('requests a sorted application page with the supplied pagination', () => {
    service.findAll(2, 15).subscribe(response => expect(response.totalElements).toBe(1));

    const request = http.expectOne(req =>
      req.url === 'http://localhost:8880/api/google-play-apps'
      && req.params.get('page') === '2'
      && req.params.get('size') === '15'
      && req.params.get('sort') === 'app,asc'
    );
    expect(request.request.method).toBe('GET');
    request.flush({ totalElements: 1, content: [] } as never);
  });

  it('updates and deletes an application using its id', () => {
    service.update(7, { app: 'Updated' } as never).subscribe();
    const update = http.expectOne('http://localhost:8880/api/google-play-apps/7');
    expect(update.request.method).toBe('PUT');
    update.flush({} as never);

    service.delete(7).subscribe();
    const remove = http.expectOne('http://localhost:8880/api/google-play-apps/7');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
