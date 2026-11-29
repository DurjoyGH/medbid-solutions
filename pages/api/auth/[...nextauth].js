import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth/authOptions';
import { clientIp } from '@/lib/security/clientIp';

const handler = NextAuth(authOptions);

export default function auth(req, res) {
  // Sign-in only receives headers. Always overwritten, so a visitor cannot set it.
  req.headers['x-client-ip'] = clientIp(req) || '';
  return handler(req, res);
}
