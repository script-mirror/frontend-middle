import { PassedInitialConfig } from 'angular-auth-oidc-client';

export const authConfig: PassedInitialConfig = {
  config: {
            authority: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_G5oe7d8xo',
            redirectUrl: window.location.origin,
            postLogoutRedirectUri: window.location.origin,
            clientId: '1upl0h2c9vjrpnk7sstn0hvc42',
            scope: 'default/token email openid phone profile trading/read-write', // 'openid profile ' + your scopes
            responseType: 'code',
            silentRenew: true,
            silentRenewUrl: window.location.origin + '/silent-renew.html',
            renewTimeBeforeTokenExpiresInSeconds: 10,
            secureRoutes: ['https://my-secure-url.com/', 'https://my-second-secure-url.com/'],

  }
}
