import { Component, computed, input, output } from '@angular/core';

import { Branch } from '../../core/models';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { RailCardComponent } from './rail-card.component';

@Component({
  selector: 'app-branch-info-card',
  standalone: true,
  imports: [RailCardComponent, BranchAvatarComponent, IconComponent],
  templateUrl: './branch-info-card.component.html',
  styleUrl: './branch-info-card.component.css',
})
export class BranchInfoCardComponent {
  readonly branch = input.required<Branch>();
  readonly canSubscribe = input<boolean>(true);

  readonly toggleSubscribe = output<void>();

  readonly membersLabel = computed(() => {
    const n = this.branch().subscribers_count;
    return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
  });

  readonly year = computed(() => {
    try {
      return new Date(this.branch().created_at).getFullYear();
    } catch {
      return '—';
    }
  });
}
