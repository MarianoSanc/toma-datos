import { Injectable } from '@angular/core';
import { first } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { HttpClient } from '@angular/common/http';
import { GlobalConstants } from './global-constants';

@Injectable({
  providedIn: 'root',
})
export class BackendService {
  constructor(protected http: HttpClient) {}

  public post(info: any = {}, url: any = GlobalConstants.URLNuevo) {
    return this.http.post(`${url}post.php`, info);
  }

  public generate(info: any = {}, url: any = GlobalConstants.URLNuevo){
    return this.http.post(`${url}generate.php`, info);
  }
}
