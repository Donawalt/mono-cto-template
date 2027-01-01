import { renderStudio } from 'sanity';
import config from '../../sanity.config';

const root = document.getElementById('sanity');
if (!root) {
  throw new Error('Missing #sanity mount point');
}

renderStudio(root, config);
