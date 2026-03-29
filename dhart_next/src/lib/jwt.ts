import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || '');

export interface AccessTokenPayload extends JWTPayload {
  sub: string; // wp_user_id as string
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  aud: string; // 'access'
}

export interface RefreshTokenPayload extends JWTPayload {
  sub: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  aud: string; // 'refresh'
}

export async function signAccessToken(payload: {
  userId: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}): Promise<string> {
  const ttl = parseInt(process.env.JWT_ACCESS_TTL || '900', 10);
  return new SignJWT({
    username: payload.username,
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    roles: payload.roles,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(payload.userId))
    .setAudience('access')
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(JWT_SECRET);
}

export async function signRefreshToken(payload: {
  userId: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}): Promise<string> {
  const ttl = parseInt(process.env.JWT_REFRESH_TTL || '604800', 10);
  return new SignJWT({
    username: payload.username,
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    roles: payload.roles,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(payload.userId))
    .setAudience('refresh')
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(JWT_SECRET);
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, JWT_SECRET, {
    audience: 'access',
  });
  return payload as AccessTokenPayload;
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
  const { payload } = await jwtVerify(token, JWT_SECRET, {
    audience: 'refresh',
  });
  return payload as RefreshTokenPayload;
}
