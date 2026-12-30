import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { BlogService } from './blog.service';

describe('BlogService static demo', () => {
  const storageKey = 'ng-blog-demo-comments-v1';
  let service: BlogService;
  let previous: string | null;

  beforeEach(() => {
    previous = localStorage.getItem(storageKey);
    localStorage.removeItem(storageKey);
    TestBed.configureTestingModule({ providers: [BlogService] });
    service = TestBed.inject(BlogService);
  });

  afterEach(() => {
    if (previous === null) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, previous);
  });

  it('loads bundled articles and individual posts without HTTP', async () => {
    const posts = await firstValueFrom(service.getAllPosts());
    expect(posts.length).toBeGreaterThan(0);
    expect(await firstValueFrom(service.getPostById(posts[0].id))).toEqual(posts[0]);
    expect(await firstValueFrom(service.getPostById(999))).toBeNull();
  });

  it('stores comments and nested replies and supports editing', async () => {
    const comment = await firstValueFrom(service.submitComment(1, {
      postId: 1, parent_id: null, user: 'Test visitor', date: '', content: 'Hello'
    }));
    const reply = await firstValueFrom(service.submitComment(1, {
      postId: 1, parent_id: comment.id, user: 'Test visitor', date: '', content: 'Reply'
    }));
    expect(reply.parent_id).toBe(comment.id);
    await firstValueFrom(service.updateComment(comment.id, {
      postId: 1, parent_id: null, user: 'Test visitor', date: '', content: 'Edited'
    }));
    const afterReload = new BlogService();
    const comments = await firstValueFrom(afterReload.getCommentsByPostId(1));
    expect(comments.find(item => item.id === comment.id)?.content).toBe('Edited');
    expect(comments.find(item => item.id === reply.id)?.parent_id).toBe(comment.id);
    expect(await firstValueFrom(afterReload.getCommentsByPostId(2))).toEqual([]);
  });

  it('rejects invalid post ids and cross-post replies', async () => {
    const data = { postId: 1, parent_id: null, user: 'Test visitor', date: '', content: 'Hello' };
    await expectAsync(firstValueFrom(service.submitComment(999, data))).toBeRejected();
    await expectAsync(firstValueFrom(service.submitComment(2, { ...data, parent_id: 1 }))).toBeRejected();
  });
});
