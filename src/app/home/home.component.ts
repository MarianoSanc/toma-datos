import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { BackendService } from 'src/app/backend.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { GlobalConstants } from 'src/app/global-constants';
import { max } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  constructor(
    private router: Router,
    protected backendService: BackendService,
    protected route: ActivatedRoute,
    private http: HttpClient,
    protected auth: AuthenticationService
  ) {}

  async ngOnInit() {
    await this.auth.authorized();
    setTimeout(async () => {
      if (!(await this.auth.authorized())) {
        alert('No estas autorizado');
        window.location.replace(
          'http://' + window.location.host + '/menu-sagep'
        );
      }
    }, 7000);
  }
}
