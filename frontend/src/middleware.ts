import { NextRequest, NextResponse } from 'next/server';

const rolePaths: Record<string, string> = {
  '/maintenance-manager': 'MM',
  '/maintenance-technician': 'MT',
  '/production-manager': 'PM',
};

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  const requiredRole = Object.entries(rolePaths).find(([route]) =>
    path.startsWith(route)
  )?.[1];

  if (!requiredRole) {
    return NextResponse.next();
  }

  const res = await fetch('http://localhost:3001/auth/check', {
    headers: {
      Cookie: req.headers.get('cookie') || '',
    },
  });

  if (res.status === 401) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  const data = await res.json();

  if (data.role !== requiredRole) {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/maintenance-manager/:path*', '/maintenance-technician/:path*', '/production-manager/:path*'],
};
