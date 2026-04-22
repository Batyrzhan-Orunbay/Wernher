import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
    title: 'Sign in · Wernher',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.page').then((m) => m.RegisterPage),
    title: 'Create account · Wernher',
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/feed/feed.page').then((m) => m.FeedPage),
        title: 'Feed · Wernher',
      },
      {
        path: 'explore',
        loadComponent: () =>
          import('./pages/feed/feed.page').then((m) => m.FeedPage),
        data: { initialTab: 'explore' },
        title: 'Explore · Wernher',
      },
      {
        path: 'branches',
        loadComponent: () =>
          import('./pages/branches/branches.page').then((m) => m.BranchesPage),
        title: 'Branches · Wernher',
      },
      {
        path: 'branches/new',
        loadComponent: () =>
          import('./pages/create-branch/create-branch.page').then(
            (m) => m.CreateBranchPage,
          ),
        title: 'New branch · Wernher',
      },
      {
        path: 'b/:slug',
        loadComponent: () =>
          import('./pages/branch-detail/branch-detail.page').then(
            (m) => m.BranchDetailPage,
          ),
      },
      {
        path: 'p/:id',
        loadComponent: () =>
          import('./pages/post-detail/post-detail.page').then(
            (m) => m.PostDetailPage,
          ),
      },
      {
        path: 'submit',
        loadComponent: () =>
          import('./pages/create-post/create-post.page').then(
            (m) => m.CreatePostPage,
          ),
        title: 'New post · Wernher',
      },
      {
        path: 'u/:username',
        loadComponent: () =>
          import('./pages/profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./pages/not-found/not-found.page').then((m) => m.NotFoundPage),
        title: 'Not found · Wernher',
      },
    ],
  },
];
