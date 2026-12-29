import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideTesting } from '../../../testing';
import { CertificationService } from './certification.service';

describe('CertificationService', () => {
  it('should request the visible certifications', () => {
    TestBed.configureTestingModule({ providers: provideTesting() });
    const http = TestBed.inject(HttpTestingController);

    TestBed.inject(CertificationService).getCertifications().subscribe();

    const request = http.expectOne(req => req.url.endsWith('/certifications?limit=100&visible=true'));
    expect(request.request.method).toBe('GET');
    http.verify();
  });
});
