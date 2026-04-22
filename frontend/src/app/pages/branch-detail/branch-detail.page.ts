import { Component, OnChanges, SimpleChanges, inject, input, signal } from '@angular/core';

import { Branch, Post } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { BranchService } from '../../core/services/branch.service';
import { formatApiError } from '../../core/utils/api-error';
import { BranchInfoCardComponent } from '../../layout/right-rail/branch-info-card.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { ChipComponent } from '../../shared/chip/chip.component';
import {
  FeedTab,
  FeedTabsComponent,
} from '../../shared/components/feed-tabs/feed-tabs.component';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';

type SortKey = '-created_at' | '-score';

@Component({
  selector: 'app-branch-detail-page',
  standalone: true,
  imports: [
    PageShellComponent,
    BranchInfoCardComponent,
    BranchAvatarComponent,
    IconComponent,
    ChipComponent,
    FeedTabsComponent,
    PostCardComponent,
  ],
  templateUrl: './branch-detail.page.html',
  styleUrl: './branch-detail.page.css',
})
export class BranchDetailPage implements OnChanges {
  private readonly branches = inject(BranchService);
  private readonly auth = inject(AuthService);

  readonly slug = input.required<string>();
  readonly isAuthenticated = this.auth.isAuthenticated;

  readonly branch = signal<Branch | null>(null);
  readonly posts = signal<Post[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly tab = signal<'posts' | 'about'>('posts');
  readonly sort = signal<SortKey>('-created_at');

  readonly tabs: FeedTab[] = [
    { id: 'posts', label: 'Posts' },
    { id: 'about', label: 'About' },
  ];

  ngOnChanges(_changes: SimpleChanges): void {
    this.load();
  }

  load(): void {
    const s = this.slug();
    if (!s) return;
    this.loading.set(true);
    this.error.set(null);

    this.branches.get(s).subscribe({
      next: (b) => this.branch.set(b),
      error: (err) => this.error.set(formatApiError(err)),
    });

    this.branches.listPosts(s, { ordering: this.sort() }).subscribe({
      next: (res) => {
        this.posts.set(res.results);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  setTab(id: string): void {
    this.tab.set(id as 'posts' | 'about');
  }

  setSort(s: SortKey): void {
    this.sort.set(s);
    this.load();
  }

  onToggleSubscribe(): void {
    const b = this.branch();
    if (!b) return;
    const req = b.is_subscribed
      ? this.branches.unsubscribe(b.slug)
      : this.branches.subscribe(b.slug);
    req.subscribe({
      next: () =>
        this.branch.set({
          ...b,
          is_subscribed: !b.is_subscribed,
          subscribers_count: b.subscribers_count + (b.is_subscribed ? -1 : 1),
        }),
      error: (err) => this.error.set(formatApiError(err)),
    });
  }

  onPostChanged(updated: Post): void {
    this.posts.update((list) =>
      list.map((p) => (p.id === updated.id ? updated : p)),
    );
  }
}
