import Parse from '@/lib/parse';

const KEEP = 15;

/** Snapshot a document's data for rollback. Prunes to the last KEEP versions. */
export async function snapshotVersion(
  className: 'CVVersion' | 'CLVersion',
  parent: Parse.Object,
  parentField: 'cv' | 'coverLetter',
  owner: Parse.User,
  version: number,
  data: unknown,
) {
  try {
    const v = new Parse.Object(className);
    v.set(parentField, parent);
    v.set('owner', owner);
    v.set('version', version);
    v.set('data', data);
    const acl = new Parse.ACL(owner);
    v.setACL(acl);
    await v.save();
    // prune older rows beyond KEEP
    const rows = await new Parse.Query(className)
      .equalTo(parentField, parent)
      .descending('createdAt')
      .limit(KEEP + 5)
      .find();
    if (rows.length > KEEP) await Parse.Object.destroyAll(rows.slice(KEEP));
  } catch {
    // best-effort snapshotting — never block a save
  }
}

export async function listVersions(
  className: 'CVVersion' | 'CLVersion',
  parent: Parse.Object,
  parentField: 'cv' | 'coverLetter',
): Promise<Parse.Object[]> {
  return (await new Parse.Query(className)
    .equalTo(parentField, parent)
    .descending('version')
    .limit(KEEP)
    .find()
    .catch(() => [])) as Parse.Object[];
}
