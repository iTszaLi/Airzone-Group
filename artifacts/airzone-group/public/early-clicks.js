// Remembers the last button pressed before the page's code is ready, so EarlyPress in App.tsx can carry it out.
// It also stops an early form submit from reloading the page with the visitor's answers in the address.
(function () {
  var pressed = null;
  function onClick(event) {
    var button = event.target && event.target.closest && event.target.closest('#root button');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    pressed = button;
  }
  document.addEventListener('click', onClick, true);
  window.airzoneReady = function () {
    document.removeEventListener('click', onClick, true);
    window.airzoneReady = undefined;
    if (pressed && pressed.isConnected) pressed.click();
    pressed = null;
  };
})();
