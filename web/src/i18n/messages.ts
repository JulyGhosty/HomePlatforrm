import common from './messages/common';
import settings from './messages/settings';

export const messages = {
  ...common,
  ...settings,
};

export type MessageKey = keyof typeof messages;
