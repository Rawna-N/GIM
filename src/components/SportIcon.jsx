import { Footprints, TableTennis, TennisBall, Volleyball, Trophy } from 'lucide-react';

const ICONS = { padel: TableTennis, tennis: TennisBall, running: Footprints, volleyball: Volleyball };

export default function SportIcon({ sport, size = 20, strokeWidth = 2, ...rest }) {
  const Icon = ICONS[sport] || Trophy;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />;
}
