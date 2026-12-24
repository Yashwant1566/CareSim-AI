export default function Avatar({ size = 'md' }) {
  return (
    <div className={`margaret-avatar avatar-${size}`} aria-label="Margaret">
      <span className="avatar-hair" />
      <span className="avatar-face">
        <span className="avatar-eyes" />
        <span className="avatar-smile" />
      </span>
      <span className="avatar-neck" />
      <span className="avatar-top" />
    </div>
  )
}
