export default function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 4 7v8c0 7 5 12 12 15 7-3 12-8 12-15V7z" fill="currentColor" />
      <path d="m10 16 4 4 8-8" stroke="#f5b83d" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
