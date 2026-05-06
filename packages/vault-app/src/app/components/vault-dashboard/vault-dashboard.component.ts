import { Component, inject, OnInit } from '@angular/core';
import { KeysService } from '../../services/keys.service';
import { GenerateKeyComponent } from '../generate-key/generate-key.component';
import { KeyListComponent } from '../key-list/key-list.component';
import { AuditLogComponent } from '../audit-log/audit-log.component';

@Component({
  selector: 'vault-dashboard',
  standalone: true,
  imports: [GenerateKeyComponent, KeyListComponent, AuditLogComponent],
  templateUrl: './vault-dashboard.component.html',
})
export class VaultDashboardComponent implements OnInit {
  private readonly keysService = inject(KeysService);

  ngOnInit(): void {
    void this.keysService.loadKeys();
    void this.keysService.loadAuditLog();
  }

  onKeyGenerated(): void {
    void this.keysService.loadAuditLog();
  }
}
