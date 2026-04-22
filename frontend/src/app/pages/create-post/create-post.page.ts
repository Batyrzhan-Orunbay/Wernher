import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Branch } from '../../core/models';
import { BranchService } from '../../core/services/branch.service';
import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { formatApiError } from '../../core/utils/api-error';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { UserAvatarComponent } from '../../shared/user-avatar/user-avatar.component';

const MAX_LEN = 500;

@Component({
  selector: 'app-create-post-page',
  standalone: true,
  imports: [FormsModule, IconComponent, BranchAvatarComponent, UserAvatarComponent],
  templateUrl: './create-post.page.html',
  styleUrl: './create-post.page.css',
})
export class CreatePostPage implements OnInit {
  private readonly posts = inject(PostService);
  private readonly branches = inject(BranchService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly body = signal('');
  readonly branchSlug = signal<string>('main');
  readonly branchPickerOpen = signal(false);

  readonly allBranches = signal<Branch[]>([]);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly currentUser = this.auth.currentUser;

  readonly selectedBranch = computed(() =>
    this.allBranches().find((b) => b.slug === this.branchSlug()) ?? null,
  );
  readonly isIncognito = computed(
    () => this.selectedBranch()?.is_incognito ?? false,
  );
  readonly remaining = computed(() => MAX_LEN - this.body().length);
  readonly isOver = computed(() => this.remaining() < 0);
  readonly canPost = computed(() => {
    const len = this.body().trim().length;
    return len > 0 && len <= MAX_LEN && !!this.selectedBranch();
  });

  readonly max = MAX_LEN;

  ngOnInit(): void {
    const bFromQuery = this.route.snapshot.queryParamMap.get('branch');
    if (bFromQuery) this.branchSlug.set(bFromQuery);

    this.branches.list({ page_size: 100, ordering: 'name' }).subscribe({
      next: (res) => this.allBranches.set(res.results),
      error: (err) => this.error.set(formatApiError(err)),
    });
  }

  pickBranch(b: Branch): void {
    this.branchSlug.set(b.slug);
    this.branchPickerOpen.set(false);
  }

  close(): void {
    if (window.history.length > 1) window.history.back();
    else this.router.navigateByUrl('/');
  }

  submit(): void {
    if (!this.canPost()) return;
    this.submitting.set(true);
    this.error.set(null);
    this.posts
      .create({
        body: this.body().trim(),
        branch: this.branchSlug(),
        is_anonymous: this.isIncognito() ? true : false,
      })
      .subscribe({
        next: (p) => {
          this.submitting.set(false);
          this.router.navigate(['/p', p.id]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }
}
