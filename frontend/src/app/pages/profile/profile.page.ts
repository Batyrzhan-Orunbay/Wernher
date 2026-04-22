import { Component, OnChanges, SimpleChanges, computed, inject, input, signal } from '@angular/core';

import { Post, UserProfile } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { PostService } from '../../core/services/post.service';
import { UserService } from '../../core/services/user.service';
import { formatApiError } from '../../core/utils/api-error';
import { PopularBranchesComponent } from '../../layout/right-rail/popular-branches.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { IconComponent } from '../../shared/icon/icon.component';
import {
  FeedTab,
  FeedTabsComponent,
} from '../../shared/components/feed-tabs/feed-tabs.component';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';

type Tab = 'posts' | 'comments';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    PageShellComponent,
    PopularBranchesComponent,
    IconComponent,
    FeedTabsComponent,
    PostCardComponent,
  ],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.css',
})
export class ProfilePage implements OnChanges {
  private readonly users = inject(UserService);
  private readonly posts = inject(PostService);
  private readonly auth = inject(AuthService);

  readonly username = input.required<string>();

  readonly profile = signal<UserProfile | null>(null);
  readonly items = signal<Post[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly tab = signal<Tab>('posts');
  readonly tabs: FeedTab[] = [
    { id: 'posts', label: 'Posts' },
    { id: 'comments', label: 'Comments' },
  ];

  readonly isSelf = computed(() => {
    const u = this.auth.currentUser();
    const p = this.profile();
    return !!(u && p && u.username === p.username);
  });

  readonly initial = computed(() => {
    const p = this.profile();
    return ((p?.display_name || p?.username || '?') as string)
      .charAt(0)
      .toUpperCase();
  });

  readonly joinedLabel = computed(() => {
    const p = this.profile();
    if (!p) return '';
    try {
      const d = new Date(p.created_at);
      return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return '';
    }
  });

  ngOnChanges(_changes: SimpleChanges): void {
    this.load();
  }

  setTab(id: string): void { this.tab.set(id as Tab); }

  load(): void {
    const u = this.username();
    if (!u) return;
    this.loading.set(true);
    this.error.set(null);

    this.users.profile(u).subscribe({
      next: (p) => this.profile.set(p),
      error: (err) => this.error.set(formatApiError(err)),
    });

    this.posts.list({ author: u, ordering: '-created_at' }).subscribe({
      next: (res) => {
        this.items.set(res.results);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  onPostChanged(updated: Post): void {
    this.items.update((list) =>
      list.map((p) => (p.id === updated.id ? updated : p)),
    );
  }
}
