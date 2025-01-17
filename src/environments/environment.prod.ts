export const environment = {
  production: true,
  apiUrl: 'https://tradingenergiarz.com/backend/api',
  auth: {
    authority:
      'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_G5oe7d8xo',
    redirectUrl: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
    clientId: '1upl0h2c9vjrpnk7sstn0hvc42',
    scope: 'default/token email openid phone profile trading/read-write', // 'openid profile ' + your scopes
    responseType: 'code',
    silentRenew: true,
    silentRenewUrl: window.location.origin + '/silent-renew.html',
    renewTimeBeforeTokenExpiresInSeconds: 10,
    secureRoutes: ['https://tradingenergiarz.com/backend'],
  },
};
