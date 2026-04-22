import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Branch,
  CreateBranchRequest,
  Paginated,
  Post,
  UpdateBranchRequest,
} from '../models';

export interface ListBranchesParams {
  official?: boolean;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface ListBranchPostsParams {
  ordering?: string;
  page?: number;
  page_size?: number;
}

@Injectable({ providedIn: 'root' })
export class BranchService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/branches`;

  list(params: ListBranchesParams = {}): Observable<Paginated<Branch>> {
    return this.http.get<Paginated<Branch>>(`${this.base}/`, {
      params: toParams(params),
    });
  }

  get(slug: string): Observable<Branch> {
    return this.http.get<Branch>(`${this.base}/${slug}/`);
  }

  create(payload: CreateBranchRequest): Observable<Branch> {
    return this.http.post<Branch>(`${this.base}/`, payload);
  }

  update(slug: string, payload: UpdateBranchRequest): Observable<Branch> {
    return this.http.patch<Branch>(`${this.base}/${slug}/`, payload);
  }

  remove(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${slug}/`);
  }

  subscribe(slug: string): Observable<void> {
    return this.http.post<void>(`${this.base}/${slug}/subscribe/`, {});
  }

  unsubscribe(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${slug}/subscribe/`);
  }

  listPosts(
    slug: string,
    params: ListBranchPostsParams = {},
  ): Observable<Paginated<Post>> {
    return this.http.get<Paginated<Post>>(`${this.base}/${slug}/posts/`, {
      params: toParams(params),
    });
  }
}

function toParams(obj: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}
