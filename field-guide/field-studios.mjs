import {readingStudio} from './dispatch-studio.mjs';
import {scienceStudio} from './station-studio.mjs';
import {historyStudio} from './museum-studio.mjs';
export const humanitiesScience={...readingStudio,...scienceStudio,...historyStudio};
