import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { Branch } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { BranchService } from '../../core/services/branch.service';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, BranchAvatarComponent, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent implements OnInit {
  private readonly branches = inject(BranchService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly currentUser = this.auth.currentUser;
  readonly myBranches = signal<Branch[]>([]);

  ngOnInit(): void {
    if (this.isAuthenticated()) {
      this.branches
        .list({ page_size: 50, ordering: 'name' })
        .subscribe({
          next: (res) =>
            this.myBranches.set(
              res.results.filter((b) => b.is_subscribed).slice(0, 5),
            ),
          error: () => this.myBranches.set([]),
        });
    }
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
}
