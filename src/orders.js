// Monitor for commands in the DOM
console.log('orders.js loaded');

// Track processed commands to avoid duplicates
const processedCommands = new Set();

function handleMutation(mutationsList) {
  console.log('[orders.js] Mutation detected, checking nodes...');

  mutationsList.forEach(mutation => {
    if (mutation.type === "childList") {
      mutation.addedNodes.forEach(node => {
        console.log('[orders.js] Node added:', node.nodeType, node.nodeName);

        // Check text nodes
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent.trim();
          console.log('[orders.js] Text node content:', text);
          if (isCommand(text)) {
            processCommand(text);
          }
        }

        // Check element nodes (like div.message)
        if (node.nodeType === Node.ELEMENT_NODE) {
          const text = node.textContent.trim();
          console.log('[orders.js] Element node content:', text);
          if (isCommand(text)) {
            // Avoid processing the same command multiple times
            if (!processedCommands.has(text)) {
              processedCommands.add(text);
              processCommand(text);
              // Clean up old entries (keep last 100)
              if (processedCommands.size > 100) {
                const first = processedCommands.values().next().value;
                processedCommands.delete(first);
              }
            }
          }

          // Also check child text nodes
          const walker = document.createTreeWalker(
            node,
            NodeFilter.SHOW_TEXT,
            null,
            false
          );

          let textNode;
          while (textNode = walker.nextNode()) {
            const text = textNode.textContent.trim();
            if (text && isCommand(text)) {
              if (!processedCommands.has(text)) {
                processedCommands.add(text);
                processCommand(text);
              }
            }
          }
        }
      })
    }

    // Check for character data changes
    if (mutation.type === "characterData") {
      const text = mutation.target.textContent.trim();
      console.log('[orders.js] Character data changed:', text);
      if (isCommand(text)) {
        if (!processedCommands.has(text)) {
          processedCommands.add(text);
          processCommand(text);
        }
      }
    }
  })
}

// Start observing after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startObserver);
} else {
  startObserver();
}

function startObserver() {
  console.log('[orders.js] Starting MutationObserver');
  const observer = new MutationObserver(handleMutation);
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    characterDataOldValue: false
  });
  console.log('[orders.js] MutationObserver started');
}

// Check if text looks like a capability command
function isCommand(text) {
  const trimmed = text.trim()

  // Match simple format: capability:*, bookmarks:*, etc.
  const simplePattern = /^(capability|bookmarks)\:\w+/i
  if (simplePattern.test(trimmed)) return true

  // Match JSON format: {"type":"capability:command", ...}
  if (trimmed.startsWith('{') && trimmed.includes('"type"') && trimmed.includes('"capability:command"')) {
    try {
      const parsed = JSON.parse(trimmed)
      return parsed.type === "capability:command" && parsed.name
    } catch (e) {
      return false
    }
  }

  return false
}

function processCommand(commandText) {
  const trimmed = commandText.trim()
  let command

  console.log('[orders.js] Detected command:', trimmed)

  // Try to parse as JSON first
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (parsed.type === "capability:command" && parsed.name) {
        command = parsed  // Send the whole JSON object
        console.log('[orders.js] Parsed as JSON command:', parsed.name)
      } else {
        command = trimmed  // Fallback to string
      }
    } catch (e) {
      console.log('[orders.js] JSON parse failed:', e.message)
      command = trimmed  // Fallback to string if parse fails
    }
  } else {
    command = trimmed  // Simple string format
    console.log('[orders.js] Using simple string format')
  }

  // Send the detected command to the background script
  console.log('[orders.js] Sending to background:', command)
  browser.runtime.sendMessage({
    from: "page",
    command: command
  })
}
