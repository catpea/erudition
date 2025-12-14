// Bookmarks List Command

// Recursively extract all bookmarks from the tree
function extractBookmarks(node, bookmarks = []) {
  if (node.url) {
    // This is a bookmark (leaf node with URL)
    bookmarks.push({
      title: node.title,
      url: node.url,
      dateAdded: node.dateAdded
    });
  }

  if (node.children) {
    // This is a folder, recurse into children
    node.children.forEach(child => extractBookmarks(child, bookmarks));
  }

  return bookmarks;
}

emitter.on("bookmarks:list", async ({ order } = {}) => {
  try {
    const tree = await browser.bookmarks.getTree();

    // Extract all bookmarks from the tree
    const bookmarks = extractBookmarks(tree[0]);

    // Sort bookmarks if order is specified
    if (order === "date") {
      bookmarks.sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0));
    } else if (order === "title") {
      bookmarks.sort((a, b) => a.title.localeCompare(b.title));
    }

    // Format bookmarks for display
    const text = bookmarks.length > 0
      ? bookmarks.map(b => `${b.title}\n  ${b.url}`).join("\n\n")
      : "No bookmarks found";

    // Send to chat
    browser.runtime.sendMessage({
      type: "capability:print",
      text: `Bookmarks (${bookmarks.length}):\n\n${text}`
    });

  } catch (error) {
    browser.runtime.sendMessage({
      type: "capability:print",
      text: `Error listing bookmarks: ${error.message}`
    });
  }
});

register("bookmarks:list", "list bookmarks")
export default {};
