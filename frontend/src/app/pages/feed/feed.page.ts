import { Component, inject, signal } from '@angular/core';

import { Post } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { FeedService } from '../../core/services/feed.service';
import { PostService } from '../../core/services/post.service';
import { formatApiError } from '../../core/utils/api-error';
import { AboutCardComponent } from '../../layout/right-rail/about-card.component';
import { PopularBranchesComponent } from '../../layout/right-rail/popular-branches.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { ComposerComponent } from '../../shared/components/composer/composer.component';
import {
  FeedTab,
  FeedTabsComponent,
} from '../../shared/components/feed-tabs/feed-tabs.component';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';

type FeedTabId = 'following' | 'explore' | 'hot' | 'new';

@Component({
  selector: 'app-feed-page',
  standalone: true,
  imports: [
    PageShellComponent,
    ComposerComponent,
    FeedTabsComponent,
    PostCardComponent,
    PopularBranchesComponent,
    AboutCardComponent,
  ],
  templateUrl: './feed.page.html',
  styles: [`
    .feed__status {
      padding: 32px 0;
      text-align: center;
      color: var(--color-text-muted);
    }
    .feed__status--error { color: var(--color-danger); }
  `],
})
export class FeedPage {
  private readonly feed = inject(FeedService);
  private readonly posts = inject(PostService);
  private readonly auth = inject(AuthService);

  readonly isAuthenticated = this.auth.isAuthenticated;

  readonly tab = signal<FeedTabId>(
    this.auth.isAuthenticated() ? 'following' : 'hot',
  );
  readonly items = signal<Post[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly tabs: FeedTab[] = [
    { id: 'following', label: 'Following' },
    { id: 'explore', label: 'Explore' },
    { id: 'hot', label: 'Hot', icon: 'flame' },
    { id: 'new', label: 'New', icon: 'clock' },
  ];

  readonly visibleTabs = this.tabs.filter(
    (t) => t.id !== 'following' || this.isAuthenticated(),
  );

  constructor() {
    this.load();
  }

  setTab(id: string): void {
    this.tab.set(id as FeedTabId);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    const handler = {
      next: (res: { results: Post[] }) => {
        this.items.set(res.results);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(formatApiError(err));
      },
    };

    const t = this.tab();
    if (t === 'following' && this.isAuthenticated()) {
      this.feed.list().subscribe(handler);
    } else if (t === 'explore') {
      this.posts.list({ ordering: '-created_at' }).subscribe(handler);
    } else if (t === 'hot') {
      this.posts.list({ ordering: '-score' }).subscribe(handler);
    } else {
      this.posts.list({ ordering: '-created_at' }).subscribe(handler);
    }
  }

  onPostChanged(updated: Post): void {
    this.items.update((list) =>
      list.map((p) => (p.id === updated.id ? updated : p)),
    );
  }
}
