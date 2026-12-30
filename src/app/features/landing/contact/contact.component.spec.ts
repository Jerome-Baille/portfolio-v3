import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { EmailService } from '../../../core/services/email.service';
import { provideTesting } from '../../../../testing';
import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let element: HTMLElement;
  const emailService = { sendEmail: vi.fn<EmailService['sendEmail']>() };
  const validForm = { name: 'Jane', email: 'jane@example.com', subject: 'Hello', message: 'A long enough message' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [...provideTesting(), { provide: EmailService, useValue: emailService }]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    emailService.sendEmail.mockReset();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display errors before the form is submitted', () => {
    expect(component.getError('name')).toBeNull();
    expect(element.querySelector('.form-error')).toBeNull();
  });

  it('should display the errors and not send an invalid form', () => {
    component.contactForm.setValue({ name: 'J', email: 'jane', subject: '', message: 'short' });
    component.onSubmit();
    fixture.detectChanges();

    expect(component.getError('name')).toEqual({ key: 'CONTACT.ERRORS.MIN_LENGTH', params: { length: 2 } });
    expect(component.getError('email')).toEqual({ key: 'CONTACT.ERRORS.EMAIL' });
    expect(component.getError('subject')).toEqual({ key: 'CONTACT.ERRORS.REQUIRED' });
    expect(component.getError('message')).toEqual({ key: 'CONTACT.ERRORS.MIN_LENGTH', params: { length: 10 } });
    expect(element.querySelectorAll('.form-error').length).toBe(4);
    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });

  it('should lead to the first field to correct and link it to its error', () => {
    document.body.appendChild(element);
    component.contactForm.setValue({ ...validForm, email: 'jane' });
    component.onSubmit();
    fixture.detectChanges();

    const email = element.querySelector('#email');
    expect(document.activeElement).toBe(email);
    expect(email?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector(`#${email?.getAttribute('aria-describedby')}`)?.textContent).toBe('CONTACT.ERRORS.EMAIL');
    expect(element.querySelector('#name')?.getAttribute('aria-invalid')).toBe('false');
  });

  it('should send the form then reset it', () => {
    emailService.sendEmail.mockReturnValue(of('OK'));
    component.contactForm.setValue(validForm);
    component.onSubmit();

    expect(emailService.sendEmail).toHaveBeenCalledExactlyOnceWith(validForm);
    expect(component.submitSuccess()).toBe(true);
    expect(component.isLoading()).toBe(false);
    expect(component.contactForm.getRawValue().name).toBe('');
  });

  it('should keep the message when sending fails', () => {
    vi.spyOn(console, 'error').mockReturnValue();
    emailService.sendEmail.mockReturnValue(throwError(() => new Error('failed')));
    component.contactForm.setValue(validForm);
    component.onSubmit();

    expect(component.errorMessage()).toBe('CONTACT.ERRORS.SEND_FAILED');
    expect(component.isLoading()).toBe(false);
    expect(component.contactForm.getRawValue()).toEqual(validForm);
  });
});
