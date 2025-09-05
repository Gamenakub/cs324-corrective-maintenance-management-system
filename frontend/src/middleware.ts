import { NextRequest, NextResponse } from 'next/server';

const roleConfigs: Record<string, { role: string; root: string; default: string }> = {
  'maintenance-manager': {
    role: 'MM',
    root: '/role-page/maintenance-manager',
    default: '/role-page/maintenance-manager/request-dashboard',
  },
  'maintenance-technician': {
    role: 'MT',
    root: '/role-page/maintenance-technician',
    default: '/role-page/maintenance-technician/task-dashboard',
  },
  'production-manager': {
    role: 'PM',
    root: '/role-page/production-manager',
    default: '/role-page/production-manager/request-dashboard',
  },
  'storage': {
    role: 'ST',
    root: '/role-page/storage',
    default: '/role-page/storage/part-dashboard',
  },
};

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // หา role จาก path
  const matched = Object.values(roleConfigs).find((cfg) =>
    path.startsWith(cfg.root)
  );
  if (!matched) return NextResponse.next();

  const res = await fetch('http://localhost:3001/auth/check', {
    headers: {
      Cookie: req.headers.get('cookie') || '',
    },
  });

  if (res.status === 401) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  const data = await res.json();

  if (data.role !== matched.role) {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }

  if (path === matched.root && matched.root !== matched.default) {
    return NextResponse.redirect(new URL(matched.default, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/role-page/maintenance-manager/:path*',
    '/role-page/maintenance-technician/:path*',
    '/role-page/production-manager/:path*',
    '/role-page/storage/:path*',
  ],
};
