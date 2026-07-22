import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { InventoryStore } from 'inventory';
import { AuthStore } from 'auth';
import { NotificationsService } from 'shared';

@Component({
  selector: 'lex-admin-inventory-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatDividerModule,
    DatePipe,
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './inventory-detail-page.component.html',
  styleUrl: './inventory-detail-page.component.scss',
})
export class InventoryDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(InventoryStore);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly detail = this.store.detail;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.store.loadMovement(id);
  }

  async confirm(): Promise<void> {
    const m = this.detail().data.data;
    if (!m) return;
    const ok = await this.store.confirmMovement(m.publicId);
    if (ok) this.notifications.success('common.OPERATION_SUCCESS');
    else this.notifications.error('common.OPERATION_ERROR');
  }

  async cancelMovement(): Promise<void> {
    const m = this.detail().data.data;
    if (!m) return;
    const ok = await this.store.cancelMovement(m.publicId);
    if (ok) this.notifications.success('common.OPERATION_SUCCESS');
    else this.notifications.error('common.OPERATION_ERROR');
  }
}
