import { Component, ElementRef, signal, inject, DestroyRef, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EmailService } from '../../../core/services/email.service';
import { TranslatePipe } from '@ngx-translate/core';

type ContactField = 'name' | 'email' | 'subject' | 'message';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './contact.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './contact.component.css'
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  private emailService = inject(EmailService);
  private destroyRef = inject(DestroyRef);
  private element: HTMLElement = inject(ElementRef).nativeElement;

  contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  isSubmitted = signal(false);
  submitSuccess = signal(false);
  isLoading = signal(false);
  /** Translation key of the sending error */
  errorMessage = signal<string | null>(null);

  onSubmit(): void {
    this.isSubmitted.set(true);
    this.closeSuccessMessage();
    this.closeErrorMessage();

    if (this.contactForm.invalid) {
      const [field] = Object.entries(this.contactForm.controls).find(([, control]) => control.invalid) ?? [];
      this.element.querySelector<HTMLElement>('#' + field)?.focus();
      return;
    }

    this.isLoading.set(true);

    this.emailService.sendEmail(this.contactForm.getRawValue())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.submitSuccess.set(true);
          this.contactForm.reset();
          this.isSubmitted.set(false);
          this.autoClear(() => this.submitSuccess.set(false));
        },
        error: (error) => {
          console.error('Error sending email:', error);
          this.errorMessage.set('CONTACT.ERRORS.SEND_FAILED');
          this.autoClear(() => this.errorMessage.set(null));
        }
      });
  }

  closeSuccessMessage(): void {
    this.submitSuccess.set(false);
  }

  closeErrorMessage(): void {
    this.errorMessage.set(null);
  }

  /** Translation key (and parameters) of the error to display under a field, once the form was submitted */
  getError(field: ContactField): { key: string; params?: { length: number } } | null {
    const errors = this.contactForm.controls[field].errors;
    if (!this.isSubmitted() || !errors) return null;

    if (errors['required']) return { key: 'CONTACT.ERRORS.REQUIRED' };
    if (errors['minlength']) return { key: 'CONTACT.ERRORS.MIN_LENGTH', params: { length: errors['minlength'].requiredLength } };
    return { key: 'CONTACT.ERRORS.EMAIL' };
  }

  private autoClear(callback: () => void): void {
    timer(5000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(callback);
  }
}
