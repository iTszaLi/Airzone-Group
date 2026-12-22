import { moreDestinationGuides } from '@/config/travel-destinations-more';
import { TravelServicePage } from './TravelServicePage';

/** Destination guides added on 4 Nov 2026: the travel service layout, with the copy in its own chunk. */
export function MoreDestinationPage(props: Omit<Parameters<typeof TravelServicePage>[0], 'moreGuide'>) {
  return <TravelServicePage {...props} moreGuide={moreDestinationGuides[props.path]} />;
}
