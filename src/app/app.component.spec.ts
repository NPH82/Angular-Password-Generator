import { TestBed } from '@angular/core/testing';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrowserModule],
      declarations: [AppComponent],
    }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const button = el.querySelector('button') as HTMLButtonElement;
    const lengthInput = el.querySelector('input.input') as HTMLInputElement;
    const checkboxes = Array.from(el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    return { fixture, el, button, lengthInput, checkboxes };
  }

  it('renders the generator with the button disabled', () => {
    const { el, button, checkboxes } = setup();
    expect(el.querySelector('h1')?.textContent).toContain('Password Generator');
    expect(checkboxes.length).toBe(3);
    expect(button.disabled).toBe(true);
  });

  it('enables the button once a length and a character set are chosen', () => {
    const { fixture, button, lengthInput, checkboxes } = setup();
    lengthInput.value = '12';
    lengthInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(button.disabled).toBe(true);

    checkboxes[0].click();
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
  });

  it('ignores a length that is not a number', () => {
    const { fixture, lengthInput } = setup();
    lengthInput.value = 'abc';
    lengthInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.length).toBe(0);
  });

  it('generates a password of the chosen length from the chosen characters', () => {
    const { fixture, el, button, lengthInput, checkboxes } = setup();
    lengthInput.value = '20';
    lengthInput.dispatchEvent(new Event('input'));
    checkboxes[1].click(); // numbers only
    fixture.detectChanges();
    button.click();
    fixture.detectChanges();

    const password = fixture.componentInstance.password;
    expect(password).toMatch(/^[0-9]{20}$/);
    const shown = el.querySelectorAll<HTMLInputElement>('input.input')[1];
    expect(shown.value).toBe(password);
  });

  it('mixes letters, numbers and symbols when all are selected', () => {
    const { fixture, button, lengthInput, checkboxes } = setup();
    lengthInput.value = '200';
    lengthInput.dispatchEvent(new Event('input'));
    checkboxes.forEach(cb => cb.click());
    fixture.detectChanges();
    button.click();

    const password = fixture.componentInstance.password;
    expect(password).toHaveLength(200);
    expect(password).toMatch(/^[a-z0-9!@#$%^&*()]+$/);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[0-9]/);
    expect(password).toMatch(/[!@#$%^&*()]/);
  });
});
