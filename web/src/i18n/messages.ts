import common from './messages/common';
import home from './messages/home';
import search from './messages/search';
import settings from './messages/settings';

export const messages = {
  ...common,
  ...home,
  ...search,
  ...settings,
};

export type MessageKey = keyof typeof messages;
