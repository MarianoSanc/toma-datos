import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pt03Component } from './pt03.component';

describe('Pt03Component', () => {
  let component: Pt03Component;
  let fixture: ComponentFixture<Pt03Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Pt03Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Pt03Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
