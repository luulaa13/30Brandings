export default function Abuela({ className = '', label = 'La abuela de 13:00 señalando el reloj, bastón en alto' }) {
  return <img src="/mascota.png" alt={label} className={`abuela ${className}`} />
}
