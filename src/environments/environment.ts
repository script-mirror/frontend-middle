export const environment = {
  production: true,
  apiUrl: 'https://tradingenergiarz.com/backend/api',
  apiWebhookSintegre: 'https://tradingenergiarz.com/new-webhook/api',
  auth: {
    authority:
      'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_rUKQfGd2H',
    redirectUrl: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
    clientId: '70a4grflb4p8rhmiuhpnvk64s4',
    scope: 'email openid phone',
    responseType: 'code',
    silentRenew: true,
    silentRenewUrl: window.location.origin + '/silent-renew.html',
    renewTimeBeforeTokenExpiresInSeconds: 300, // 5 minutes before expiry
    useRefreshToken: true,
    ignoreNonceAfterRefresh: true,
    secureRoutes: ['https://tradingenergiarz.com'],
    autoUserInfo: false,
    logLevel: 0, // Set to 0 to disable debug logs
  },
};