export const env = {
  nodeEnv: process.env.NODE_ENV,
  port: Number(process.env.PORT),
  frontendOrigin: process.env.FRONTEND_ORIGIN,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET
  },
  cookies: {
    domain: process.env.COOKIE_DOMAIN,
    secure: (process.env.NODE_ENV || 'development') === 'production',
    sameSite: 'lax' as const
  }
};
