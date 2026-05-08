interface StatusBadgeProps {
  status: 'going' | 'maybe' | 'not_going'
}

const labels = {
  going: 'Vou',
  maybe: 'Talvez',
  not_going: 'Não vou'
}

const classes = {
  going: 'badge-success',
  maybe: 'badge-warning',
  not_going: 'badge-error'
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return <span className={`badge ${classes[status]}`}>{labels[status]}</span>
}
