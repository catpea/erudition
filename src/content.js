// orders.js is loaded first by manifest.json
console.log('content.js loaded');

window.addEventListener("message", event => {
  if (event.source !== window) return
  if (!event.data || event.data.type !== "capability:command") return
  browser.runtime.sendMessage({
    from: "page",
    command: event.data
  })
})

browser.runtime.onMessage.addListener(msg => {
  if (msg.to !== "page") return;
  window.postMessage(msg, "*")
})


// DETECT INPUT - Track both active and last used input
let activeInput = null
let lastInput = null

document.addEventListener("focusin", e => {
  if (isEditable(e.target)) {
    activeInput = e.target
    lastInput = e.target  // Remember last used input
  }
})

document.addEventListener("focusout", e => {
  if (isEditable(e.target)) {
    activeInput = null
    // Keep lastInput for later use
  }
})

function isEditable(el) {
  return ( el && (el.isContentEditable || el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type === "text")))
}

browser.runtime.onMessage.addListener(msg => {
  if (msg.type !== "capability:print") return

  // Try to insert into active input, fallback to last known input
  const targetInput = activeInput || lastInput
  if (!targetInput) return

  // Add a separator if there's already content
  const separator = targetInput.value || targetInput.textContent ? "\n\n---\n\n" : ""
  insertText(targetInput, separator + msg.text)
})

function insertText(el, text) {
  if (el.isContentEditable) {
    el.textContent += text
  } else {
    el.value += text
  }
}
