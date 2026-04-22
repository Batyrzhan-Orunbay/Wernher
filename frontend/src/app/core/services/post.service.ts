import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  CreatePostRequest,
  Paginated,
  Post,
  UpdatePostRequest,
  VoteResponse,
  VoteValue,
} from '../models';

export interface ListPostsParams {
  branch?: string;
  author?: string;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/posts`;

  list(params: ListPostsParams = {}): Observable<Paginated<Post>> {
    return this.http.get<Paginated<Post>>(`${this.base}/`, {
      params: toParams(params),
    });
  }

  get(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.base}/${id}/`);
  }

  create(payload: CreatePostRequest): Observable<Post> {
    return this.http.post<Post>(`${this.base}/`, payload);
  }

  update(id: number, payload: UpdatePostRequest): Observable<Post> {
    return this.http.patch<Post>(`${this.base}/${id}/`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}/`);
  }

  vote(id: number, value: VoteValue): Observable<VoteResponse> {
    return this.http.post<VoteResponse>(`${this.base}/${id}/vote/`, { value });
  }

  view(id: number): Observable<{ views_count: number; counted: boolean }> {
    return this.http.post<{ views_count: number; counted: boolean }>(
      `${this.base}/${id}/view/`,
      {},
    );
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
