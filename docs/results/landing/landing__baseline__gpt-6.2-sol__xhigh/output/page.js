'use strict';

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!isOpen));
});

nav.addEventListener('click', closeMenu);
document.addEventListener('click', (event) => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
matchMedia('(max-width: 700px)').addEventListener('change', closeMenu);

const signup = document.querySelector('#register-dialog');
const signupForm = document.querySelector('#signup-form');
const signupEmail = document.querySelector('#signup-email');
const signupResult = document.querySelector('#signup-result');
const signupError = document.querySelector('#signup-error');
const signupConfirmation = document.querySelector('#signup-confirmation');
const savedEmail = document.querySelector('#saved-email');
const registrationKey = 'moeum.preRegistration.email';
let dialogOpener;

function readRegistration() {
  try {
    return localStorage.getItem(registrationKey) || '';
  } catch {
    return '';
  }
}

function showRegistration(email) {
  signupForm.hidden = Boolean(email);
  signupResult.hidden = !email;
  signupError.hidden = true;
  savedEmail.textContent = email;
}

document.querySelectorAll('[data-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.dialog);
    const previous = document.querySelector('dialog[open]');

    if (previous) previous.close();
    else dialogOpener = button;

    if (dialog === signup) showRegistration(readRegistration());
    dialog.showModal();
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  let startedOutside = false;

  dialog.addEventListener('pointerdown', (event) => {
    startedOutside = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (startedOutside && event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) dialogOpener?.focus({ preventScroll: true });
  });
});

signupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = signupEmail.value.trim();

  try {
    localStorage.setItem(registrationKey, email);
  } catch {
    signupError.hidden = false;
    return;
  }

  showRegistration(email);
  signupConfirmation.focus();
});

document.querySelector('#edit-signup').addEventListener('click', () => {
  const email = readRegistration();
  showRegistration('');
  signupEmail.value = email;
  signupEmail.focus();
  signupEmail.select();
});
