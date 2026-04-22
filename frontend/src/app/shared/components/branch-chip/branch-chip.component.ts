import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Branch } from '../../../core/models';
import { BranchAvatarComponent } from '../../branch-avatar/branch-avatar.component';
import { IconComponent } from '../../icon/icon.component';

@Component({
  selector: 'app-branch-chip',
  standalone: true,
  imports: [RouterLink, BranchAvatarComponent, IconComponent],
  template: `
    @if (branch(); as b) {
      <a class="branch-chip" [routerLink]="['/b', b.slug]">
        <app-branch-avatar
          [slug]="b.slug"
          [name]="b.name"
          [size]="20"
          [official]="b.is_official" />
        <span>{{ b.name }}</span>
        @if (b.is_official) {
          <span class="branch-chip__badge" title="Official">
            <app-icon name="check-badge" [size]="13" />
          </span>
        }
      </a>
    }
  `,
  styles: [`
    :host { display: inline-flex; }
    .branch-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 24px;
      padding: 2px 10px 2px 3px;
      border-radius: 999px;
      background: var(--color-surface-muted);
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text);
      transition: background 150ms var(--ease-out);
    }
    .branch-chip:hover {
      background: var(--color-accent-50);
      color: var(--color-accent-500);
    }
    .branch-chip__badge {
      color: var(--color-accent-500);
      display: inline-flex;
    }
  `],
})
export class BranchChipComponent {
  readonly branch = input.required<Branch>();
}
