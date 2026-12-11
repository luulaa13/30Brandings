// Iconos de trazo simple, heredan currentColor
const I = ({ children, size = 22, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{children}</svg>
)
export const PhoneIcon = (p) => <I {...p}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2" fill="currentColor" stroke="none" /></I>
export const HangIcon = (p) => <I {...p}><path d="M3 14.5c5-4.7 13-4.7 18 0l-2.2 2.6-3.6-1.4v-2.6a10 10 0 0 0-6.4 0v2.6l-3.6 1.4z" fill="currentColor" stroke="none" /></I>
export const SpeakerIcon = ({ off, ...p }) => <I {...p}><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />{off ? <path d="M17 9l5 6M22 9l-5 6" /> : <><path d="M17 9a4 4 0 0 1 0 6" /><path d="M19.5 6.5a8 8 0 0 1 0 11" /></>}</I>
export const MicIcon = ({ off, ...p }) => <I {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />{off && <path d="M4 4l16 16" />}</I>
export const PinIcon = (p) => <I {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></I>
export const ClockIcon = (p) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>
export const Arrow = (p) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6" /></I>
export const CloseIcon = (p) => <I {...p}><path d="M6 6l12 12M18 6L6 18" /></I>
export const Bursts = ({ className }) => (
  <svg className={className} viewBox="0 0 60 60" aria-hidden="true"><g stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M12 30 22 8" /><path d="M24 40 50 20" /><path d="M30 52 56 44" /></g></svg>
)
