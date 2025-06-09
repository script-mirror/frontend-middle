export const environment = {
  production: true,
  apiUrl: 'https://tradingenergiarz.com/backend/api',
  apiWebhookSintegre: 'https://tradingenergiarz.com/new-webhook/api',
  auth: {
    authority:
      'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_3EttGXcjo/.well-known/jwks.json',
    redirectUrl: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
    clientId: '3denpv25d03iaets6fq904mi11',
    scope: 'email openid phone', // 'openid profile ' + your scopes
    responseType: 'code',
    silentRenew: true,
    silentRenewUrl: window.location.origin + '/silent-renew.html',
    renewTimeBeforeTokenExpiresInSeconds: 10,
    secureRoutes: ['https://tradingenergiarz.com'],
  },
};
