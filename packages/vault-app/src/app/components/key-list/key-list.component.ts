import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { KeysService } from '../../services/keys.service';

@Component({
  selector: 'vault-key-list',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './key-list.component.html',
})
export class KeyListComponent {
  readonly keysService = inject(KeysService);
  readonly keys = this.keysService.keys;
  readonly isLoading = this.keysService.isLoading;
  readonly error = this.keysService.error;
  readonly keyCount = this.keysService.keyCount;

  async onDelete(id: string, name: string): Promise<void> {
    // Simple confirm — no custom modal needed for a key management table
    if (!confirm(`Delete key "${name}"? This cannot be undone.`)) return;
    await this.keysService.deleteKey(id);
  }
}
