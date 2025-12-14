async function main(){

await import('./emitter.js');

// Store available capabilities
const capabilities = new Map()

function register(name, description) {
  capabilities.set(name, description)
}

// Make register available globally for capability modules
self.register = register

// Import bookmark capabilities after globals are set up
import('./capabilities/bookmarks.js')

// Listen for incoming commands from content script (detected by MutationObserver)
browser.runtime.onMessage.addListener((msg) => {
  if (msg.from === "page" || msg.from === "sidebar") {
    let command, payload;

    // Handle JSON format: {"type":"capability:command", "name":"bookmarks:list", "order":"date"}
    if (typeof msg.command === "object" && msg.command.type === "capability:command") {
      command = msg.command.name;
      payload = msg.command;
    }
    // Handle simple string format: "bookmarks:list"
    else if (typeof msg.command === "string") {
      command = msg.command;
      payload = {};
    } else {
      return;
    }

    if (capabilities.has(command)) {
      // Handle known command (capability:list, bookmarks:list, etc.)
      emitter.emit(command, payload)
    } else {
      console.warn(`Unknown command: ${command}`)
    }
  }
})

function listCapabilities() {
  return Array.from(capabilities.entries()).map(([name, description]) => ({
    name,
    description
  }))
}




// Define the capabilities actions
emitter.on("capability:list", () => {
  const text = listCapabilities()
    .map(c => `${c.name} — ${c.description}`)
    .join("\n")
  browser.runtime.sendMessage({
    type: "capability:print",
    text
  })
});
register("capability:list", "List available capabilities")


}

main();
