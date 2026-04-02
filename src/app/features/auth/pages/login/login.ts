import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  constructor(private fb: FormBuilder, private _authService: Auth, private router: Router) { }
  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    })
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this._authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        console.log('Login success', res);

        localStorage.setItem('token', res.access_token);

        this.router.navigate(['/dashboard']); // create later
      },
      error: (err: any) => {
        console.error('Login failed', err);
      }
    });
  }
}
