/**
 * Native <dialog> helpers. Modals open/close with zero JS via Invoker Commands:
 *   <button commandfor="my-dialog" command="show-modal">Open</button>
 *   <button commandfor="my-dialog" command="close">Close</button>
 * and close on backdrop click via <dialog closedby="any">.
 * Both are native in current Chrome, Firefox and Safari; this file only fills
 * the gap for older browsers (a few hundred bytes).
 */

if (!("command" in HTMLButtonElement.prototype)) {
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button[commandfor]");
    if (!button) return;
    const dialog = document.getElementById(button.getAttribute("commandfor") ?? "");
    if (!(dialog instanceof HTMLDialogElement)) return;

    const command = button.getAttribute("command");
    if (command === "show-modal") dialog.showModal();
    if (command === "close") dialog.close();
  });
}

if (!("closedBy" in HTMLDialogElement.prototype)) {
  // A click whose target is the <dialog> itself (not its content) landed on the backdrop.
  document.addEventListener("click", ({ target }) => {
    if (target instanceof HTMLDialogElement && target.open && target.getAttribute("closedby") === "any") {
      target.close();
    }
  });
}
