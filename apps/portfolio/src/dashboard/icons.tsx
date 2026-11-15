import type { SVGProps } from 'react'

export type DashboardIconName = 'overview' | 'work' | 'about' | 'users' | 'subscribers' | 'testimonials' | 'account' | 'logout' | 'arrow'

// Original glyphs on a shared square grid, with straight segments and square joins.
const glyphs: Record<DashboardIconName, { outline: string; solid: string }> = {
  overview: {
    outline: 'M5.5 5.5h5v5h-5zM14.5 5.5h5v5h-5zM5.5 14.5h5v5h-5zM14.5 14.5h5v5h-5z',
    solid: 'M5 5h6v6H5zM14 5h6v6h-6zM5 14h6v6H5zM14 14h6v6h-6z',
  },
  work: {
    outline: 'M8.5 8.5v-3h7v3M4.5 8.5h15v11h-15zM4.5 12.5h6v3h3v-3h6',
    solid: 'M8 5h8v3h4v12H4V8h4V5Zm2 2v1h4V7h-4ZM6 11v2h5v2h2v-2h5v-2H6Z',
  },
  about: {
    outline: 'M6.5 4.5h8l5 5v10h-13zM14.5 4.5v5h5M9.5 13.5h7M9.5 16.5h5',
    solid: 'M6 4h9l5 5v11H6V4Zm9 2v4h4l-4-4ZM9 12v2h8v-2H9Zm0 4v2h6v-2H9Z',
  },
  users: {
    outline: 'M5.5 5.5h5v5h-5zM14.5 6.5h4v4h-4zM4.5 13.5h8v6h-8zM15.5 13.5h4v6h-4',
    solid: 'M5 5h6v6H5zM14 6h5v5h-5zM4 13h9v7H4zM15 13h5v7h-5z',
  },
  subscribers: {
    outline: 'M4.5 6.5h15v13h-15zM4.5 7.5l7.5 6 7.5-6M4.5 19.5l5.5-6M19.5 19.5l-5.5-6',
    solid: 'M4 6h16v14H4V6Zm2 2 6 5 6-5H6Z',
  },
  testimonials: {
    outline: 'M4.5 5.5h15v11h-8l-4 3v-3h-3zM8 9h3v4H8zM14 9h3v4h-3z',
    solid: 'M4 5h16v12h-8l-5 3v-3H4V5ZM8 9v4h3V9H8Zm6 0v4h3V9h-3Z',
  },
  account: {
    outline: 'M8.5 4.5h7v7h-7zM9.5 14.5h5v2h5v3h-15v-3h5z',
    solid: 'M8 4h8v8H8zM9 14h6v2h5v4H4v-4h5z',
  },
  logout: {
    outline: 'M12.5 5.5h-7v14h7M10 12.5h10M16 8.5l4 4-4 4',
    solid: 'M5 5h8v2H7v11h6v2H5V5Zm11 3 5 4.5-5 4.5v-3.5h-6v-2h6V8Z',
  },
  arrow: {
    outline: 'M5.5 12h13M14 7l5 5-5 5',
    solid: 'M5 11h10V7l6 5-6 5v-4H5z',
  },
}

type DashboardIconProps = Omit<SVGProps<SVGSVGElement>, 'name' | 'width' | 'height'> & {
  name: DashboardIconName
  active?: boolean
  size?: number
}

export function DashboardIcon({ name, active = false, size = 24, className = '', ...props }: DashboardIconProps) {
  return <svg {...props} width={size} height={size} viewBox="0 0 24 24" fill="none" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false" data-dashboard-icon={name} data-icon-variant={active ? 'solid' : 'outline'}>
    <path d={active ? glyphs[name].solid : glyphs[name].outline} fill={active ? 'currentColor' : 'none'} fillRule="evenodd" clipRule="evenodd" stroke={active ? 'none' : 'currentColor'} strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
}
