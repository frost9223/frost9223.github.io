const copyButton = document.querySelector('.copy');
if (navigator.clipboard?.writeText && copyButton) {
  const email = document.querySelector('.email-row a').textContent.trim();
  const status = document.querySelector('#copy-status');
  const icon = copyButton.querySelector('use');
  let reset;
  copyButton.hidden = false;

  copyButton.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Copied!';
      icon.setAttribute('href', 'assets/icons.svg#check');
    } catch {
      status.textContent = 'Select the address to copy it manually.';
    }
    reset = setTimeout(() => {
      status.textContent = '';
      icon.setAttribute('href', 'assets/icons.svg#copy');
    }, 3500);
  });
}
