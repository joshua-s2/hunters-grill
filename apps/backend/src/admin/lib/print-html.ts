const FRAME_ID = "print-frame"

/** Opens the browser's print window for a page, without leaving the admin. */
export const printHtml = (html: string) => {
  // The last frame stays until now: removing it sooner can cancel printing.
  document.getElementById(FRAME_ID)?.remove()

  const frame = document.createElement("iframe")
  frame.id = FRAME_ID
  frame.title = "Print"
  frame.setAttribute("aria-hidden", "true")
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"
  frame.srcdoc = html
  frame.onload = () => {
    frame.contentWindow?.focus()
    frame.contentWindow?.print()
  }
  document.body.appendChild(frame)
}
