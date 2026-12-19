import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AdminserviceService } from '../adminservice.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  constructor(private s: AdminserviceService, private router: Router) {
    this.s.logout();
  }
  
  
  
  ngOnInit(): void {
  }
  useForm=new FormGroup({
    'adress':new FormControl(null,Validators.required),
    'mdps':new FormControl(null,Validators.required)
  })

  get email(){
    return this.useForm.get('adress');
  }
  a: string = '';
  b: string = '';
  errorMessage = '';

  admin() {
    this.errorMessage = '';
    this.s.login(this.a, this.b).subscribe({
      next: () => this.router.navigateByUrl('/read'),
      error: (err) => {
        this.errorMessage = err.status === 401
          ? 'Adresse ou mot de passe incorrect'
          : 'Connexion impossible, veuillez réessayer.';
        alert(this.errorMessage);
      }
    });
  }
}
