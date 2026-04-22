import { Component, OnChanges, SimpleChanges, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Comment, Post, VoteValue } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CommentService } from '../../core/services/comment.service';
import { PostService } from '../../core/services/post.service';
import { formatApiError } from '../../core/utils/api-error';
import { BranchInfoCardComponent } from '../../layout/right-rail/branch-info-card.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { UserAvatarComponent } from '../../shared/user-avatar/user-avatar.component';
import { VoteInlineComponent } from '../../shared/vote-inline/vote-inline.component';
import { ChipComponent } from '../../shared/chip/chip.component';
import { BranchChipComponent } from '../../shared/components/branch-chip/branch-chip.component';
import { CommentItemComponent } from '../../shared/components/comment-item/comment-item.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

type CommentSort = 'best' | 'new' | 'old';

@Component({
  selector: 'app-post-detail-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    PageShellComponent,
    BranchInfoCardComponent,
    IconComponent,
    UserAvatarComponent,
    VoteInlineComponent,
    ChipComponent,
    BranchChipComponent,
    CommentItemComponent,
    TimeAgoPipe,
  ],
  templateUrl: './post-detail.page.html',
  styleUrl: './post-detail.page.css',
})
export class PostDetailPage implements OnChanges {
  private readonly postsApi = inject(PostService);
  private readonly commentsApi = inject(CommentService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  readonly post = signal<Post | null>(null);
  readonly comments = signal<Comment[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly newCommentBody = signal('');
  readonly posting = signal(false);
  readonly composerOpen = signal(false);
  readonly sort = signal<CommentSort>('best');

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly currentUser = this.auth.currentUser;

  readonly sortedComments = computed(() => {
    const list = [...this.comments()];
    const key = this.sort();
    if (key === 'best') list.sort((a, b) => b.score - a.score);
    else if (key === 'new')
      list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    else
      list.sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
    return list;
  });

  readonly anon = computed(() => {
    const p = this.post();
    return !!p && (p.is_anonymous || !p.author);
  });

  ngOnChanges(_changes: SimpleChanges): void {
    this.load();
  }

  load(): void {
    const postId = Number(this.id());
    if (!postId) return;
    this.loading.set(true);
    this.error.set(null);

    this.postsApi.get(postId).subscribe({
      next: (p) => {
        this.post.set(p);
        if (this.isAuthenticated()) {
          this.postsApi.view(postId).subscribe({
            next: (res) => {
              const current = this.post();
              if (current && res.counted) {
                this.post.set({ ...current, views_count: res.views_count });
              }
            },
            error: () => {},
          });
        }
      },
      error: (err) => this.error.set(formatApiError(err)),
    });

    this.commentsApi.listForPost(postId).subscribe({
      next: (list) => {
        this.comments.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  onVote(value: VoteValue): void {
    const p = this.post();
    if (!p) return;
    this.postsApi.vote(p.id, value).subscribe({
      next: (res) =>
        this.post.set({
          ...p,
          score: res.score,
          upvotes: res.upvotes,
          downvotes: res.downvotes,
          my_vote: res.my_vote,
        }),
      error: (err) => this.error.set(formatApiError(err)),
    });
  }

  setSort(s: CommentSort): void { this.sort.set(s); }

  onSubmitComment(): void {
    const body = this.newCommentBody().trim();
    const p = this.post();
    if (!body || !p) return;
    this.posting.set(true);
    this.commentsApi.create(p.id, { body, parent: null }).subscribe({
      next: (created) => {
        this.posting.set(false);
        this.newCommentBody.set('');
        this.composerOpen.set(false);
        this.comments.update((list) => [...list, created]);
      },
      error: (err) => {
        this.posting.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  onReplyAdded(reply: Comment): void {
    this.comments.update((list) => addReply(list, reply));
  }

  onCommentChanged(updated: Comment): void {
    this.comments.update((list) => replaceComment(list, updated));
  }

  onCommentRemoved(id: number): void {
    this.comments.update((list) => removeComment(list, id));
  }

  isAuthor(): boolean {
    const p = this.post();
    const u = this.currentUser();
    return !!(p && u && p.author && p.author.id === u.id);
  }

  onDeletePost(): void {
    const p = this.post();
    if (!p) return;
    if (!confirm('Delete this post?')) return;
    this.postsApi.remove(p.id).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err) => this.error.set(formatApiError(err)),
    });
  }

  goBack(): void {
    if (window.history.length > 1) window.history.back();
    else this.router.navigateByUrl('/');
  }
}

function addReply(list: Comment[], reply: Comment): Comment[] {
  return list.map((c) => {
    if (c.id === reply.parent) {
      return { ...c, replies: [...(c.replies ?? []), reply] };
    }
    if (c.replies?.length) {
      return { ...c, replies: addReply(c.replies, reply) };
    }
    return c;
  });
}

function replaceComment(list: Comment[], updated: Comment): Comment[] {
  return list.map((c) => {
    if (c.id === updated.id) {
      return { ...updated, replies: c.replies };
    }
    if (c.replies?.length) {
      return { ...c, replies: replaceComment(c.replies, updated) };
    }
    return c;
  });
}

function removeComment(list: Comment[], id: number): Comment[] {
  return list
    .filter((c) => c.id !== id)
    .map((c) =>
      c.replies?.length
        ? { ...c, replies: removeComment(c.replies, id) }
        : c,
    );
}
