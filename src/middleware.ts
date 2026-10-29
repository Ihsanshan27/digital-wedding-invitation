import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;
    const role = token?.role as string | undefined;

    // Admin route: only 'admin' role allowed
    if (pathname.startsWith('/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL('/login?error=unauthorized', req.url));
    }

    // Client portal route: 'admin' and 'client' both allowed
    if (pathname.startsWith('/client-portal') && role !== 'admin' && role !== 'client') {
      return NextResponse.redirect(new URL('/login?error=unauthorized', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ token }) {
        // Allow the middleware function to run; it handles redirects
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: ['/admin/:path*', '/client-portal/:path*'],
};
