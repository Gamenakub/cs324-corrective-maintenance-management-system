import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const response = await fetch(`http://localhost:3001/auth/check`, {
    headers: {
      Cookie: req.headers.get('cookie') || '',
    },
  });

  if (response.status === 401) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/maintenance-manager/:path*','/maintenance-technician/:path*','/production-manager/:path*'],
};
