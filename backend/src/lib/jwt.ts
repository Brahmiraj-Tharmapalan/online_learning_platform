import jwt, { SignOptions, JwtPayload as LibJwtPayload, Secret } from 'jsonwebtoken';
import { env } from '../config/env';

export type JwtPayload = {
  sub: string;
  role: 'STUDENT' | 'ADMIN';
};

export function signAccessToken(payload: JwtPayload, expiresIn: SignOptions['expiresIn'] = '15m') {
  const options = { expiresIn } as SignOptions;
  return jwt.sign(payload, env.jwt.accessSecret as Secret, options);
}

export function signRefreshToken(payload: JwtPayload, expiresIn: SignOptions['expiresIn'] = '7d') {
  const options = { expiresIn } as SignOptions;
  return jwt.sign(payload, env.jwt.refreshSecret as Secret, options);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.jwt.accessSecret as Secret) as JwtPayload & LibJwtPayload & {
    iat: number;
    exp: number;
  };
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.jwt.refreshSecret as Secret) as JwtPayload & LibJwtPayload & {
    iat: number;
    exp: number;
  };
}
