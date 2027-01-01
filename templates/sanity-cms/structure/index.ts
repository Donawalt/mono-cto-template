import type { StructureResolver } from 'sanity/structure';
import { hiddenDocTypes, singletons } from './singletons';

export const structure: StructureResolver = (S) => {
  const singletonItems = singletons.map((typeName) =>
    S.listItem()
      .title(typeName.charAt(0).toUpperCase() + typeName.slice(1))
      .child(S.document().schemaType(typeName).documentId(typeName))
  );

  return S.list()
    .title('Content')
    .items([
      ...singletonItems,
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => !hiddenDocTypes.includes(item.getId() ?? '')
      ),
    ]);
};
