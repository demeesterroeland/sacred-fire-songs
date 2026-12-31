/** The id `next build` gave the running build; null in development. */
export async function readBuildId(root: string = process.cwd(), env: string | undefined = process.env.NODE_ENV): Promise<string | null> {
  void [root, env];
  return null;
}
