import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { IconComponent } from '../../icon/icon.component';
import { UserAvatarComponent } from '../../user-avatar/user-avatar.component';

@Component({
  selector: 'app-composer',
  standalone: true,
  imports: [IconComponent, UserAvatarComponent],
  template: `
    <div class="composer" (click)="open()">
      <app-user-avatar
        [name]="userName()"
        [avatarUrl]="avatarUrl()"
        [size]="40" />
      <div class="composer__input">{{ placeholder() }}</div>
      <button
        type="button"
        class="w-btn w-btn--md w-btn--primary"
        (click)="open(); $event.stopPropagation()">
        <app-icon name="plus" [size]="16" />
        Post
      </button>
    </div>
  `,
  styles: [`
    .composer {
      background: var(--color-surface);
      border-radius: 16px;
      padding: 16px;
      box-shadow: var(--shadow-sm);
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      cursor: pointer;
      transition: box-shadow 150ms var(--ease-out);
    }
    .composer:hover { box-shadow: var(--shadow-md); }
    .composer__input {
      flex: 1;
      height: 44px;
      border-radius: 999px;
      background: var(--color-surface-muted);
      display: flex;
      align-items: center;
      padding: 0 18px;
      font-size: 15px;
      color: var(--color-text-subtle);
      min-width: 0;
    }
  `],
})
export class ComposerComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly placeholder = input<string>("What's happening in KBTU?");

  userName(): string {
    return this.auth.currentUser()?.display_name ?? '';
  }

  avatarUrl(): string | null {
    return this.auth.currentUser()?.avatar_url ?? null;
  }

  open(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/submit' },
      });
      return;
    }
    this.router.navigateByUrl('/submit');
  }
}
