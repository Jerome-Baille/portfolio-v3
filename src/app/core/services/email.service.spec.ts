import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { provideTesting } from '../../../testing';
import { EmailService } from './email.service';

describe('EmailService', () => {
  it('should post the form and accept a text response', () => {
    TestBed.configureTestingModule({ providers: provideTesting() });
    const http = TestBed.inject(HttpTestingController);
    const data = { name: 'Jane', email: 'jane@example.com', subject: 'Hello', message: 'A message' };
    let response = '';

    TestBed.inject(EmailService).sendEmail(data).subscribe(text => (response = text));

    const request = http.expectOne(environment.emailURL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);
    request.flush('Email sent');
    expect(response).toBe('Email sent');
  });
});
