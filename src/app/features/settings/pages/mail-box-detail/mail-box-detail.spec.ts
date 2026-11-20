import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MailBoxDetail } from './mail-box-detail';

describe('MailBoxDetail', () => {
  let component: MailBoxDetail;
  let fixture: ComponentFixture<MailBoxDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MailBoxDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(MailBoxDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
