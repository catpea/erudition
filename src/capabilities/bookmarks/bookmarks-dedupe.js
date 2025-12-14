// Booksmarks Dedupe Command
emitter.on("bookmarks:dedupe", async ({ order }) => {
  const tree = await browser.bookmarks.getTree()
  // do one thing well
  // deterministic
  console.log("dedupe bookmarks...", order)
});
register("bookmarks:dedupe", "Dedupe bookmarks")

export default {};
