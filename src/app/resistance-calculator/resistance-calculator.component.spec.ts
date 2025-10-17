import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResistanceCalculatorComponent } from './resistance-calculator.component';

describe('ResistanceCalculatorComponent', () => {
  let component: ResistanceCalculatorComponent;
  let fixture: ComponentFixture<ResistanceCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResistanceCalculatorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResistanceCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
