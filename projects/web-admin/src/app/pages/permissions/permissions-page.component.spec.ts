import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PageEvent } from '@angular/material/paginator';
import { PermissionsStore } from 'permissions';
import { PermissionsPageComponent } from './permissions-page.component';

describe('PermissionsPageComponent', () => {
  const mockPermissionsStore = {
    list: () => ({
      data: { loading: false, error: null, value: [] },
      pagination: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
      filters: {},
    }),
    loadPermissions: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermissionsPageComponent],
      providers: [
        provideTranslateService(),
        { provide: PermissionsStore, useValue: mockPermissionsStore },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PermissionsPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load permissions on construction', () => {
    TestBed.createComponent(PermissionsPageComponent);
    expect(mockPermissionsStore.loadPermissions).toHaveBeenCalledTimes(1);
  });

  it('should have correct columns', () => {
    const fixture = TestBed.createComponent(PermissionsPageComponent);
    expect(fixture.componentInstance.cols).toEqual(['name', 'description']);
  });

  it('should call loadPermissions with page params on page change', () => {
    const fixture = TestBed.createComponent(PermissionsPageComponent);
    const event: PageEvent = { pageIndex: 1, pageSize: 20, length: 50 };
    fixture.componentInstance.onPageChange(event);
    expect(mockPermissionsStore.loadPermissions).toHaveBeenCalledWith({
      page: 1,
      size: 20,
    });
  });

  it('should expose list from store', () => {
    const fixture = TestBed.createComponent(PermissionsPageComponent);
    expect(fixture.componentInstance.list).toBeDefined();
  });
});
