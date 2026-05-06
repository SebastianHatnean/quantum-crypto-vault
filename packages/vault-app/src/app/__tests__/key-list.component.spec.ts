import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { signal } from '@angular/core';
import { KeyListComponent } from '../components/key-list/key-list.component';
import { KeysService } from '../services/keys.service';
import type { KeyRecord } from '../models/key.model';

const mockKeys: KeyRecord[] = [
  {
    id: '1',
    name: 'prod-signing',
    algorithm: 'ECDH',
    createdAt: '2024-01-15T10:00:00Z',
    fingerprint: 'ab:cd:ef:01',
  },
  {
    id: '2',
    name: 'staging-auth',
    algorithm: 'ECDSA',
    createdAt: '2024-01-16T12:00:00Z',
    fingerprint: 'de:ad:be:ef',
  },
];

describe('KeyListComponent', () => {
  let keysServiceMock: Partial<KeysService>;

  beforeEach(() => {
    keysServiceMock = {
      keys: signal(mockKeys),
      isLoading: signal(false),
      error: signal(null),
      keyCount: signal(mockKeys.length),
      deleteKey: jest.fn().mockResolvedValue(undefined),
    } as unknown as Partial<KeysService>;

    TestBed.configureTestingModule({
      imports: [KeyListComponent],
      providers: [{ provide: KeysService, useValue: keysServiceMock }],
    });
  });

  it('should render a row for each key', async () => {
    const fixture = TestBed.createComponent(KeyListComponent);
    fixture.detectChanges();

    const rows = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(rows.length).toBe(mockKeys.length);
  });

  it('should display the key name and algorithm', () => {
    const fixture = TestBed.createComponent(KeyListComponent);
    fixture.detectChanges();

    const html = fixture.nativeElement.innerHTML as string;
    expect(html).toContain('prod-signing');
    expect(html).toContain('ECDH');
    expect(html).toContain('staging-auth');
  });

  it('should show empty state when there are no keys', () => {
    (keysServiceMock.keys as ReturnType<typeof signal>).set([]);
    (keysServiceMock.keyCount as ReturnType<typeof signal>).set(0);

    const fixture = TestBed.createComponent(KeyListComponent);
    fixture.detectChanges();

    const html = fixture.nativeElement.innerHTML as string;
    expect(html).toContain('No active keys yet');
    expect(fixture.debugElement.query(By.css('tbody'))).toBeNull();
  });

  it('should call deleteKey when Delete button is clicked and user confirms', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    const fixture = TestBed.createComponent(KeyListComponent);
    fixture.detectChanges();

    const deleteBtn = fixture.debugElement.query(By.css('[aria-label="Delete key prod-signing"]'));
    deleteBtn.nativeElement.click();

    await fixture.whenStable();
    expect(keysServiceMock.deleteKey).toHaveBeenCalledWith('1');
  });
});
