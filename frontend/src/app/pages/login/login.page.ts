import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { formatApiError } from '../../core/utils/api-error';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.page.html',
  styleUrl: './auth.css',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly username = signal('');
  readonly password = signal('');
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  onSubmit(): void {
    if (!this.username() || !this.password()) return;
    this.busy.set(true);
    this.error.set(null);
    this.auth
      .login({ username: this.username(), password: this.password() })
      .subscribe({
        next: () => {
          this.busy.set(false);
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
          this.router.navigateByUrl(returnUrl);
        },
        error: (err) => {
          this.busy.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }
}
