// Booksmarks Sort Command
emitter.on("bookmarks:sort", async ({ order }) => {
  const tree = await browser.bookmarks.getTree()

  // do one thing well
  // deterministic

  console.log("sorting bookmarks...", order)
});
register("bookmarks:sort", "Sort bookmarks")
export default {};
