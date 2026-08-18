import { Injectable } from '@angular/core';
import { BackendService } from './backend.service';
import { ActivatedRoute, Router } from '@angular/router';
import { GlobalConstants } from './global-constants';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  UserId: any = '';
  IsAuthorized: boolean = false;

  constructor(
    private router: Router,
    protected backendService: BackendService,
    protected route: ActivatedRoute
  ) {}

  async authorized(): Promise<boolean> {
    if (this.IsAuthorized) return true;
    await this.getuser();
    this.isAuthorized();
    return this.IsAuthorized;
  }

  async getuser() {
    if (this.UserId == '') {
      await this.route.queryParams.subscribe((params: any) => {
        if (params['id'] != undefined) {
          //checamos si el usuario se mando desde el url
          this.UserId = params['id'];
        } else {
          //checamos si el usuario esta en el local storage
          this.UserId = localStorage.getItem('espo-user-lastUserId');
        }
      });
    }
  }

  isAuthorized() {
    //checamos si es admin
    let admin = {
      bd: 'hvtest2',
      action: 'count',
      table: 'user',
      opts: {
        where: {
          id: this.UserId,
          is_admin: 1,
          is_active: 1,
        },
      },
    };
    this.backendService
      .post(admin, GlobalConstants.URLNuevo)
      .subscribe((result: any) => {
        if (result.result[0].count > 0) {
          this.IsAuthorized = true;
        } else {
          //checamos si es parte del area tecnica
          let technical = {
            bd: 'hvtest2',
            action: 'count',
            table: 'user',
            opts: {
              relationship: {
                team_user: ['team_user.user_id', 'user.id'],
              },
              whereRelationship: {
                'team_user.team_id': '5f342030dc6fb1fcb',
                'user.id': this.UserId,
                'user.is_active': 1,
              },
            },
          };
          this.backendService
            .post(technical, GlobalConstants.URLNuevo)
            .subscribe((result: any) => {
              if (result.result[0].count > 0) this.IsAuthorized = true;
            });
        }
      });
  }
}
