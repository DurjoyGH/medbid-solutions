import { colornames as colorNameList } from 'color-name-list';

export const getHex = (name) => {
  if (!name) return '#cccccc';
  const c = colorNameList.find((item) => item.name.toLowerCase() === name.toLowerCase());
  return c ? c.hex : '#cccccc';
};
