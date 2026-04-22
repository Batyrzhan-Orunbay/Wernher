import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Branch } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { BranchService } from '../../core/services/branch.service';
import { formatApiError } from '../../core/utils/api-error';
import { AboutCardComponent } from '../../layout/right-rail/about-card.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import {
  FeedTab,
  FeedTabsComponent,
} from '../../shared/components/feed-tabs/feed-tabs.component';

type Filter = 'all' | 'official' | 'custom' | 'following';

@Component({
  selector: 'app-branches-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    PageShellComponent,
    AboutCardComponent,
    FeedTabsComponent,
    BranchAvatarComponent,
    IconComponent,
  ],
  templateUrl: './branches.page.html',
  styleUrl: './branches.page.css',
})
export class BranchesPage {
  private readonly branches = inject(BranchService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.auth.isAuthenticated;

  readonly search = signal('');
  readonly filter = signal<Filter>('all');
  readonly items = signal<Branch[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly tabs: FeedTab[] = [
    { id: 'all', label: 'All' },
    { id: 'official', label: 'Official' },
    { id: 'custom', label: 'Custom' },
    { id: 'following', label: 'Following' },
  ];

  constructor() {
    this.load();
  }

  setFilter(id: string): void {
    this.filter.set(id as Filter);
    this.load();
  }

  onSearch(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const f = this.filter();
    this.branches
      .list({
        search: this.search() || undefined,
        official:
          f === 'official' ? true : f === 'custom' ? false : undefined,
        ordering: '-subscribers_count',
      })
      .subscribe({
        next: (res) => {
          const list =
            f === 'following'
              ? res.results.filter((b) => b.is_subscribed)
              : res.results;
          this.items.set(list);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }

  onNewBranch(): void {
    if (!this.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/branches/new' },
      });
      return;
    }
    this.router.navigateByUrl('/branches/new');
  }

  onToggleSubscribe(branch: Branch, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }
    const req = branch.is_subscribed
      ? this.branches.unsubscribe(branch.slug)
      : this.branches.subscribe(branch.slug);
    req.subscribe({
      next: () => {
        this.items.update((list) =>
          list.map((b) =>
            b.id === branch.id
              ? {
                  ...b,
                  is_subscribed: !b.is_subscribed,
                  subscribers_count:
                    b.subscribers_count + (b.is_subscribed ? -1 : 1),
                }
              : b,
          ),
        );
      },
      error: (err) => this.error.set(formatApiError(err)),
    });
  }
}
