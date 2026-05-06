import { Component } from '@angular/core';
import { VaultDashboardComponent } from './components/vault-dashboard/vault-dashboard.component';

@Component({
  selector: 'vault-app-root',
  standalone: true,
  imports: [VaultDashboardComponent],
  template: `<vault-dashboard />`,
})
export class AppComponent {}
