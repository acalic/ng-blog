import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Post } from '../models/post';
import { Comment } from '../models/comment';

const STORAGE_KEY = 'ng-blog-demo-comments-v1';

const POSTS: Post[] = [
  {
    id: 1, title: 'Welcome to the blog', author: 'Demo author', publish_date: '2020-07-15',
    slug: 'welcome-to-the-blog', description: 'A quick tour of this small Angular blog and its comments.',
    content: '<p>This is a sample article for the original Angular blog portfolio project.</p><p>Browse the articles, open a detail page, reply to a comment, or edit your own demonstration comment. No account or remote server is needed.</p>'
  },
  {
    id: 2, title: 'Building a better reading experience', author: 'Demo author', publish_date: '2020-07-12',
    slug: 'better-reading-experience', description: 'A few ideas for clear, simple layouts and readable articles.',
    content: '<p>Separation of concerns makes a small blog easier to maintain. A list gives readers an overview, while an article page focuses on content.</p><p>Accessible controls, consistent spacing and responsive cards make the experience more comfortable on both desktop and mobile.</p>'
  },
  {
    id: 3, title: 'Working with nested comments', author: 'Demo author', publish_date: '2020-07-10',
    slug: 'nested-comments', description: 'How threaded replies make discussions easier to follow.',
    content: '<p>Comments can be represented as a flat list, with each reply referring to its parent comment. The frontend assembles that list into a tree for display.</p><p>Try adding a comment or replying to one below. This demo stores changes only in the current browser.</p>'
  }
];
const COMMENTS: Comment[] = [
  { id: 1, postId: 1, parent_id: null, user: 'Demo reader', date: '2020-07-16', content: 'Nice work! The article layout is easy to read.' },
  { id: 2, postId: 1, parent_id: 1, user: 'Demo author', date: '2020-07-16', content: 'Thank you! Try the reply button to explore nested comments.' },
  { id: 3, postId: 3, parent_id: null, user: 'Demo reader', date: '2020-07-11', content: 'The nested comment examples are really useful.' }
];

type CommentInput = Omit<Comment, 'id'>;

@Injectable({ providedIn: 'root' })
export class BlogService {
  private comments = this.loadComments();

  getAllPosts(): Observable<Post[]> {
    return of(POSTS.map(post => ({ ...post })));
  }

  getPostById(id: number): Observable<Post | null> {
    const post = POSTS.find(item => item.id === Number(id));
    return of(post ? { ...post } : null);
  }

  getCommentsByPostId(id: number): Observable<Comment[]> {
    return of(this.comments.filter(comment => comment.postId === Number(id)).map(comment => ({ ...comment })));
  }

  submitComment(id: number, data: CommentInput): Observable<Comment> {
    const postId = Number(id);
    if (!POSTS.some(post => post.id === postId) || !data.user?.trim() || !data.content?.trim()) {
      return throwError(() => new Error('Invalid comment'));
    }
    const parentId = data.parent_id == null ? null : Number(data.parent_id);
    if (parentId !== null && !this.comments.some(comment => comment.id === parentId && comment.postId === postId)) {
      return throwError(() => new Error('Reply parent not found'));
    }
    const comment: Comment = {
      id: Math.max(0, ...this.comments.map(item => item.id)) + 1,
      postId, parent_id: parentId,
      user: data.user.trim(), content: data.content.trim(), date: new Date().toISOString().slice(0, 10)
    };
    this.comments = [...this.comments, comment];
    this.saveComments();
    return of({ ...comment });
  }

  updateComment(id: number, data: CommentInput): Observable<Comment> {
    const previous = this.comments.find(comment => comment.id === Number(id));
    if (!previous || !data.user?.trim() || !data.content?.trim()) {
      return throwError(() => new Error('Invalid comment'));
    }
    const updated = { ...previous, user: data.user.trim(), content: data.content.trim() };
    this.comments = this.comments.map(comment => comment.id === updated.id ? updated : comment);
    this.saveComments();
    return of({ ...updated });
  }

  private loadComments(): Comment[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const stored: unknown = raw ? JSON.parse(raw) : null;
      if (Array.isArray(stored) && stored.every(item =>
        item && Number.isInteger(item.id) && Number.isInteger(item.postId) &&
        (item.parent_id === null || Number.isInteger(item.parent_id)) &&
        typeof item.user === 'string' && typeof item.content === 'string' && typeof item.date === 'string'
      )) return stored;
    } catch { /* Storage is optional; demo still works in memory. */ }
    return COMMENTS.map(comment => ({ ...comment }));
  }

  private saveComments(): void {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.comments)); } catch { /* Keep in-memory changes. */ }
  }
}
