import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { KeysService } from '../../services/keys.service';
import type { AuditAction } from '../../models/audit.model';

@Component({
  selector: 'vault-audit-log',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './audit-log.component.html',
})
export class AuditLogComponent {
  readonly keysService = inject(KeysService);
  readonly auditLog = this.keysService.auditLog;

  // Maps audit actions to display labels and badge color classes
  readonly actionMeta: Record<AuditAction, { label: string; classes: string }> = {
    KEY_GENERATED: {
      label: 'Generated',
      classes: 'bg-emerald-400/10 text-emerald-200 border-emerald-300/30',
    },
    KEY_DELETED: {
      label: 'Deleted',
      classes: 'bg-red-500/10 text-red-200 border-red-300/30',
    },
    KEY_VIEWED: {
      label: 'Viewed',
      classes: 'bg-slate-400/10 text-slate-300 border-slate-300/20',
    },
  };
}
