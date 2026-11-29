// utils/refreshPage.js — loads the current page's data again, keeping the scroll
// position. Next.js treats adding or removing "#..." as a jump within the page and
// fetches nothing, so such a part is taken off the address first.
export async function refreshPage(router) {
  const path = router.asPath.split('#')[0];
  if (path !== router.asPath) await router.replace(path, undefined, { shallow: true, scroll: false });
  await router.replace(path, undefined, { scroll: false });
}
