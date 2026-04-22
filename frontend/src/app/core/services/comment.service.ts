import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Comment,
  CreateCommentRequest,
  UpdateCommentRequest,
  VoteResponse,
  VoteValue,
} from '../models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listForPost(postId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.api}/posts/${postId}/comments/`);
  }

  create(postId: number, payload: CreateCommentRequest): Observable<Comment> {
    return this.http.post<Comment>(
      `${this.api}/posts/${postId}/comments/`,
      payload,
    );
  }

  update(id: number, payload: UpdateCommentRequest): Observable<Comment> {
    return this.http.patch<Comment>(`${this.api}/comments/${id}/`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/comments/${id}/`);
  }

  vote(id: number, value: VoteValue): Observable<VoteResponse> {
    return this.http.post<VoteResponse>(`${this.api}/comments/${id}/vote/`, {
      value,
    });
  }
}
