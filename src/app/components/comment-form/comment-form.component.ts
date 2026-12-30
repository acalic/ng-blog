import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { BlogService } from '@app/services/blog.service';

@Component({
  standalone: false,
  selector: 'app-comment-form',
  templateUrl: './comment-form.component.html',
  styleUrls: ['./comment-form.component.scss']
})
export class CommentFormComponent implements OnInit {

  @Input() postId: number;
  @Input() parentId?: number = null;
  @Input() reply?: boolean;
  @Input() edit?: boolean;
  @Input() editCommentId?: number;

  @Input() commentAuthorVal?: string;
  @Input() commentBodyVal?: string;

  @Output() commentsUpdated: EventEmitter<any> = new EventEmitter();

  commentForm: FormGroup;
  submitError = false;

  constructor(
    private _blogService: BlogService,
    private _fb: FormBuilder
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.commentForm.get("commentAuthor").setValue(this.commentAuthorVal);
    this.commentForm.get("commentBody").setValue(this.commentBodyVal);
  }

  createForm() {
    this.commentForm = this._fb.group({
      commentAuthor: ['', Validators.required ],
      commentBody: ['', Validators.required]
    });
  }

  isFieldValid(field: string) {
    return !this.commentForm.get(field).valid && this.commentForm.get(field).touched;
  }
  
  displayFieldWarn(field: string) {
    return {
      'has-error': this.isFieldValid(field),
      'has-feedback': this.isFieldValid(field)
    };
  }

  submitComment(data) {
    if (this.commentForm.invalid) return;
    this.submitError = false;
    const comment = {
      postId: Number(this.postId),
      parent_id: this.parentId,
      user: data.commentAuthor,
      content: data.commentBody,
      date: new Date().toISOString().slice(0, 10)
    };
    const request = this.edit
      ? this._blogService.updateComment(this.editCommentId, comment)
      : this._blogService.submitComment(this.postId, comment);
    request.subscribe({
      next: () => {
        this.commentForm.reset();
        this.commentsUpdated.emit(null);
      },
      error: () => { this.submitError = true; }
    });
  }
}
