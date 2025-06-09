export const environment = {
  production: true,
  apiUrl: 'https://tradingenergiarz.com/backend/api',
  apiWebhookSintegre: 'https://tradingenergiarz.com/new-webhook/api',
  auth: {
    authority:
      'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_3EttGXcjo',
    redirectUrl: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
    clientId: '3denpv25d03iaets6fq904mi11',
    scope: 'default/token email openid phone profile', // 'openid profile ' + your scopes
    responseType: 'code',
    silentRenew: true,
    silentRenewUrl: window.location.origin + '/silent-renew.html',
    renewTimeBeforeTokenExpiresInSeconds: 10,
    secureRoutes: ['https://tradingenergiarz.com'],
  },
};
