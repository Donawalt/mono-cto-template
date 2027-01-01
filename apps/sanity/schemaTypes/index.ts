import post from './post';
import author from './author';
import category from './category';
import project from './project';
import settings from './settings';
import blockContent from './blockContent';

export { post, author, category, project, settings, blockContent };

import { generatedSchemaTypes } from './generated';

export const schemaTypes = [post, author, category, project, settings, blockContent, ...generatedSchemaTypes];
