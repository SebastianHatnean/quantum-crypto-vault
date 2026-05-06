import { Component, inject, signal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KeysService } from '../../services/keys.service';
import { SUPPORTED_ALGORITHMS, type SupportedAlgorithm } from '../../models/key.model';

@Component({
  selector: 'vault-generate-key',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './generate-key.component.html',
})
export class GenerateKeyComponent {
  private readonly keysService = inject(KeysService);

  readonly isGenerating = this.keysService.isGenerating;
  readonly algorithms = SUPPORTED_ALGORITHMS;

  name = signal('');
  algorithm = signal<SupportedAlgorithm>('ECDH');
  successMessage = signal<string | null>(null);

  // Notifies parent (VaultDashboard) to refresh the audit log after generation
  readonly keyGenerated = output<void>();

  get isFormValid(): boolean {
    return this.name().trim().length > 0 && this.name().trim().length <= 100;
  }

  async onSubmit(): Promise<void> {
    if (!this.isFormValid || this.isGenerating()) return;

    await this.keysService.generateKey(this.name().trim(), this.algorithm());

    if (!this.keysService.error()) {
      this.successMessage.set(`Key "${this.name().trim()}" generated successfully.`);
      this.name.set('');
      this.keyGenerated.emit();
      // Clear success banner after 3 seconds
      setTimeout(() => this.successMessage.set(null), 3000);
    }
  }

  onAlgorithmChange(value: string): void {
    this.algorithm.set(value as SupportedAlgorithm);
  }
}
