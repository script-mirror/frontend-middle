import axios, { Axios, AxiosResponse } from "axios";

export class MiddleService {
  readonly apiUrl = `https://tradingenergiarz.com/middle/API`;
  readonly cookieSession = `eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw`;

  constructor(private readonly http: Axios) {}

  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  protected get(
    url: string,
    params: any,
    options?: any
  ): Promise<AxiosResponse<any, any>> {
    return this.http.get(`${this.apiUrl}/${url}`, {
      ...options,
      headers: {
        cookie: `session=${this.cookieSession ?? ""}`,
      },
      params,
    });
  }

  protected post(url: string, body: object): Promise<AxiosResponse<any, any>> {
    return this.http.post(`${this.apiUrl}/${url}`, body, {
      headers: {
        cookie: `session=${this.cookieSession ?? ""}`,
      },
    });
  }
}
