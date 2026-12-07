import { renderIcons, initDialogs } from '../core/ui.js';
import { initTheme } from '../components/theme.js';
import { initNavigation } from '../components/navigation.js';
import { initGuide } from '../components/guide.js';
import { initSearch } from '../components/search.js';
import { initGarage } from '../components/garage.js';
import { initCommunity } from '../components/community.js';
import { initProjects } from '../components/projects.js';

// A página apenas conecta os componentes; cada um cuida de sua própria função.
renderIcons();
initDialogs();
initTheme();
initNavigation();
const selectModel = initGuide();
initSearch(selectModel);
initGarage();
initCommunity();
initProjects();
