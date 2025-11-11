import { Request, Response } from 'express';
import { env } from '../config/env';
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  getUserFromAccessToken
} from '../services/auth.service';

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const common = {
    httpOnly: true,
    sameSite: env.cookies.sameSite,
    secure: env.cookies.secure,
    domain: env.cookies.domain
  } as const;

  res.cookie('accessToken', accessToken, { ...common, maxAge: 15 * 60 * 1000, path: '/' });
  res.cookie('refreshToken', refreshToken, { ...common, maxAge: 7 * 24 * 60 * 60 * 1000, path: '/' });
}

export async function register(req: Request, res: Response) {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.body as {
      name: string;
      email: string;
      password: string;
    });
    setAuthCookies(res, accessToken, refreshToken);
    return res.status(201).json(user);
  } catch (e: any) {
    const status = e?.status || 500;
    return res.status(status).json({ error: e?.message || 'Internal Server Error' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body as {
      email: string;
      password: string;
    });
    setAuthCookies(res, accessToken, refreshToken);
    return res.json(user);
  } catch (e: any) {
    const status = e?.status || 500;
    return res.status(status).json({ error: e?.message || 'Internal Server Error' });
  }
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken as string | undefined;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { accessToken } = await refreshAccessToken(token);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      sameSite: env.cookies.sameSite,
      secure: env.cookies.secure,
      domain: env.cookies.domain,
      maxAge: 15 * 60 * 1000,
      path: '/'
    });
    return res.json({ ok: true });
  } catch (e: any) {
    const status = e?.status || 401;
    return res.status(status).json({ error: e?.message || 'Unauthorized' });
  }
}

export async function me(req: Request, res: Response) {
  const accessToken = req.cookies?.accessToken as string | undefined;
  if (!accessToken) return res.status(200).json({ user: null });
  try {
    const user = await getUserFromAccessToken(accessToken);
    return res.json({ user });
  } catch {
    return res.json({ user: null });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });
  return res.json({ ok: true });
}
