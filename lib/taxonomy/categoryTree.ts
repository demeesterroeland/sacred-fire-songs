/** The taxonomy as a tree of two levels: the groups ("Languages", "Elements", …) and their categories. */
export const CATEGORY_SELECT = 'id, name, slug, emoji, icon_name, parent_id';

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  emoji: string | null;
  icon_name: string | null;
  parent_id: string | null;
}

/** Keeps the order of the rows, in the groups and in the categories of each group. */
export function buildCategoryTree<Row extends CategoryRecord>(categories: readonly Row[]) {
  const children = categories.filter((c) => c.parent_id);
  return categories
    .filter((c) => !c.parent_id)
    .map((parent) => ({
      ...parent,
      children: children.filter((child) => child.parent_id === parent.id).map((child) => ({ ...child, children: [] })),
    }));
}
