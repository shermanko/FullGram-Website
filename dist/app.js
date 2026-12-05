document.querySelectorAll('[data-folder]').forEach((button) =>
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-folder]').forEach((item) => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    document.querySelectorAll('[data-category]').forEach((chat) => {
      chat.hidden = button.dataset.folder !== 'all' && chat.dataset.category !== button.dataset.folder;
    });
  })
);

const fonts = {
  system: "'Golos Text', Arial, sans-serif",
  mono: 'Consolas, monospace',
  serif: 'Georgia, serif'
};

const fontExample = document.getElementById('font-example');
const typeThree = document.querySelector('.type-three');
let switchTimer = 0;

document.querySelectorAll('[data-font]').forEach((button) =>
  button.addEventListener('click', () => {
    const family = fonts[button.dataset.font] || fonts.system;
    document.querySelectorAll('[data-font]').forEach((item) => {
      item.classList.toggle('selected', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    if (fontExample) {
      clearTimeout(switchTimer);
      fontExample.classList.add('is-switching');
      switchTimer = setTimeout(() => {
        fontExample.style.fontFamily = family;
        if (typeThree) typeThree.style.fontFamily = family;
        fontExample.classList.remove('is-switching');
      }, 140);
    }
  })
);
