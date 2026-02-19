export default defineBackground(() => {
  browser.action.onClicked.addListener(async () => {
    const result = await browser.storage.local.get('active');
    await browser.storage.local.set({ active: !result.active });
  });
});
