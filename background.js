/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
'use strict';
// Chrome dispatches the configured shortcut, including user remappings.
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-zen') return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab?.id != null) await chrome.tabs.sendMessage(tab.id, { type: 'toggle-zen' });
  } catch (_) {
    // No matching X content script in the active tab; nothing to toggle.
  }
});
