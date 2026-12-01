// thermal colors
const PALETTE = {
  R: '1 .85 .72 0 .18 .44 .78 1 1 1 1',
  G: '1 .83 .71 .66 .48 .5 .63 .48 .54 .23 .04',
  B: '1 1 1 1 1 1 1 .69 .29 .06 0',
  A: '0 .6 .85 1 1 1 1 1 1 1 1',
};

// filters
const region = (x, y, w, h) => `filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" color-interpolation-filters="sRGB"`;
const tint = (hex, strength) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  return `<feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${strength} 0"/>`;
};
const thermalFilters = (blur, area, colors = PALETTE, shade = '#bfb8ff') => `<filter id="thermal" ${area}>
    <feGaussianBlur stdDeviation="${blur}"/>
    <feColorMatrix values="0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0"/>
    <feComponentTransfer>${Object.entries(colors).map(([c, v]) => `<feFunc${c} type="table" tableValues="${v}"/>`).join('')}</feComponentTransfer>
  </filter>
  <filter id="shadow" ${area}>
    <feGaussianBlur stdDeviation="${blur * .6}"/>
    ${tint(shade, .7)}
  </filter>`;
