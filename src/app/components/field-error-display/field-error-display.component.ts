import { Component, Input } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-field-error-display',
  templateUrl: './field-error-display.component.html'
})
export class FieldErrorDisplayComponent {
  @Input() errorMsg: string;
  @Input() displayError: boolean;
}