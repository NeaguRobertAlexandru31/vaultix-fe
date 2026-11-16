import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MailBoxCard } from './mail-box-card';

describe('MailBoxCard', () => {
  let component: MailBoxCard;
  let fixture: ComponentFixture<MailBoxCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MailBoxCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MailBoxCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
