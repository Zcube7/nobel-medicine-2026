"use strict";

const cases = document.querySelector("[data-cases]");
const tabs = [...cases.querySelectorAll("[data-case-tab]")];
const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));

function selectCase(index, focus = false) {
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[tabIndex].hidden = !selected;
  });
  if (focus) tabs[index].focus();
}

cases.querySelector("[data-case-nav]").setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;

  tab.addEventListener("click", (event) => {
    event.preventDefault();
    selectCase(index);
  });

  tab.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    selectCase(destinations[event.key], true);
  });
});

function selectFromHash() {
  const index = tabs.findIndex((tab) => tab.hash === window.location.hash);
  if (index >= 0) selectCase(index);
}

selectCase(0);
selectFromHash();
window.addEventListener("hashchange", selectFromHash);
